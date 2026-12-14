"use client";

import React from "react";
import { RotateCcw, X } from "lucide-react";
import { useReaderPreferences } from "@/context/ReaderPreferencesContext";

export function ReaderControlsModal() {
  const {
    fontFamily,
    setFontFamily,
    fontSize,
    setFontSize,
    lineSpacing,
    setLineSpacing,
    contentWidth,
    setContentWidth,
    isReaderModalOpen,
    setIsReaderModalOpen,
    resetPreferences
  } = useReaderPreferences();

  if (!isReaderModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" role="dialog" aria-modal="true">
      <div className="w-full max-w-md rounded-2xl bg-white border border-stone-200 p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-stone-200">
          <h3 className="font-serif text-lg font-bold text-stone-900">Reading Preferences</h3>
          <button
            onClick={() => setIsReaderModalOpen(false)}
            aria-label="Close"
            className="p-1 rounded hover:bg-stone-100 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold text-stone-700 mb-1.5">Typeface</label>
            <div className="grid grid-cols-4 gap-2">
              {(["reading", "serif", "sans", "mono"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFontFamily(f)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    fontFamily === f ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-700"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1.5">Font Size</label>
            <div className="grid grid-cols-4 gap-2">
              {(["sm", "base", "lg", "xl"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFontSize(s)}
                  className={`py-2 rounded-lg border uppercase cursor-pointer ${
                    fontSize === s ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-700"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1.5">Line Spacing</label>
            <div className="grid grid-cols-3 gap-2">
              {(["compact", "relaxed", "spacious"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLineSpacing(l)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    lineSpacing === l ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-700"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold text-stone-700 mb-1.5">Column Width</label>
            <div className="grid grid-cols-3 gap-2">
              {(["narrow", "normal", "wide"] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setContentWidth(w)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    contentWidth === w ? "bg-stone-900 text-white border-stone-900" : "border-stone-200 text-stone-700"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-stone-200 flex items-center justify-between">
          <button
            onClick={resetPreferences}
            className="inline-flex items-center gap-1.5 text-xs text-stone-500 hover:text-stone-900 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset defaults
          </button>
          <button
            onClick={() => setIsReaderModalOpen(false)}
            className="px-4 py-2 rounded-lg bg-stone-900 text-white text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
