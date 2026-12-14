"use client";

import React from "react";
import { AuthProvider } from "@/context/AuthContext";
import { BookmarkProvider } from "@/context/BookmarkContext";
import { ConsentProvider } from "@/context/ConsentContext";
import { ReaderPreferencesProvider } from "@/context/ReaderPreferencesContext";
import { ThemeProvider } from "@/context/ThemeContext";

export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider>
      <ConsentProvider>
        <AuthProvider>
          <BookmarkProvider>
            <ReaderPreferencesProvider>{children}</ReaderPreferencesProvider>
          </BookmarkProvider>
        </AuthProvider>
      </ConsentProvider>
    </ThemeProvider>
  );
}
