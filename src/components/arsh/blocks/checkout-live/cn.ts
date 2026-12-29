import { twMerge } from "tailwind-merge";
export function cn(...i: Array<string | false | null | undefined>): string {
  return twMerge(i.filter(Boolean).join(" "));
}
