"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { UploadCloud, X, Image as ImageIcon, CheckCircle2 } from "lucide-react";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

export default function ImageUploader({ images = [], onChange, maxImages = 10 }: ImageUploaderProps) {
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);

  const handleFiles = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setUploading(true);

    const uploadedUrls: string[] = [...images];

    for (let i = 0; i < files.length; i++) {
      if (uploadedUrls.length >= maxImages) break;
      const file = files[i];
      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `listings/${fileName}`;

      try {
        // Try uploading to Supabase Storage bucket 'vehicle-photos'
        const { data, error } = await supabase.storage
          .from("vehicle-photos")
          .upload(filePath, file);

        if (!error && data) {
          const { data: publicUrlData } = supabase.storage
            .from("vehicle-photos")
            .getPublicUrl(filePath);

          if (publicUrlData?.publicUrl) {
            uploadedUrls.push(publicUrlData.publicUrl);
            continue;
          }
        }
        // Fallback if storage bucket is not configured: generate Object URL / Data URL for seamless preview
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            uploadedUrls.push(e.target.result as string);
            onChange([...uploadedUrls]);
          }
        };
        reader.readAsDataURL(file);
      } catch (err) {
        console.warn("Storage upload fallback to Data URL preview:", err);
        const objectUrl = URL.createObjectURL(file);
        uploadedUrls.push(objectUrl);
      }
    }

    onChange(uploadedUrls);
    setUploading(false);
  };

  const removeImage = (index: number) => {
    const updated = images.filter((_, i) => i !== index);
    onChange(updated);
  };

  return (
    <div className="space-y-3 font-sans text-left">
      <div className="flex items-center justify-between">
        <label className="text-zinc-300 font-bold text-xs flex items-center gap-1.5">
          <ImageIcon className="w-4 h-4 text-revio-orange" /> Vehicle Photos ({images.length}/{maxImages})
        </label>
        <span className="text-[10px] text-zinc-400">Drag & drop or select files</span>
      </div>

      {/* Drag & Drop Zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragActive(true); }}
        onDragLeave={() => setDragActive(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDragActive(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`border-2 border-dashed rounded-2xl p-4 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-revio-orange bg-revio-orange/10"
            : "border-[#4C566A] hover:border-revio-orange/50 bg-[#2E3440]"
        }`}
      >
        <input
          type="file"
          multiple
          accept="image/*"
          onChange={(e) => handleFiles(e.target.files)}
          className="hidden"
          id="photo-file-input"
        />
        <label htmlFor="photo-file-input" className="cursor-pointer block space-y-1.5">
          <UploadCloud className={`w-7 h-7 mx-auto ${dragActive ? "text-revio-orange animate-bounce" : "text-zinc-400"}`} />
          <p className="text-xs font-bold text-white">
            {uploading ? "Uploading & Processing Photos..." : "Click or drag vehicle photos here"}
          </p>
          <p className="text-[10px] text-zinc-400">Supports JPG, PNG, WEBP (Max 10 photos)</p>
        </label>
      </div>

      {/* Thumbnails Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5 pt-1">
          {images.map((url, idx) => (
            <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden bg-[#2E3440] border border-[#4C566A]">
              <img src={url} alt={`Vehicle upload ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-revio-orange text-white text-[8px] font-black uppercase">
                  Hero
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/70 text-white hover:bg-red-600 transition-colors opacity-90 group-hover:opacity-100"
                title="Remove Photo"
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
