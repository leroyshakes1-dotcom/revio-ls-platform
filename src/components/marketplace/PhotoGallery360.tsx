"use client";

import React, { useState } from "react";
import Image from "next/image";
import { Sparkles, RefreshCw, Eye } from "lucide-react";

interface PhotoGallery360Props {
  images: string[];
  title: string;
}

export default function PhotoGallery360({ images, title }: PhotoGallery360Props) {
  const [activeTab, setActiveTab] = useState<"gallery" | "360">("gallery");
  const [selectedImage, setSelectedImage] = useState(0);
  const [rotationAngle, setRotationAngle] = useState(0);

  return (
    <div className="space-y-4">
      {/* Tab Switcher */}
      <div className="flex items-center justify-between bg-dark-800 p-1.5 rounded-xl border border-zinc-700/60 max-w-xs">
        <button
          onClick={() => setActiveTab("gallery")}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all ${
            activeTab === "gallery"
              ? "bg-dark-600 text-white shadow"
              : "text-zinc-400 hover:text-white"
          }`}
        >
          High-Res Gallery ({images.length})
        </button>
        <button
          onClick={() => setActiveTab("360")}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold flex items-center justify-center gap-1 transition-all ${
            activeTab === "360"
              ? "bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-ambient-glow"
              : "text-zinc-400 hover:text-orange-400"
          }`}
        >
          <RefreshCw className="w-3.5 h-3.5" />
          360° Studio View
        </button>
      </div>

      {/* Gallery View Mode */}
      {activeTab === "gallery" ? (
        <div className="space-y-3">
          <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-zinc-800 bg-dark-900 shadow-2xl">
            <Image
              src={images[selectedImage] || images[0]}
              alt={title}
              fill
              className="object-cover"
              priority
            />
          </div>

          <div className="grid grid-cols-4 gap-2">
            {images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(idx)}
                className={`relative aspect-[16/10] rounded-xl overflow-hidden border-2 transition-all ${
                  selectedImage === idx
                    ? "border-orange-500 scale-95 shadow-ambient-glow"
                    : "border-transparent opacity-70 hover:opacity-100"
                }`}
              >
                <Image src={img} alt={`Thumbnail ${idx}`} fill className="object-cover" />
              </button>
            ))}
          </div>
        </div>
      ) : (
        /* 360 Studio View Simulator */
        <div className="relative aspect-[16/9] w-full rounded-2xl overflow-hidden border border-orange-500/40 bg-dark-900 shadow-2xl flex flex-col items-center justify-center p-6 space-y-4">
          {/* Ambient Studio Lighting Backdrop */}
          <div className="absolute inset-0 bg-ambient-sunset opacity-60 pointer-events-none" />

          <div className="relative z-10 text-center space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-orange-950/80 border border-orange-700/60 text-orange-400 text-xs font-bold">
              <Sparkles className="w-3.5 h-3.5 animate-spin" />
              Revio Studio 360° Interactive Simulator
            </div>
            <p className="text-xs text-zinc-400 max-w-sm">
              Drag slider to inspect vehicle exterior angles with studio lighting controls.
            </p>
          </div>

          <div className="relative z-10 w-full max-w-md aspect-[16/9] overflow-hidden rounded-xl border border-zinc-700">
            <Image
              src={images[0]}
              alt="360 view"
              fill
              className="object-cover transition-all duration-300"
              style={{
                filter: `brightness(${1 + (rotationAngle % 40) / 100}) contrast(1.05)`,
                transform: `scale(${1 + Math.sin((rotationAngle * Math.PI) / 180) * 0.05}) rotate(${Math.sin((rotationAngle * Math.PI) / 180) * 2}deg)`,
              }}
            />
            <div className="absolute top-2 left-2 px-2 py-0.5 rounded bg-black/70 text-white font-mono text-[10px]">
              ANGLE: {rotationAngle}°
            </div>
          </div>

          <div className="relative z-10 w-full max-w-md space-y-1">
            <div className="flex justify-between text-[10px] text-zinc-400 font-mono">
              <span>0° FRONT</span>
              <span>90° SIDE</span>
              <span>180° REAR</span>
              <span>270° SIDE</span>
              <span>360° FRONT</span>
            </div>
            <input
              type="range"
              min="0"
              max="360"
              value={rotationAngle}
              onChange={(e) => setRotationAngle(Number(e.target.value))}
              className="w-full h-2 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-orange-500"
            />
          </div>
        </div>
      )}
    </div>
  );
}
