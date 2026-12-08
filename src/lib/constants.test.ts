import { describe, expect, it } from "vitest";
import { CATEGORIES, CATEGORY_EMOJI, categoryEmoji } from "./constants";

describe("categoryEmoji", () => {
  it("maps every category to an emoji, unknown to 📦", () => {
    for (const c of CATEGORIES) expect(categoryEmoji(c)).toBe(CATEGORY_EMOJI[c]);
    expect(categoryEmoji("Rent")).toBe("🏠");
    expect(categoryEmoji("Bogus")).toBe("📦");
  });
});
