import React, { useEffect, useRef, useState } from "react";
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  updateDoc,
} from "firebase/firestore";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import {
  ArrowDown,
  ArrowUp,
  Check,
  Edit2,
  Image as ImageIcon,
  Link2,
  Plus,
  Trash2,
  Upload,
  XCircle,
} from "lucide-react";

export interface GalleryItem {
  id: string;
  title: string;
  category: string;
  caption?: string;
  imageUrl: string;
  order: number;
  createdAt?: any;
  createdBy?: string;
}

const GALLERY_CATEGORIES = [
  "Portal",
  "Estudio PRO",
  "Minijuegos",
  "WebShop & P2P",
  "Panel Admin",
  "Móvil & iOS",
];

function cleanFilenameToTitle(filename: string): string {
  const withoutExt = filename.replace(/\.[^/.]+$/, "");
  const spaced = withoutExt.replace(/[-_]+/g, " ").trim();
  if (!spaced) return "Captura Onyx CMS";
  return (spaced.charAt(0).toUpperCase() + spaced.slice(1)).slice(0, 120);
}

async function optimizeImageFile(file: File): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error(`El archivo "${file.name}" no es una imagen válida.`);
  }
  if (file.size > 20 * 1024 * 1024) {
    throw new Error(`"${file.name}" supera el límite de 20 MB.`);
  }

  const objectUrl = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const el = new window.Image();
      el.onload = () => resolve(el);
      el.onerror = () => reject(new Error(`No se pudo leer la imagen "${file.name}".`));
      el.src = objectUrl;
    });

    const renderAtScale = (maxSide: number, mimeType: string, quality: number) => {
      const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
      const width = Math.max(1, Math.round(img.width * scale));
      const height = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) throw new Error("No se pudo inicializar el procesador de imagen.");
      ctx.drawImage(img, 0, 0, width, height);
      return canvas.toDataURL(mimeType, quality);
    };

    const qualities = [0.84, 0.72, 0.58, 0.45];
    for (const q of qualities) {
      const dataUrl = renderAtScale(1440, "image/webp", q);
      if (dataUrl.length <= 680000) return dataUrl;
    }

    const fallback = renderAtScale(1080, "image/jpeg", 0.6);
    if (fallback.length > 740000) {
      throw new Error(
        `La imagen "${file.name}" es demasiado pesada tras optimizar. Usa una resolución menor o enlace externo.`
      );
    }
    return fallback;
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export default function AdminGalleryManager({
  onFeedback,
}: {
  onFeedback: (type: "success" | "error", text: string) => void;
}) {
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploadMode, setUploadMode] = useState<"file" | "url">("file");

  // Upload form states
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("Portal");
  const [caption, setCaption] = useState("");
  const [externalUrl, setExternalUrl] = useState("");
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [previewUrls, setPreviewUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);

  // Edit / Delete states
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editCategory, setEditCategory] = useState("Portal");
  const [editCaption, setEditCaption] = useState("");
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const q = query(collection(db, "gallery"));
    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        const loaded = snapshot.docs.map((d) => ({
          id: d.id,
          ...d.data(),
        })) as GalleryItem[];
        loaded.sort((a, b) => {
          const orderDiff = (a.order ?? 9999) - (b.order ?? 9999);
          if (orderDiff !== 0) return orderDiff;
          const timeA = a.createdAt?.seconds || a.createdAt?._seconds || 0;
          const timeB = b.createdAt?.seconds || b.createdAt?._seconds || 0;
          return timeB - timeA;
        });
        setItems(loaded);
        setLoading(false);
      },
      (error) => {
        setLoading(false);
        onFeedback("error", "Error cargando la galería: " + error.message);
        try {
          handleFirestoreError(error, OperationType.LIST, "gallery");
        } catch {
          // Logged by handleFirestoreError
        }
      }
    );

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const urls = selectedFiles.map((f) => URL.createObjectURL(f));
    setPreviewUrls(urls);
    return () => {
      urls.forEach((u) => URL.revokeObjectURL(u));
    };
  }, [selectedFiles]);

  const handleFilesSelected = (files: FileList | null) => {
    if (!files || files.length === 0) return;
    const validImages = Array.from(files).filter((f) => f.type.startsWith("image/"));
    if (validImages.length === 0) {
      onFeedback("error", "Selecciona archivos de imagen válidos (PNG, JPG, WEBP).");
      return;
    }
    setSelectedFiles(validImages);
    if (validImages.length === 1 && !title.trim()) {
      setTitle(cleanFilenameToTitle(validImages[0].name));
    }
  };

  const handleAddGalleryItems = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;

    setUploading(true);
    try {
      const cleanCategory = category.trim().slice(0, 50) || "Portal";
      const cleanCaption = caption.trim().slice(0, 280);
      const nextBaseOrder =
        items.length > 0 ? Math.max(...items.map((i) => i.order ?? 0)) + 1 : 1;

      if (uploadMode === "file") {
        if (selectedFiles.length === 0) {
          onFeedback("error", "Selecciona al menos una imagen para subir.");
          setUploading(false);
          return;
        }

        let uploadedCount = 0;
        for (let idx = 0; idx < selectedFiles.length; idx++) {
          const file = selectedFiles[idx];
          const optimizedDataUrl = await optimizeImageFile(file);
          const itemTitle =
            selectedFiles.length === 1 && title.trim()
              ? title.trim().slice(0, 120)
              : cleanFilenameToTitle(file.name);

          await addDoc(collection(db, "gallery"), {
            title: itemTitle,
            category: cleanCategory,
            caption: cleanCaption,
            imageUrl: optimizedDataUrl,
            order: nextBaseOrder + idx,
            createdAt: serverTimestamp(),
            createdBy: auth.currentUser.email || "",
          });
          uploadedCount++;
        }

        setSelectedFiles([]);
        setTitle("");
        setCaption("");
        if (fileInputRef.current) fileInputRef.current.value = "";
        onFeedback(
          "success",
          uploadedCount === 1
            ? "Imagen subida y publicada en la galería."
            : `${uploadedCount} imágenes optimizadas y publicadas en la galería.`
        );
      } else {
        const cleanUrl = externalUrl.trim();
        if (!/^https?:\/\/.+/i.test(cleanUrl)) {
          onFeedback("error", "Ingresa una URL válida que empiece con http:// o https://");
          setUploading(false);
          return;
        }
        const itemTitle = title.trim().slice(0, 120) || "Captura Onyx CMS";

        await addDoc(collection(db, "gallery"), {
          title: itemTitle,
          category: cleanCategory,
          caption: cleanCaption,
          imageUrl: cleanUrl,
          order: nextBaseOrder,
          createdAt: serverTimestamp(),
          createdBy: auth.currentUser.email || "",
        });

        setExternalUrl("");
        setTitle("");
        setCaption("");
        onFeedback("success", "Imagen añadida correctamente a la galería.");
      }
    } catch (err: any) {
      console.error("Error adding gallery item:", err);
      onFeedback("error", err?.message || "No se pudo subir la imagen.");
    } finally {
      setUploading(false);
    }
  };

  const handleSaveEdit = async (id: string) => {
    const cleanTitle = editTitle.trim().slice(0, 120);
    if (!cleanTitle) {
      onFeedback("error", "El título no puede estar vacío.");
      return;
    }
    try {
      await updateDoc(doc(db, "gallery", id), {
        title: cleanTitle,
        category: editCategory.trim().slice(0, 50) || "Portal",
        caption: editCaption.trim().slice(0, 280),
      });
      setEditingId(null);
      onFeedback("success", "Captura actualizada.");
    } catch (err: any) {
      onFeedback("error", "No se pudo actualizar: " + err.message);
    }
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const current = items[index];
    const swap = items[targetIdx];
    const currentOrder = current.order ?? index + 1;
    const swapOrder = swap.order ?? targetIdx + 1;

    try {
      await Promise.all([
        updateDoc(doc(db, "gallery", current.id), {
          order: swapOrder === currentOrder ? targetIdx + 1 : swapOrder,
        }),
        updateDoc(doc(db, "gallery", swap.id), {
          order: swapOrder === currentOrder ? index + 1 : currentOrder,
        }),
      ]);
    } catch (err: any) {
      onFeedback("error", "Error al reordenar: " + err.message);
    }
  };

  const handleDelete = async (id: string) => {
    if (deletingId !== id) {
      setDeletingId(id);
      setTimeout(() => {
        setDeletingId((curr) => (curr === id ? null : curr));
      }, 3500);
      return;
    }

    try {
      await deleteDoc(doc(db, "gallery", id));
      setDeletingId(null);
      onFeedback("success", "Imagen eliminada de la galería.");
    } catch (err: any) {
      onFeedback("error", "No se pudo eliminar: " + err.message);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Upload Card */}
      <div className="onyx-card p-6">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-5">
          <div>
            <h2 className="font-display text-lg font-bold text-white">
              Subir imágenes a la galería pública
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Todas las fotos publicadas aquí aparecen automáticamente en la sección Galería
              de la página principal.
            </p>
          </div>

          <div className="inline-flex items-center p-1 rounded-lg bg-[#070709] border border-white/[0.08]">
            <button
              type="button"
              onClick={() => setUploadMode("file")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                uploadMode === "file"
                  ? "bg-amber-500 text-zinc-950 font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Upload className="w-3.5 h-3.5" />
              Subir archivo
            </button>
            <button
              type="button"
              onClick={() => setUploadMode("url")}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap ${
                uploadMode === "url"
                  ? "bg-amber-500 text-zinc-950 font-semibold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              Pegar URL
            </button>
          </div>
        </div>

        <form onSubmit={handleAddGalleryItems} className="space-y-4">
          {uploadMode === "file" ? (
            <div>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                onChange={(e) => handleFilesSelected(e.target.files)}
                className="sr-only"
                id="gallery-file-upload"
              />
              <label
                htmlFor="gallery-file-upload"
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  handleFilesSelected(e.dataTransfer.files);
                }}
                className="flex flex-col items-center justify-center border border-dashed border-white/20 hover:border-amber-500/60 bg-[#070709] rounded-xl p-6 cursor-pointer transition-colors text-center"
              >
                <ImageIcon className="w-7 h-7 text-amber-400 mb-2" />
                <span className="text-sm font-medium text-white">
                  Haz clic o arrastra una o varias imágenes aquí
                </span>
                <span className="text-xs text-zinc-500 mt-1">
                  PNG, JPG o WebP · Se optimizan automáticamente para carga rápida en la web
                </span>
              </label>

              {previewUrls.length > 0 && (
                <div className="mt-4 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {previewUrls.map((url, idx) => (
                    <div
                      key={url}
                      className="rounded-lg overflow-hidden border border-white/10 bg-[#070709] aspect-video relative"
                    >
                      <img
                        src={url}
                        alt={selectedFiles[idx]?.name || "Vista previa"}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/75 text-[10px] font-mono text-zinc-300">
                        {Math.round((selectedFiles[idx]?.size || 0) / 1024)} KB
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1.5">
                URL directa de la imagen (https://...)
              </label>
              <input
                type="url"
                required
                value={externalUrl}
                onChange={(e) => setExternalUrl(e.target.value)}
                placeholder="https://i.imgur.com/tu-captura.png"
                className="w-full bg-[#070709] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1.5">
                Título{" "}
                {selectedFiles.length > 1
                  ? "(en subida múltiple usa el nombre de cada archivo)"
                  : "(opcional)"}
              </label>
              <input
                type="text"
                maxLength={120}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Ej: Portada Tema Obsidiana & Oro"
                disabled={selectedFiles.length > 1}
                className="w-full bg-[#070709] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors disabled:opacity-50"
              />
            </div>

            <div>
              <label className="text-xs font-medium text-zinc-400 block mb-1.5">
                Categoría
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#070709] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
              >
                {GALLERY_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat} className="bg-[#0e0e13]">
                    {cat}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-zinc-400 block mb-1.5">
              Descripción breve (opcional)
            </label>
            <input
              type="text"
              maxLength={280}
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              placeholder="Ej: Vista en tiempo real del Estudio de Diseño con cabecera Horizontal AAA"
              className="w-full bg-[#070709] border border-white/10 rounded-lg px-4 py-2.5 text-sm text-white focus:outline-none focus:border-amber-500 transition-colors"
            />
          </div>

          <button
            type="submit"
            disabled={uploading}
            className="w-full onyx-btn text-sm font-semibold py-2.5 rounded-lg inline-flex items-center justify-center gap-2 disabled:opacity-50"
          >
            <Plus className="w-4 h-4" />
            {uploading
              ? "Optimizando y publicando..."
              : selectedFiles.length > 1
                ? `Publicar ${selectedFiles.length} imágenes en galería`
                : "Publicar imagen en galería"}
          </button>
        </form>
      </div>

      {/* Uploaded Images Grid */}
      <div className="onyx-card overflow-hidden">
        <div className="px-6 py-4 border-b border-white/[0.08] flex items-center justify-between gap-4">
          <h2 className="font-display text-base font-bold text-white">
            Imágenes publicadas ({items.length})
          </h2>
          <span className="text-xs text-zinc-400">
            Usa las flechas para cambiar el orden en la web
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Cargando galería...
          </div>
        ) : items.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Aún no has subido imágenes a la galería pública.
          </div>
        ) : (
          <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-5">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-xl border border-white/[0.08] bg-[#070709] overflow-hidden flex flex-col"
              >
                <div className="aspect-video bg-[#0c0c12] overflow-hidden relative">
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  {editingId === item.id ? (
                    <div className="space-y-2.5">
                      <input
                        type="text"
                        maxLength={120}
                        value={editTitle}
                        onChange={(e) => setEditTitle(e.target.value)}
                        className="w-full bg-[#0e0e14] border border-amber-500/60 rounded px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                      <select
                        value={editCategory}
                        onChange={(e) => setEditCategory(e.target.value)}
                        className="w-full bg-[#0e0e14] border border-white/10 rounded px-3 py-1.5 text-xs text-white focus:outline-none"
                      >
                        {GALLERY_CATEGORIES.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                      <input
                        type="text"
                        maxLength={280}
                        value={editCaption}
                        onChange={(e) => setEditCaption(e.target.value)}
                        placeholder="Descripción opcional"
                        className="w-full bg-[#0e0e14] border border-white/10 rounded px-3 py-1.5 text-xs text-white focus:outline-none"
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => handleSaveEdit(item.id)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-emerald-500/20 text-emerald-300 text-xs font-medium hover:bg-emerald-500/30"
                        >
                          <Check className="w-3.5 h-3.5" />
                          Guardar
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white/5 text-zinc-400 text-xs hover:text-white"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div>
                        <div className="text-xs font-mono text-amber-400">
                          {item.category}
                        </div>
                        <h3 className="text-sm font-semibold text-white mt-0.5">
                          {item.title}
                        </h3>
                        {item.caption && (
                          <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                            {item.caption}
                          </p>
                        )}
                      </div>

                      <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            disabled={idx === 0}
                            onClick={() => handleMoveOrder(idx, -1)}
                            title="Subir orden"
                            className="p-1.5 rounded bg-white/[0.04] text-zinc-400 hover:text-white disabled:opacity-30"
                          >
                            <ArrowUp className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            disabled={idx === items.length - 1}
                            onClick={() => handleMoveOrder(idx, 1)}
                            title="Bajar orden"
                            className="p-1.5 rounded bg-white/[0.04] text-zinc-400 hover:text-white disabled:opacity-30"
                          >
                            <ArrowDown className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setEditingId(item.id);
                              setEditTitle(item.title);
                              setEditCategory(item.category);
                              setEditCaption(item.caption || "");
                            }}
                            title="Editar detalles"
                            className="p-1.5 rounded bg-white/[0.04] text-zinc-400 hover:text-amber-400 transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => handleDelete(item.id)}
                            title={
                              deletingId === item.id
                                ? "Clic de nuevo para confirmar eliminación"
                                : "Eliminar imagen"
                            }
                            className={`p-1.5 rounded transition-colors ${
                              deletingId === item.id
                                ? "bg-rose-500 text-white"
                                : "bg-white/[0.04] text-zinc-400 hover:bg-rose-500/15 hover:text-rose-400"
                            }`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
