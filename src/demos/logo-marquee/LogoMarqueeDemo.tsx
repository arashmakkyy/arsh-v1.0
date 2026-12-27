import { LogoMarquee, type LogoMarqueeBrand } from "../../components/arsh/blocks/logo-marquee";

const svg = (body: string) =>
  `data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">${body}</svg>`)}`;

const brands: LogoMarqueeBrand[] = [
  { name: "Northwind", icon: svg('<circle cx="12" cy="12" r="9"/>'), color: "#0f766e" },
  { name: "Acme", icon: svg('<rect x="4" y="4" width="16" height="16" rx="4"/>'), color: "#b45309" },
  { name: "Globex", icon: svg('<path d="M12 3l9 18H3z"/>'), color: "#4338ca" },
  { name: "Initech", icon: svg('<path d="M4 4h16v6H4zm0 10h16v6H4z"/>'), color: "#be123c" },
  { name: "Umbrella", icon: svg('<path d="M12 3a9 9 0 019 9H3a9 9 0 019-9zm-1 9h2v8a1 1 0 11-2 0z"/>'), color: "#1d4ed8" },
  { name: "Soylent", icon: svg('<polygon points="12,2 22,8 22,16 12,22 2,16 2,8"/>'), color: "#15803d" },
  { name: "Hooli", icon: svg('<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>'), color: "#7e22ce" },
];

export function LogoMarqueeDemo() {
  return (
    <div className="flex h-full w-full items-start justify-center overflow-auto bg-background p-6">
      <div className="w-full max-w-4xl rounded-panel border border-border bg-surface">
        <LogoMarquee brands={brands} />
      </div>
    </div>
  );
}
