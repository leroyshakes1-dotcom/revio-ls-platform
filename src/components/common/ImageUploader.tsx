"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { UploadCloud, X, Image as ImageIcon, CheckCircle2, Camera, Sparkles } from "lucide-react";
import { validatePhotoClient } from "@/lib/photo-validation";

interface ImageUploaderProps {
  images: string[];
  onChange: (images: string[]) => void;
  maxImages?: number;
}

const SUGGESTED_ANGLES = [
  { id: "front34", label: "Front 3/4 Angle", hint: "Show driver side & headlights" },
  { id: "rear34", label: "Rear 3/4 Angle", hint: "Show tailgate, taillights & bumper" },
  { id: "cockpit", label: "Interior Cockpit", hint: "Steering wheel, screen & seats" },
  { id: "odometer", label: "Odometer Cluster", hint: "Clear view of km reading" },
  { id: "engine", label: "Engine Bay", hint: "Under bonnet mechanical view" },
  { id: "wheels", label: "Wheels & Tyres", hint: "Rim condition & tread depth" },
];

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

      const validation = validatePhotoClient(file);
      if (!validation.valid) {
        alert(`Validation errors for ${file.name}:\n${validation.errors.join("\n")}`);
        setUploading(false);
        return;
      }
      if (validation.warnings.length > 0) {
        alert(`Warnings for ${file.name}:\n${validation.warnings.join("\n")}`);
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}-${Math.random().toString(36).substring(2)}.${fileExt}`;
      const filePath = `listings/${fileName}`;

      try {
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

        // Seamless Data URL fallback for local / offline support
        const reader = new FileReader();
        reader.onload = (e) => {
          if (e.target?.result) {
            uploadedUrls.push(e.target.result as string);
            onChange([...uploadedUrls]);
          }
        };
        reader.readAsDataURL(file);
      } catch (err) {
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
    <div className="space-y-4 font-sans text-left">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
        <label className="text-zinc-300 font-extrabold text-xs flex items-center gap-1.5 font-heading uppercase tracking-wide">
          <ImageIcon className="w-4 h-4 text-revio-orange" /> Vehicle Photos ({images.length}/{maxImages})
        </label>
        <span className="text-[11px] text-zinc-400">Multiple photos increase dealer cash offers by up to 18%</span>
      </div>

      {/* Suggested Angle Prompt Pills */}
      <div className="p-3.5 bg-[#12161F] border border-[#2D3748] rounded-2xl space-y-2">
        <span className="text-[10px] font-black uppercase tracking-wider text-revio-orange font-heading flex items-center gap-1">
          <Camera className="w-3 h-3" /> Recommended Photos & Angles Checklist:
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 text-[11px]">
          {SUGGESTED_ANGLES.map((angle, idx) => (
            <div
              key={angle.id}
              className={`p-2 rounded-xl border text-left transition-all ${
                images.length > idx
                  ? "border-emerald-500/40 bg-emerald-950/20 text-emerald-300"
                  : "border-[#2D3748] bg-[#1A202C] text-zinc-400"
              }`}
            >
              <div className="flex items-center gap-1.5 font-bold">
                {images.length > idx ? (
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                ) : (
                  <span className="w-3.5 h-3.5 rounded-full border border-zinc-500 text-[8px] flex items-center justify-center font-mono">
                    {idx + 1}
                  </span>
                )}
                <span className="truncate">{angle.label}</span>
              </div>
              <p className="text-[9px] text-zinc-500 truncate mt-0.5">{angle.hint}</p>
            </div>
          ))}
        </div>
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
        className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? "border-revio-orange bg-revio-orange/15 shadow-glow-orange"
            : "border-[#4C566A] hover:border-revio-orange/60 bg-[#1A202C]"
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
        <label htmlFor="photo-file-input" className="cursor-pointer block space-y-2">
          <UploadCloud className={`w-8 h-8 mx-auto ${dragActive ? "text-revio-orange animate-bounce" : "text-zinc-400"}`} />
          <p className="text-xs font-bold text-white font-heading tracking-wide">
            {uploading ? "Uploading & Processing Photos..." : "Click to select or drag & drop vehicle photos"}
          </p>
          <p className="text-[10px] text-zinc-400">Supports JPG, PNG, WEBP (Select multiple photos at once)</p>
        </label>
      </div>

      {/* Thumbnails Grid */}
      {images.length > 0 && (
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
          {images.map((url, idx) => (
            <div key={idx} className="relative group aspect-square rounded-xl overflow-hidden bg-[#12161F] border border-[#2D3748] shadow-md">
              <img src={url} alt={`Vehicle upload ${idx + 1}`} className="w-full h-full object-cover" />
              {idx === 0 && (
                <span className="absolute top-1 left-1 px-1.5 py-0.5 rounded bg-revio-orange text-white text-[8px] font-black uppercase font-heading">
                  Hero Image
                </span>
              )}
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute top-1 right-1 p-1 rounded-full bg-black/80 text-white hover:bg-red-600 transition-colors opacity-90 group-hover:opacity-100 cursor-pointer"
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
