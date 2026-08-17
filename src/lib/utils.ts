import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | undefined | null): string {
  const val = Math.round(amount || 0);
  const formatted = new Intl.NumberFormat("en-US").format(val);
  return `N$ ${formatted}`;
}

export function formatNumber(num: number | undefined | null): string {
  return new Intl.NumberFormat("en-US").format(num || 0);
}
