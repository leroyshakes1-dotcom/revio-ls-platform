"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

export default function CookieBanner() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const consent = localStorage.getItem("revio_cookie_consent");
    if (!consent) {
      setIsVisible(true);
    }
  }, []);

  if (!isVisible) return null;

  const acceptCookies = () => {
    localStorage.setItem("revio_cookie_consent", "true");
    setIsVisible(false);
  };

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 p-4 bg-[#2E3440] border-t border-[#4C566A] text-white text-xs shadow-2xl flex flex-col sm:flex-row items-center justify-between gap-4">
      <div className="max-w-4xl">
        <p>
          We use cookies and local storage to enhance your browsing experience, maintain your session, and improve our services. By continuing to use this site, you consent to our use of cookies.
        </p>
      </div>
      <div className="flex items-center gap-3 shrink-0">
        <Link href="/privacy" className="text-zinc-400 hover:text-white underline underline-offset-2 transition-colors">
          Manage Preferences
        </Link>
        <button
          onClick={acceptCookies}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold rounded-lg transition-colors"
        >
          Accept All
        </button>
      </div>
    </div>
  );
}
