import express from 'express';
import cors from 'cors';
import path from 'path';
import multer from 'multer';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, query, where, getDocs, getDoc, addDoc, updateDoc, doc } from 'firebase/firestore';
import fs from 'fs';

const configPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

// Initialize Firebase Client SDK instead of Admin
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp, firebaseConfig.firestoreDatabaseId);

export const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// --- API Routes ---

// Public endpoint to validate a license
const upload = multer();
app.options(['/api/master-license/validate', '/api/validate', '/validate'], cors()); // Preflight request handling
app.all(['/api/master-license/validate', '/api/validate', '/validate'], upload.none(), async (req, res) => {
    if (req.method === 'OPTIONS') {
      return res.status(200).end();
    }
    try {
      let license_key = req.body?.license_key || req.query?.license_key || req.body?.key || req.query?.key || req.body?.license || req.query?.license || req.body?.code || req.query?.code || '';
      let domain = req.body?.domain || req.query?.domain || req.body?.url || req.query?.url || req.body?.site || req.query?.site || '';

      if (!domain) {
        const referer = req.get('Referer') || req.get('Origin') || '';
        if (referer) {
          try {
            const url = new URL(referer);
            domain = url.hostname;
          } catch (e) {
            domain = referer;
          }
        }
      }

      if (typeof license_key !== 'string') license_key = String(license_key);
      if (typeof domain !== 'string') domain = String(domain);
      
      license_key = license_key.trim();
      domain = domain.trim();

      console.log(`[Validation Request] Key: "${license_key}", Domain: "${domain}"`);

      if (!license_key || !domain) {
        console.log(`[Validation Failed] Missing key or domain`);
        res.status(400).json({ valid: false, error: 'Missing license_key or domain' });
        return;
      }

      // Get Firestore document by license_key
      const licensesRef = collection(db, 'licenses');
      const q = query(licensesRef, where('key', '==', license_key));
      console.log('Fetching docs from Firestore...');
      const snapshot = await getDocs(q);
      console.log('Snapshot received, empty:', snapshot.empty);

      if (snapshot.empty) {
        console.log(`[Validation Failed] License key "${license_key}" not found in DB.`);
        try {
          const allDocs = await getDocs(collection(db, 'licenses'));
          console.log(`[DB Debug] Total licenses in DB: ${allDocs.size}`);
          const keys = allDocs.docs.map(d => d.data().key);
          console.log(`[DB Debug] Available keys: ${keys.join(', ')}`);
        } catch(e) {
          console.error('[DB Debug] Error listing licenses:', e);
        }
        res.status(200).json({ 
          valid: false, 
          status: 'invalid',
          message: 'La clave de licencia no existe o es inválida.' 
        });
        return;
      }

      const licenseData = snapshot.docs[0].data();

      const normalizeDomain = (d: any) => {
        if (typeof d !== 'string') return '';
        return d.replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/$/, '').toLowerCase();
      };

      let normLicense = normalizeDomain(licenseData.domain);
      const normRequest = normalizeDomain(domain);
      
      // Permitir entornos de desarrollo y preview de AI Studio
      const isDevEnvironment = normRequest.includes('localhost') || 
                               normRequest.includes('127.0.0.1') || 
                               normRequest.endsWith('.run.app');

      console.log(`[Validation Domain Check] DB Domain: "${normLicense}", Request Domain: "${normRequest}", isDev: ${isDevEnvironment}`);

      if (!normLicense && normRequest && !isDevEnvironment) {
        console.log(`[Validation Domain Auto-Bind] Binding license to domain "${normRequest}"`);
        try {
          const docRef = snapshot.docs[0].ref;
          await updateDoc(docRef, { domain: normRequest });
          
          await addDoc(collection(db, 'license_logs'), {
            licenseId: snapshot.docs[0].id,
            action: 'domain_updated',
            timestamp: new Date(),
            details: `Auto-bound to domain: ${normRequest}`,
            userEmail: 'system@auto-bind'
          });
          
          normLicense = normRequest;
        } catch (e) {
          console.error("Error auto-binding domain:", e);
        }
      }

      if (normLicense !== normRequest && !isDevEnvironment && normLicense !== '*') {
        console.log(`[Validation Failed] Domain mismatch`);
        res.status(200).json({ 
          valid: false, 
          status: 'invalid',
          message: 'La licencia no es válida para este dominio.' 
        });
        return;
      }

      if (licenseData.status === 'revoked') {
        console.log(`[Validation Failed] License status is revoked`);
        res.status(200).json({ 
          valid: false, 
          status: 'revoked',
          message: 'La licencia ha sido revocada por un administrador.' 
        });
        return;
      } else if (licenseData.status !== 'active') {
        console.log(`[Validation Failed] License status is ${licenseData.status}`);
        res.status(200).json({ 
          valid: false, 
          status: licenseData.status,
          message: `La licencia no está activa. Estado actual: ${licenseData.status}` 
        });
        return;
      }

      let latestVersion = '4.1.2';
      let releaseUrl = '';
      try {
        const settingsSnap = await getDoc(doc(db, 'settings', 'cms'));
        if (settingsSnap.exists()) {
          const settingsData = settingsSnap.data();
          if (typeof settingsData.latestVersion === 'string' && settingsData.latestVersion.trim()) {
            latestVersion = settingsData.latestVersion.trim();
          }
          const rawReleaseUrl =
            typeof settingsData.releaseUrl === 'string' && settingsData.releaseUrl.trim()
              ? settingsData.releaseUrl.trim()
              : typeof settingsData.downloadUrl === 'string'
                ? settingsData.downloadUrl.trim()
                : '';
          if (rawReleaseUrl) {
            releaseUrl = rawReleaseUrl;
          }
        }
      } catch (settingsErr) {
        console.warn('[Validation Settings] Could not load settings/cms, using default version:', settingsErr);
      }

      console.log(`[Validation Success] License valid`);
      const responsePayload: Record<string, any> = {
        valid: true,
        success: true,
        status: 'active',
        message: 'License is valid',
        type: licenseData.type || 'standard',
        domain: normRequest,
        license_key: license_key,
        code: 1,
        active: true,
        latest_version: latestVersion,
      };
      if (releaseUrl) {
        responsePayload.release_url = releaseUrl;
      }

      res.status(200).json(responsePayload);
    } catch (error: any) {
      console.error('Error validating license:', error);
      res.status(200).json({ 
        valid: false, 
        status: 'error',
        message: 'Error interno del servidor al validar: ' + error.message,
        error: error.message,
        stack: error.stack
      });
    }
  });

// Wrap Vite setup in a function to avoid top-level await issues
async function setupVite() {
  if (!process.env.VERCEL) {
    if (process.env.NODE_ENV !== 'production') {
      const viteModule = 'vite';
      const { createServer: createViteServer } = await import(/* @vite-ignore */ viteModule);
      const vite = await createViteServer({
        server: { middlewareMode: true },
        appType: 'spa',
      });
      app.use(vite.middlewares);
    } else {
      const distPath = path.join(process.cwd(), 'dist');
      app.use(express.static(distPath));
      // Support Express v4 syntax
      app.get('*', (req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }

    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Server running on port ${PORT}`);
    });
  }
}

setupVite();
