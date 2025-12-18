export const hexToRgb = (
  hex: string
): { r: number; g: number; b: number } | null => {
  const normalized = hex.replace("#", "").trim();
  const full =
    normalized.length === 3
      ? normalized
          .split("")
          .map((c) => c + c)
          .join("")
      : normalized.slice(0, 6);
  if (full.length !== 6) return null;
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if (Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) return null;
  return { r, g, b };
};

// Pick black/white for readable contrast on colored backgrounds
export const getReadableOnColor = (bgHex: string): string => {
  const rgb = hexToRgb(bgHex);
  if (!rgb) return "#FFFFFF";
  const luminance = 0.299 * rgb.r + 0.587 * rgb.g + 0.114 * rgb.b;
  return luminance > 160 ? "#111111" : "#FFFFFF";
};
