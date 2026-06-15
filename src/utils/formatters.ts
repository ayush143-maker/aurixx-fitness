export function formatNumber(value: number, decimals = 0): string {
  return value.toLocaleString(undefined, {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
}

export function formatWeight(kg: number, unit: "kg" | "lb" = "kg"): string {
  if (unit === "lb") {
    return `${formatNumber(kg * 2.20462, 1)} lb`;
  }
  return `${formatNumber(kg, 1)} kg`;
}

export function kgToLb(kg: number): number {
  return kg * 2.20462;
}

export function lbToKg(lb: number): number {
  return lb / 2.20462;
}

export function capitalize(str: string): string {
  if (!str) return str;
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export function formatCategoryLabel(category: string): string {
  return category
    .split("_")
    .map((word) => capitalize(word))
    .join(" ");
}

export function xpForLevel(level: number): number {
  return Math.pow(level - 1, 2) * 100;
}

export function xpProgressInLevel(xp: number, level: number): { current: number; required: number; percent: number } {
  const currentLevelMin = xpForLevel(level);
  const nextLevelMin = xpForLevel(level + 1);
  const required = nextLevelMin - currentLevelMin;
  const current = xp - currentLevelMin;
  const percent = required > 0 ? Math.min(100, Math.max(0, (current / required) * 100)) : 100;
  return { current, required, percent };
}
