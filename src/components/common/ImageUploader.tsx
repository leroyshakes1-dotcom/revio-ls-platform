"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Image as ImageIcon, Link as LinkIcon, Check } from "lucide-react";

interface ImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  label?: string;
}

export default function ImageUploader({ value, onChange, label = "Vehicle Photo / Image" }: ImageUploaderProps) {
  const [mode, setMode] = useState<"file" | "url">("file");
  const [dragging, setDragging] = useState(false);
  const [preview, setPreview] = useState<string>(value || "");
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (file: File) => {
    if (!file.type.startsWith("image/")) {
      alert("Please select a valid image file (PNG, JPG, WEBP).");
      return;
    }
    // Convert to Base64 Data URL for instant client-side preview & inline storage
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      setPreview(result);
      onChange(result);
    };
    reader.readAsDataURL(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragging(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFileChange(e.dataTransfer.files[0]);
    }
  };

  const handleRemove = () => {
    setPreview("");
    onChange("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <label className="text-xs font-bold text-zinc-300 flex items-center gap-1.5">
          <ImageIcon className="w-3.5 h-3.5 text-revio-orange" /> {label}
        </label>
        <div className="flex items-center gap-1 bg-[#111827] p-0.5 rounded-lg border border-[#1E2D45]">
          <button
            type="button"
            onClick={() => setMode("file")}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
              mode === "file" ? "bg-revio-orange text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            Upload File
          </button>
          <button
            type="button"
            onClick={() => setMode("url")}
            className={`px-2 py-0.5 text-[10px] font-bold rounded ${
              mode === "url" ? "bg-revio-orange text-white" : "text-zinc-400 hover:text-white"
            }`}
          >
            URL Link
          </button>
        </div>
      </div>

      {preview ? (
        <div className="relative rounded-2xl overflow-hidden border border-[#1E2D45] group bg-black/40 aspect-video flex items-center justify-center">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview} alt="Preview" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
            <button
              type="button"
              onClick={handleRemove}
              className="p-2 bg-red-600 hover:bg-red-500 text-white rounded-xl text-xs font-bold flex items-center gap-1 shadow-lg"
            >
              <X className="w-4 h-4" /> Remove Photo
            </button>
          </div>
          <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-emerald-950/80 border border-emerald-500/40 text-emerald-400 text-[10px] font-bold rounded-md flex items-center gap-1">
            <Check className="w-3 h-3" /> Image Loaded
          </span>
        </div>
      ) : mode === "file" ? (
        <div
          onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={`border-2 border-dashed rounded-2xl p-6 text-center cursor-pointer transition-all ${
            dragging
              ? "border-revio-orange bg-orange-500/10"
              : "border-[#1E2D45] bg-[#111827] hover:border-zinc-500"
          }`}
        >
          <input
            type="file"
            ref={fileInputRef}
            accept="image/*"
            onChange={(e) => e.target.files?.[0] && handleFileChange(e.target.files[0])}
            className="hidden"
          />
          <Upload className="w-8 h-8 text-zinc-500 mx-auto mb-2 group-hover:text-revio-orange transition-colors" />
          <p className="text-xs font-bold text-white mb-0.5">Drag & drop photo or click to browse</p>
          <p className="text-[10px] text-zinc-500">Supports JPG, PNG, WEBP up to 10MB</p>
        </div>
      ) : (
        <div className="relative">
          <LinkIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="url"
            value={value}
            onChange={(e) => { setPreview(e.target.value); onChange(e.target.value); }}
            placeholder="https://images.unsplash.com/photo-..."
            className="w-full bg-[#111827] border border-[#1E2D45] rounded-xl pl-10 pr-4 py-2.5 text-white text-xs placeholder-zinc-500 focus:outline-none focus:border-revio-orange"
          />
        </div>
      )}
    </div>
  );
}
