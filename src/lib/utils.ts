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

export function calculateMonthlyInstalment(
  price: number | undefined | null,
  interestRate: number = 11.75,
  months: number = 72,
  depositPercentage: number = 10
): string {
  const p = price || 0;
  if (p <= 0) return "N$ 0 / pm";
  const deposit = p * (depositPercentage / 100);
  const principal = p - deposit;
  const monthlyRate = interestRate / 100 / 12;
  const monthlyPayment =
    (principal * monthlyRate) / (1 - Math.pow(1 + monthlyRate, -months));
  const rounded = Math.round(monthlyPayment);
  return `Est. N$ ${new Intl.NumberFormat("en-US").format(rounded)} / pm`;
}
