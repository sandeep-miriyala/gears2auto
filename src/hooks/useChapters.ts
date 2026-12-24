"use client";

import { useQuery } from "@tanstack/react-query";
import { withBasePath } from "@/lib/basePath";
import type { ChapterMeta } from "@/lib/types";

export function useChapters() {
  return useQuery<ChapterMeta[]>({
    queryKey: ["chapters", "manifest"],
    queryFn: async () => {
      const res = await fetch(withBasePath("/chapters/manifest.json"));
      if (!res.ok) throw new Error("Could not load the chapter list.");
      return res.json();
    },
  });
}

export function useChapterText(chapter: ChapterMeta | undefined) {
  return useQuery<string>({
    queryKey: ["chapters", "text", chapter?.num],
    queryFn: async () => {
      const res = await fetch(withBasePath(`/chapters/${chapter!.file}`));
      if (!res.ok) throw new Error(`Could not load Chapter ${chapter!.num}.`);
      return res.text();
    },
    enabled: !!chapter,
  });
}
