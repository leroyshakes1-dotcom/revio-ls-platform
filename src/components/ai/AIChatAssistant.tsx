"use client";

import React, { useState } from "react";
import { Bot, Send, Sparkles, ShieldCheck, Flame, ArrowRight, User } from "lucide-react";
import Link from "next/link";
import { MOCK_VEHICLES } from "@/data/vehicles";
import { formatCurrency } from "@/lib/utils";

interface ChatMessage {
  sender: "ai" | "user";
  text: string;
  recommendations?: typeof MOCK_VEHICLES;
}

export default function AIChatAssistant() {
  const [inputQuery, setInputQuery] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      sender: "ai",
      text: "Hello! I am your Revio × L.S Performance AI Advisor. How can I assist your car buying, inspection, or performance decision in Namibia today?",
    },
  ]);
  const [loading, setLoading] = useState(false);

  const handleSend = (queryText?: string) => {
    const textToSend = queryText || inputQuery;
    if (!textToSend.trim()) return;

    const newMessages: ChatMessage[] = [
      ...messages,
      { sender: "user", text: textToSend },
    ];
    setMessages(newMessages);
    setInputQuery("");
    setLoading(true);

    setTimeout(() => {
      // Intelligent matching logic
      const lower = textToSend.toLowerCase();
      let matches = MOCK_VEHICLES;
      let replyText = "Based on your criteria and current Namibian market telemetry, here are top recommendations:";

      if (lower.includes("suv") || lower.includes("offroad") || lower.includes("desert") || lower.includes("350,000") || lower.includes("reliable")) {
        matches = MOCK_VEHICLES.filter((v) => v.drivetrain === "4WD" || v.bodyType === "SUV" || v.bodyType === "Bakkie / Pickup");
        replyText = "For Namibian offroad terrain and desert expeditions, I strongly recommend vehicles with verified 4WD, Revio Platinum/Gold certification, and robust chassis telemetry:";
      } else if (lower.includes("supercar") || lower.includes("porsche") || lower.includes("fast") || lower.includes("performance")) {
        matches = MOCK_VEHICLES.filter((v) => v.make === "Porsche" || v.make === "BMW" || v.horsepower > 350);
        replyText = "Here are our highest-rated L.S Performance supercars and track-focused machines available in Namibia:";
      }

      setMessages((prev) => [
        ...prev,
        {
          sender: "ai",
          text: replyText,
          recommendations: matches.slice(0, 3),
        },
      ]);
      setLoading(false);
    }, 900);
  };

  const presetQueries = [
    "I'm looking for a reliable SUV or 4x4 under N$1,900,000 for desert trips",
    "What supercars are certified by Revio with 90+ Deal Score?",
    "Which bakkie has the best resale value in Windhoek?",
  ];

  return (
    <div className="bg-dark-800/90 border border-zinc-700/80 rounded-3xl p-6 md:p-8 space-y-6 shadow-2xl text-left">
      <div className="flex items-center gap-3 border-b border-zinc-700/60 pb-4">
        <div className="w-12 h-12 rounded-2xl bg-purple-500/20 border border-purple-500/40 flex items-center justify-center text-purple-400">
          <Bot className="w-7 h-7" />
        </div>
        <div>
          <h3 className="text-xl font-black text-white flex items-center gap-2">
            AI Vehicle Recommendation & Buying Assistant
            <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
          </h3>
          <p className="text-xs text-zinc-400">
            Ask in natural language. Powered by Revio Deal Scores and L.S Performance telemetry.
          </p>
        </div>
      </div>

      {/* Preset Suggestions */}
      <div className="flex flex-wrap gap-2">
        {presetQueries.map((preset, idx) => (
          <button
            key={idx}
            onClick={() => handleSend(preset)}
            className="text-left text-xs bg-dark-900 border border-zinc-700/60 hover:border-purple-500/60 text-zinc-300 hover:text-white px-3 py-1.5 rounded-full transition-all"
          >
            💡 {preset}
          </button>
        ))}
      </div>

      {/* Message Stream */}
      <div className="space-y-4 max-h-[420px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-zinc-700">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`flex items-start gap-3 ${
              msg.sender === "user" ? "flex-row-reverse" : "flex-row"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 text-xs font-bold ${
                msg.sender === "user"
                  ? "bg-orange-500 text-white"
                  : "bg-purple-950 text-purple-300 border border-purple-800"
              }`}
            >
              {msg.sender === "user" ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[85%] p-4 rounded-2xl text-xs space-y-3 ${
                msg.sender === "user"
                  ? "bg-orange-600 text-white rounded-tr-none"
                  : "bg-dark-900 border border-zinc-700 text-zinc-200 rounded-tl-none"
              }`}
            >
              <p className="leading-relaxed">{msg.text}</p>

              {/* Recommendations Component */}
              {msg.recommendations && (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                  {msg.recommendations.map((v) => (
                    <div
                      key={v.id}
                      className="bg-dark-800 border border-zinc-700 p-3 rounded-xl space-y-2 text-left"
                    >
                      <span className="text-[10px] font-bold text-orange-400 uppercase block">
                        {v.conditionBadge} Certified • Deal Score {v.dealScore}
                      </span>
                      <h4 className="font-bold text-white line-clamp-1">{v.title}</h4>
                      <p className="text-sm font-extrabold text-white">{formatCurrency(v.price)}</p>
                      <Link
                        href={`/marketplace/${v.id}`}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-cyan-400 hover:text-cyan-300"
                      >
                        View Vehicle & Inspection Report <ArrowRight className="w-3 h-3" />
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex items-center gap-2 text-xs text-purple-400 font-bold p-2">
            <Sparkles className="w-4 h-4 animate-spin" /> Analyzing Namibian automotive database...
          </div>
        )}
      </div>

      {/* Input Bar */}
      <div className="flex items-center gap-2 bg-dark-900 border border-zinc-700 rounded-2xl p-2">
        <input
          type="text"
          value={inputQuery}
          onChange={(e) => setInputQuery(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && handleSend()}
          placeholder="Ask AI anything (e.g. 'Best 4x4 bakkie under N$700,000 in Windhoek')..."
          className="flex-1 bg-transparent px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none"
        />
        <button
          onClick={() => handleSend()}
          className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs rounded-xl transition-all shadow-lg flex items-center gap-1.5"
        >
          Send
          <Send className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}
