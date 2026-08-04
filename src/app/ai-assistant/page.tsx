"use client";

import React from "react";
import AIChatAssistant from "@/components/ai/AIChatAssistant";
import { Bot, Sparkles } from "lucide-react";

export default function AIAssistantPage() {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left">
      <div className="p-8 rounded-3xl bg-gradient-to-r from-dark-800 via-dark-800 to-purple-950/40 border border-purple-500/40 shadow-2xl space-y-3">
        <div className="flex items-center gap-2">
          <span className="px-3 py-1 rounded-full bg-purple-950 text-purple-300 border border-purple-800 text-xs font-bold flex items-center gap-1.5 shadow-gold-glow">
            <Bot className="w-4 h-4 text-purple-400" /> Revio Intelligence AI
          </span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-black text-white flex items-center gap-2">
          AI VEHICLE FINDER & CONSULTATION ADVISOR
          <Sparkles className="w-6 h-6 text-purple-400 animate-pulse" />
        </h1>
        <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
          Describe your vehicle requirements in natural language (e.g. "I need a durable 4x4 bakkie under N$700,000 for desert driving near Swakopmund"). Our AI cross-references Revio Deal Scores and L.S Performance telemetry to give instant matches.
        </p>
      </div>

      <AIChatAssistant />
    </div>
  );
}
