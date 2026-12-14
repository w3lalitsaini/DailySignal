"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

type FontFamily = "serif" | "sans" | "reading" | "mono";
type FontSize = "sm" | "base" | "lg" | "xl";
type LineSpacing = "compact" | "relaxed" | "spacious";
type ContentWidth = "narrow" | "normal" | "wide";

interface ReaderPreferencesContextValue {
  fontFamily: FontFamily;
  setFontFamily: (v: FontFamily) => void;
  fontSize: FontSize;
  setFontSize: (v: FontSize) => void;
  lineSpacing: LineSpacing;
  setLineSpacing: (v: LineSpacing) => void;
  contentWidth: ContentWidth;
  setContentWidth: (v: ContentWidth) => void;
  focusMode: boolean;
  setFocusMode: (v: boolean) => void;
  toggleFocusMode: () => void;
  isReaderModalOpen: boolean;
  setIsReaderModalOpen: (v: boolean) => void;
  getProseClasses: () => string;
  getContentWidthClass: () => string;
  resetPreferences: () => void;
}

const ReaderPreferencesContext = createContext<ReaderPreferencesContextValue | undefined>(undefined);

export function ReaderPreferencesProvider({ children }: { children: React.ReactNode }) {
  const [fontFamily, setFontFamily] = useState<FontFamily>("reading");
  const [fontSize, setFontSize] = useState<FontSize>("base");
  const [lineSpacing, setLineSpacing] = useState<LineSpacing>("relaxed");
  const [contentWidth, setContentWidth] = useState<ContentWidth>("normal");
  const [focusMode, setFocusMode] = useState(false);
  const [isReaderModalOpen, setIsReaderModalOpen] = useState(false);

  useEffect(() => {
    const f = localStorage.getItem("dailysignal_font_family") as FontFamily | null;
    const s = localStorage.getItem("dailysignal_font_size") as FontSize | null;
    const l = localStorage.getItem("dailysignal_line_spacing") as LineSpacing | null;
    const w = localStorage.getItem("dailysignal_content_width") as ContentWidth | null;
    if (f) setFontFamily(f);
    if (s) setFontSize(s);
    if (l) setLineSpacing(l);
    if (w) setContentWidth(w);
  }, []);

  useEffect(() => {
    localStorage.setItem("dailysignal_font_family", fontFamily);
  }, [fontFamily]);
  useEffect(() => {
    localStorage.setItem("dailysignal_font_size", fontSize);
  }, [fontSize]);
  useEffect(() => {
    localStorage.setItem("dailysignal_line_spacing", lineSpacing);
  }, [lineSpacing]);
  useEffect(() => {
    localStorage.setItem("dailysignal_content_width", contentWidth);
  }, [contentWidth]);

  const getProseClasses = () => {
    const fontClass = {
      serif: "font-serif",
      sans: "font-sans",
      reading: "font-reading",
      mono: "font-mono"
    }[fontFamily];

    const sizeClass = {
      sm: "text-[16px] sm:text-[17px]",
      base: "text-[18px] sm:text-[19px]",
      lg: "text-[20px] sm:text-[21px]",
      xl: "text-[22px] sm:text-[23px]"
    }[fontSize];

    const spacingClass = {
      compact: "leading-[1.65]",
      relaxed: "leading-[1.85]",
      spacious: "leading-[2.1]"
    }[lineSpacing];

    return `${fontClass} ${sizeClass} ${spacingClass}`;
  };

  const getContentWidthClass = () =>
    ({
      narrow: "max-w-2xl",
      normal: "max-w-4xl",
      wide: "max-w-5xl"
    })[contentWidth];

  const resetPreferences = () => {
    setFontFamily("reading");
    setFontSize("base");
    setLineSpacing("relaxed");
    setContentWidth("normal");
    setFocusMode(false);
  };

  return (
    <ReaderPreferencesContext.Provider
      value={{
        fontFamily,
        setFontFamily,
        fontSize,
        setFontSize,
        lineSpacing,
        setLineSpacing,
        contentWidth,
        setContentWidth,
        focusMode,
        setFocusMode,
        toggleFocusMode: () => setFocusMode((p) => !p),
        isReaderModalOpen,
        setIsReaderModalOpen,
        getProseClasses,
        getContentWidthClass,
        resetPreferences
      }}
    >
      {children}
    </ReaderPreferencesContext.Provider>
  );
}

export function useReaderPreferences() {
  const ctx = useContext(ReaderPreferencesContext);
  if (!ctx) throw new Error("useReaderPreferences must be used within ReaderPreferencesProvider");
  return ctx;
}
