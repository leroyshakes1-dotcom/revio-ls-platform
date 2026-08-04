"use client";

import React, { createContext, useContext, useState } from "react";

export type AmbientMode = "offwhite" | "sunset" | "performance" | "slate" | "darkstealth";

interface AmbientContextType {
  ambientMode: AmbientMode;
  setAmbientMode: (mode: AmbientMode) => void;
}

const AmbientContext = createContext<AmbientContextType>({
  ambientMode: "offwhite",
  setAmbientMode: () => {},
});

export const AmbientProvider = ({ children }: { children: React.ReactNode }) => {
  const [ambientMode, setAmbientMode] = useState<AmbientMode>("offwhite");

  return (
    <AmbientContext.Provider value={{ ambientMode, setAmbientMode }}>
      <div className={`app-ambient-container mode-${ambientMode}`}>
        {children}
      </div>
    </AmbientContext.Provider>
  );
};

export const useAmbient = () => useContext(AmbientContext);
