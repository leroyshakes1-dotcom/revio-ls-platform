"use client";

import React from "react";
import Link from "next/link";

interface ConsentCheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: React.ReactNode;
}

export default function ConsentCheckbox({ checked, onChange, label }: ConsentCheckboxProps) {
  return (
    <label className="flex items-start gap-3 cursor-pointer group">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="mt-0.5 w-4 h-4 rounded border-zinc-700 bg-dark-800 text-revio-orange focus:ring-revio-orange/50 focus:ring-offset-dark-900 cursor-pointer accent-orange-500 shrink-0"
      />
      <span className="text-xs text-zinc-400 leading-relaxed group-hover:text-zinc-300 transition-colors">
        {label || (
          <>
            I consent to Revio Automotive processing my personal information as described in the{" "}
            <Link href="/privacy" className="text-revio-orange hover:underline underline-offset-2">
              Privacy Policy
            </Link>.
          </>
        )}
      </span>
    </label>
  );
}
