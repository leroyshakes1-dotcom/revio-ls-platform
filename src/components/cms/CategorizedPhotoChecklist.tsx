"use client";

import React, { useState } from "react";
import { supabase } from "@/lib/supabase";
import { Camera, CheckCircle2, AlertCircle, Trash2, UploadCloud, Sparkles, Image as ImageIcon } from "lucide-react";

export interface PhotoSlot {
  id: string;
  label: string;
  required: boolean;
  hint: string;
  defaultPlaceholder?: string;
}

export const PHOTO_SLOTS: PhotoSlot[] = [
  {
    id: "front",
    label: "1. Front Exterior",
    required: true,
    hint: "Hero 3/4 front view showing front bumper and headlights",
    defaultPlaceholder: "https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "rear",
    label: "2. Rear Exterior",
    required: true,
    hint: "Tailgate, taillights, bumper, and registration plate area",
    defaultPlaceholder: "https://images.unsplash.com/photo-1552519507-da3b142c6e3d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "left",
    label: "3. Left Side Profile",
    required: true,
    hint: "Full left side panel view showing door alignments",
    defaultPlaceholder: "https://images.unsplash.com/photo-1583121274602-3e2820c69888?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "right",
    label: "4. Right Side Profile",
    required: true,
    hint: "Full right side panel view from front to rear bumper",
    defaultPlaceholder: "https://images.unsplash.com/photo-1617814076367-b759c7d7e738?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "interior_front",
    label: "5. Interior (Dash & Front)",
    required: true,
    hint: "Dashboard, steering wheel, infotainment screen, and seats",
    defaultPlaceholder: "https://images.unsplash.com/photo-1563720223185-11003d516935?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "interior_rear",
    label: "6. Interior (Rear Seats)",
    required: true,
    hint: "Rear passenger bench seat, headrests, and carpet condition",
    defaultPlaceholder: "https://images.unsplash.com/photo-1541899481282-d53bffe3c35d?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "engine",
    label: "7. Engine Bay",
    required: true,
    hint: "Bonnet open, full engine cover, fluid reservoirs, and wiring",
    defaultPlaceholder: "https://images.unsplash.com/photo-1486006920555-c77dce18193b?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "odometer",
    label: "8. Odometer / Mileage",
    required: true,
    hint: "Instrument cluster digital or analog readout verifying km",
    defaultPlaceholder: "https://images.unsplash.com/photo-1511919884226-fd3cad34687c?auto=format&fit=crop&w=1200&q=80",
  },
  {
    id: "wheels",
    label: "9. Wheels & Rims",
    required: false,
    hint: "Alloy rim condition, sidewall wear, and tire tread depth",
  },
  {
    id: "boot",
    label: "10. Boot / Load Bed",
    required: false,
    hint: "Trunk luggage space or bakkie load bin liner condition",
  },
  {
    id: "defects",
    label: "11. Defects / Chips",
    required: false,
    hint: "Close-up of any known scratches, dents, or wear points",
  },
];

interface Props {
  initialImages?: string[];
  initialHeroImage?: string;
  onChange: (data: {
    orderedImages: string[];
    heroImage: string;
    isComplete: boolean;
    missingCount: number;
    slots: Record<string, string>;
  }) => void;
}

