"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2, AlertCircle, Info, X } from "lucide-react";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

let globalAddToast: (msg: string, type?: "success" | "error" | "info") => void = () => {};

export function showToast(message: string, type: "success" | "error" | "info" = "info") {
  globalAddToast(message, type);
}

export default function GlobalToast() {
  const [toasts, setToasts] = useState<Toast[]>([]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Override native browser alert with styled toast notifications
    window.alert = (message: string) => {
      const msgStr = String(message);
      let type: "success" | "error" | "info" = "info";
      const lower = msgStr.toLowerCase();
      
      if (
        lower.includes("success") || 
        lower.includes("confirm") || 
        lower.includes("verified") || 
        lower.includes("updated") || 
        lower.includes("created") || 
        lower.includes("saved") || 
        lower.includes("published") || 
        lower.includes("thank") ||
        lower.includes("complete")
      ) {
        type = "success";
      } else if (
        lower.includes("error") || 
        lower.includes("fail") || 
        lower.includes("invalid") || 
        lower.includes("reject") || 
        lower.includes("delete") ||
        lower.includes("unable")
      ) {
        type = "error";
      }
      
      addToast(msgStr, type);
    };

    globalAddToast = (message: string, type: "success" | "error" | "info" = "info") => {
      addToast(message, type);
    };
  }, []);

  const addToast = (message: string, type: "success" | "error" | "info") => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4500);
  };

  const removeToast = (id: number) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  if (toasts.length === 0) return null;

  return (
    <div className="fixed top-5 right-5 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none select-none">
      {toasts.map((t) => (
        <div
          key={t.id}
          className={`p-4 rounded-2xl shadow-2xl border pointer-events-auto flex items-start gap-3 animate-fade-in transition-all duration-300 ${
            t.type === "success"
              ? "bg-[#1B2B20]/95 border-emerald-500/30 text-emerald-300"
              : t.type === "error"
              ? "bg-[#2C1F1F]/95 border-red-500/30 text-red-300"
              : "bg-[#0D1425]/95 border-zinc-700/60 text-slate-100"
          }`}
        >
          {t.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400 flex-shrink-0 mt-0.5" />}
          {t.type === "error" && <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />}
          {t.type === "info" && <Info className="w-5 h-5 text-revio-orange flex-shrink-0 mt-0.5" />}
          <div className="flex-1 text-[11px] font-extrabold leading-normal">{t.message}</div>
          <button
            onClick={() => removeToast(t.id)}
            className="text-zinc-500 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      ))}
    </div>
  );
}
