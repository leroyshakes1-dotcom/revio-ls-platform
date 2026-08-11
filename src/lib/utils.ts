import { ClassValue, clsx } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(amount: number | undefined | null): string {
  return new Intl.NumberFormat("en-NA", {
    style: "currency",
    currency: "NAD",
    maximumFractionDigits: 0,
  })
    .format(amount || 0)
    .replace("NAD", "N$");
}

export function formatNumber(num: number | undefined | null): string {
  return new Intl.NumberFormat("en-US").format(num || 0);
}