export default function CategorizedPhotoChecklist({
  initialImages = [],
  initialHeroImage,
  onChange,
}: Props) {
  // Initialize slots from initial images or defaults
  const [slotMap, setSlotMap] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    PHOTO_SLOTS.forEach((slot, index) => {
      if (slot.id === "front" && initialHeroImage) {
        initial[slot.id] = initialHeroImage;
      } else if (initialImages[index]) {
        initial[slot.id] = initialImages[index];
      } else if (slot.defaultPlaceholder && initialImages.length === 0 && !initialHeroImage) {
        initial[slot.id] = slot.defaultPlaceholder;
      }
    });
    return initial;
  });

  const [uploadingSlot, setUploadingSlot] = useState<string | null>(null);

  const requiredSlots = PHOTO_SLOTS.filter((s) => s.required);
  const filledRequiredCount = requiredSlots.filter((s) => Boolean(slotMap[s.id]?.trim())).length;
  const isComplete = filledRequiredCount === requiredSlots.length;
  const missingSlots = requiredSlots.filter((s) => !Boolean(slotMap[s.id]?.trim()));

  const emitChange = (updated: Record<string, string>) => {
    // Generate ordered images: mandatory slots first in canonical order, then filled optional slots
    const orderedImages: string[] = [];
    PHOTO_SLOTS.forEach((slot) => {
      if (updated[slot.id]?.trim()) {
        orderedImages.push(updated[slot.id].trim());
      }
    });

    const heroImage = updated["front"]?.trim() || orderedImages[0] || "";
    const filledReq = requiredSlots.filter((s) => Boolean(updated[s.id]?.trim())).length;
    const complete = filledReq === requiredSlots.length;

    onChange({
      orderedImages,
      heroImage,
      isComplete: complete,
      missingCount: requiredSlots.length - filledReq,
      slots: updated,
    });
  };

  const handleFileUpload = async (slotId: string, file: File) => {
    setUploadingSlot(slotId);
    const fileExt = file.name.split(".").pop();
    const fileName = `${slotId}-${Date.now()}.${fileExt}`;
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
          const updated = { ...slotMap, [slotId]: publicUrlData.publicUrl };
          setSlotMap(updated);
          emitChange(updated);
          setUploadingSlot(null);
          return;
        }
      }

      // Local Data URL fallback
      const reader = new FileReader();
      reader.onload = (e) => {
        if (e.target?.result) {
          const updated = { ...slotMap, [slotId]: e.target.result as string };
          setSlotMap(updated);
          emitChange(updated);
        }
      };
      reader.readAsDataURL(file);
    } catch {
      const objectUrl = URL.createObjectURL(file);
      const updated = { ...slotMap, [slotId]: objectUrl };
      setSlotMap(updated);
      emitChange(updated);
    } finally {
      setUploadingSlot(null);
    }
  };

  const handleUrlChange = (slotId: string, url: string) => {
    const updated = { ...slotMap, [slotId]: url };
    setSlotMap(updated);
    emitChange(updated);
  };

  const handleRemove = (slotId: string) => {
    const updated = { ...slotMap };
    delete updated[slotId];
    setSlotMap(updated);
    emitChange(updated);
  };

  return (
    <div className="p-5 rounded-3xl bg-[#12161F] border border-[#2D3748] space-y-4 font-sans text-left">
      {/* Header and Progress Status */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#2D3748] pb-3">
        <div>
          <h4 className="text-sm font-black text-white uppercase tracking-wider font-heading flex items-center gap-2">
            <Camera className="w-4 h-4 text-revio-orange" /> Mandatory Angle Inspection Checklist
          </h4>
          <p className="text-[11px] text-zinc-400 mt-0.5">
            Every Revio listing must provide the 8 mandatory exterior, interior, engine, and odometer angles before publication.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {isComplete ? (
            <span className="px-3 py-1 rounded-full bg-emerald-500/15 border border-emerald-500/40 text-emerald-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <CheckCircle2 className="w-3.5 h-3.5" /> 8/8 Required Angles Ready
            </span>
          ) : (
            <span className="px-3 py-1 rounded-full bg-amber-500/15 border border-amber-500/40 text-amber-400 font-extrabold text-[11px] uppercase tracking-wider flex items-center gap-1.5 shadow-sm">
              <AlertCircle className="w-3.5 h-3.5" /> {filledRequiredCount}/8 Required Angles Filled
            </span>
          )}
        </div>
      </div>

      {/* Warning banner if incomplete */}
      {!isComplete && (
        <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0" />
          <span>
            <strong>Publication Blocked:</strong> Missing required photos:{" "}
            {missingSlots.map((s) => s.label).join(", ")}.
          </span>
        </div>
      )}

      {/* Photo Checklist Slots Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {PHOTO_SLOTS.map((slot) => {
          const currentUrl = slotMap[slot.id];
          const isFilled = Boolean(currentUrl && currentUrl.trim().length > 0);

          return (
            <div
              key={slot.id}
              className={`p-3 rounded-2xl border transition-all flex flex-col justify-between space-y-2 ${
                isFilled
                  ? "bg-[#1A2230] border-[#3B4758]"
                  : slot.required
                  ? "bg-[#1E1919] border-amber-500/30 hover:border-amber-500/60"
                  : "bg-[#161B24] border-[#2D3748]"
              }`}
            >
              <div className="space-y-1.5">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-white line-clamp-1">{slot.label}</span>
                  {slot.required ? (
                    <span className="px-1.5 py-0.5 rounded bg-revio-orange/20 text-revio-orange font-black text-[9px] uppercase tracking-wider border border-revio-orange/40">
                      Req
                    </span>
                  ) : (
                    <span className="px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-400 font-bold text-[9px] uppercase tracking-wider">
                      Opt
                    </span>
                  )}
                </div>
                <p className="text-[10px] text-zinc-400 line-clamp-1">{slot.hint}</p>
              </div>

              {/* Photo Preview / Upload Area */}
              <div className="relative aspect-video rounded-xl overflow-hidden bg-black/50 border border-[#2D3748] flex items-center justify-center group">
                {isFilled ? (
                  <>
                    <img
                      src={currentUrl}
                      alt={slot.label}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                    />
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2 p-2">
                      <button
                        type="button"
                        onClick={() => handleRemove(slot.id)}
                        className="p-1.5 rounded-lg bg-red-600/80 hover:bg-red-600 text-white text-xs font-bold transition-colors cursor-pointer"
                        title="Remove photo"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <span className="absolute bottom-1 right-1 px-1.5 py-0.5 rounded bg-black/70 text-emerald-400 text-[9px] font-bold flex items-center gap-1 border border-emerald-500/30">
                      <CheckCircle2 className="w-2.5 h-2.5" /> Set
                    </span>
                  </>
                ) : (
                  <label className="flex flex-col items-center justify-center p-3 text-center cursor-pointer hover:bg-white/5 w-full h-full transition-colors">
                    <UploadCloud className="w-5 h-5 text-zinc-400 group-hover:text-revio-orange mb-1" />
                    <span className="text-[10px] font-bold text-zinc-300">
                      {uploadingSlot === slot.id ? "Uploading..." : "Upload Photo"}
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) handleFileUpload(slot.id, f);
                      }}
                    />
                  </label>
                )}
              </div>

              {/* Direct URL input fallback */}
              <input
                type="text"
                placeholder="Or paste image URL..."
                value={currentUrl || ""}
                onChange={(e) => handleUrlChange(slot.id, e.target.value)}
                className="w-full bg-[#12161F] border border-[#2D3748] rounded-lg px-2 py-1 text-[10px] text-zinc-300 font-mono placeholder-zinc-600 focus:outline-none focus:border-revio-orange"
              />
            </div>
          );
        })}
      </div>
    </div>
  );
}
