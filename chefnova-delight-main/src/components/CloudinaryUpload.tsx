import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Camera, Loader2, Upload, X } from "lucide-react";
import toast from "react-hot-toast";

type Props = {
  currentUrl?: string;
  fallback?: string;
  onUploaded: (url: string) => void;
  size?: number;
};

export function CloudinaryUpload({ currentUrl, fallback = "U", onUploaded, size = 96 }: Props) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [preview, setPreview] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const cloudName = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string;
  const preset = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string;

  async function handleFile(file: File) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be less than 5 MB");
      return;
    }
    if (!cloudName || !preset) {
      toast.error("Cloudinary not configured");
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target?.result as string);
    reader.readAsDataURL(file);

    setUploading(true);
    setProgress(0);

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("upload_preset", preset);
      formData.append("folder", "chefnova/avatars");

      const xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + cloudName + "/image/upload");

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) {
          setProgress(Math.round((e.loaded / e.total) * 100));
        }
      };

      xhr.onload = () => {
        setUploading(false);
        if (xhr.status === 200) {
          const res = JSON.parse(xhr.responseText);
          const optimizedUrl = res.secure_url.replace("/upload/", "/upload/w_400,h_400,c_fill,g_face,q_auto,f_auto/");
          onUploaded(optimizedUrl);
          toast.success("Photo uploaded!");
          setPreview(null);
        } else {
          toast.error("Upload failed");
          setPreview(null);
        }
      };

      xhr.onerror = () => {
        setUploading(false);
        toast.error("Network error");
        setPreview(null);
      };

      xhr.send(formData);
    } catch (err: any) {
      setUploading(false);
      setPreview(null);
      toast.error(err.message || "Upload failed");
    }
  }

  const displayUrl = preview || currentUrl;

  return (
    <div className="relative inline-block" style={{ width: size, height: size }}>
      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => { if (e.target.files?.[0]) handleFile(e.target.files[0]); }}
      />

      <div className="relative h-full w-full overflow-hidden rounded-full ring-2 ring-primary/30">
        {displayUrl ? (
          <img src={displayUrl} alt="avatar" className="h-full w-full object-cover" />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-primary/15 text-3xl font-bold text-primary">
            {fallback}
          </div>
        )}

        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/60 backdrop-blur-sm">
            <Loader2 size={20} className="animate-spin text-white" />
            <p className="mt-1 text-xs font-semibold text-white">{progress}%</p>
          </div>
        )}
      </div>

      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => fileRef.current?.click()}
        disabled={uploading}
        className="bg-gradient-brand absolute -bottom-1 -right-1 grid h-8 w-8 place-items-center rounded-full text-white shadow-lg ring-2 ring-background disabled:opacity-50"
        title="Change photo"
      >
        <Camera size={14} />
      </motion.button>
    </div>
  );
}
