"use client";

import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { X, Upload, FileIcon, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { API_URL } from "@/lib/config";

interface FileUploadProps {
  attachments: string[];
  onAttachmentsChange: (urls: string[]) => void;
}

export function FileUpload({ attachments, onAttachmentsChange }: FileUploadProps) {
  const [uploading, setUploading] = useState(false);

  const onDrop = useCallback(async (accepted: File[]) => {
    setUploading(true);
    const uploadedUrls: string[] = [];
    for (const file of accepted) {
      const formData = new FormData();
      formData.append("file", file);
      try {
        const res = await fetch(`${API_URL}/upload`, {
          method: "POST",
          body: formData,
        });
        if (res.ok) {
          const data = await res.json();
          uploadedUrls.push(data.url);
        }
      } catch (e) {
        console.error("Upload failed:", e);
      }
    }
    onAttachmentsChange([...attachments, ...uploadedUrls]);
    setUploading(false);
  }, [attachments, onAttachmentsChange]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"],
      "application/pdf": [".pdf"],
    },
    multiple: true,
  });

  const removeFile = (url: string) => {
    onAttachmentsChange(attachments.filter((a) => a !== url));
  };

  const isImage = (url: string) => /\.(png|jpg|jpeg|gif|webp|svg)$/i.test(url);

  return (
    <div className="space-y-3">
      <div
        {...getRootProps()}
        className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${
          isDragActive
            ? "border-primary bg-primary/10"
            : "border-white/10 hover:border-primary/50 bg-white/5"
        }`}
      >
        <input {...getInputProps()} />
        <Upload className="w-8 h-8 mx-auto mb-2 opacity-50" />
        <p className="text-sm opacity-70">
          {isDragActive
            ? "Drop files here..."
            : "Drag & drop files here, or click to select"}
        </p>
        <p className="text-xs opacity-40 mt-1">
          Accepts images and PDFs
        </p>
      </div>

      {uploading && (
        <div className="flex items-center gap-2 text-sm opacity-70">
          <div className="animate-spin w-4 h-4 border-2 border-primary border-t-transparent rounded-full" />
          Uploading...
        </div>
      )}

      {attachments.length > 0 && (
        <div className="grid grid-cols-3 gap-2">
          {attachments.map((url) => (
            <div key={url} className="relative group rounded-lg overflow-hidden bg-white/5 border border-white/10">
              {isImage(url) ? (
                <img
                  src={`${API_URL}${url}`}
                  alt="Attachment"
                  className="w-full h-20 object-cover"
                />
              ) : (
                <div className="w-full h-20 flex items-center justify-center">
                  <FileIcon className="w-8 h-8 opacity-50" />
                </div>
              )}
              <button
                type="button"
                onClick={() => removeFile(url)}
                className="absolute top-1 right-1 bg-black/70 rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
