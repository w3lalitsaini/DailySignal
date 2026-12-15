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
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" role="dialog" aria-modal="true" aria-label="Reading preferences">
      <div className="w-full max-w-md rounded-2xl bg-white dark:bg-[#131820] border border-[#e7e5e0] dark:border-[#262c36] p-6 shadow-2xl">
        <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#e7e5e0] dark:border-[#262c36]">
          <h3 className="font-serif text-lg font-bold">Reading Preferences</h3>
          <button
            onClick={() => setIsReaderModalOpen(false)}
            aria-label="Close"
            className="p-1 rounded hover:bg-[#f3f1eb] dark:hover:bg-[#161b22] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="space-y-4 text-xs">
          <div>
            <label className="block font-semibold mb-1.5">Typeface</label>
            <div className="grid grid-cols-4 gap-2">
              {(["reading", "serif", "sans", "mono"] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setFontFamily(f)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    fontFamily === f
                      ? "bg-teal-700 text-white border-teal-700"
                      : "border-[#e7e5e0] dark:border-[#262c36]"
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1.5">Font Size</label>
            <div className="grid grid-cols-4 gap-2">
              {(["sm", "base", "lg", "xl"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFontSize(s)}
                  className={`py-2 rounded-lg border uppercase cursor-pointer ${
                    fontSize === s
                      ? "bg-teal-700 text-white border-teal-700"
                      : "border-[#e7e5e0] dark:border-[#262c36]"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1.5">Line Spacing</label>
            <div className="grid grid-cols-3 gap-2">
              {(["compact", "relaxed", "spacious"] as const).map((l) => (
                <button
                  key={l}
                  onClick={() => setLineSpacing(l)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    lineSpacing === l
                      ? "bg-teal-700 text-white border-teal-700"
                      : "border-[#e7e5e0] dark:border-[#262c36]"
                  }`}
                >
                  {l}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block font-semibold mb-1.5">Column Width</label>
            <div className="grid grid-cols-3 gap-2">
              {(["narrow", "normal", "wide"] as const).map((w) => (
                <button
                  key={w}
                  onClick={() => setContentWidth(w)}
                  className={`py-2 rounded-lg border capitalize cursor-pointer ${
                    contentWidth === w
                      ? "bg-teal-700 text-white border-teal-700"
                      : "border-[#e7e5e0] dark:border-[#262c36]"
                  }`}
                >
                  {w}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-6 pt-4 border-t border-[#e7e5e0] dark:border-[#262c36] flex items-center justify-between">
          <button
            onClick={resetPreferences}
            className="inline-flex items-center gap-1.5 text-xs text-[#57534e] dark:text-[#8b949e] hover:text-[#141413] dark:hover:text-white cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset defaults
          </button>
          <button
            onClick={() => setIsReaderModalOpen(false)}
            className="px-4 py-2 rounded-lg bg-teal-700 text-white text-xs font-semibold cursor-pointer"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
