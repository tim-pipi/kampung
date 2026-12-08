"use client";

import { useState } from "react";
import { CATEGORIES, categoryEmoji } from "@/lib/constants";

// Emoji circle with the native select stretched invisibly over it, so a tap opens the system picker.
export function CategoryPicker({ defaultValue }: { defaultValue: string }) {
  const [value, setValue] = useState(defaultValue);
  return (
    <div className="relative flex h-11 w-11 flex-none items-center justify-center rounded-full border border-line bg-surface text-xl focus-within:ring-2 focus-within:ring-accent/40">
      <span aria-hidden="true">{categoryEmoji(value)}</span>
      <select
        name="category"
        aria-label="Category"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
      >
        {CATEGORIES.map((c) => (
          <option key={c} value={c}>
            {categoryEmoji(c)} {c}
          </option>
        ))}
      </select>
    </div>
  );
}
