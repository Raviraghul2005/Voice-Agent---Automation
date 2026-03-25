"use client";

import { Toaster as SonnerToaster } from "sonner";

export function Toaster() {
  return (
    <SonnerToaster
      richColors
      position="top-right"
      toastOptions={{
        classNames: {
          toast:
            "bg-white text-zinc-900 border border-zinc-200 shadow-md dark:bg-zinc-950 dark:text-zinc-50 dark:border-zinc-800",
          title: "font-medium",
          description: "text-sm text-zinc-600 dark:text-zinc-400",
        },
      }}
    />
  );
}

