import type { InstallSnippetFramework, InstallSnippetPackageManager } from "./types";

export const PACKAGE_MANAGERS: { id: InstallSnippetPackageManager; label: string; verb: string }[] = [
  { id: "npm", label: "npm", verb: "install" },
  { id: "pnpm", label: "pnpm", verb: "add" },
  { id: "yarn", label: "yarn", verb: "add" },
  { id: "bun", label: "bun", verb: "add" },
];

/** Sample Lumen analytics SDK frameworks shown with no props. */
export const SAMPLE_FRAMEWORKS: InstallSnippetFramework[] = [
  {
    id: "next",
    label: "Next.js",
    install: { packages: "@lumen/next" },
    key: { file: ".env.local", code: "NEXT_PUBLIC_LUMEN_KEY={{key}}" },
    code: {
      file: "app/layout.tsx",
      code: [
        'import { Lumen } from "@lumen/next";',
        "",
        "export default function RootLayout({ children }) {",
        "  return (",
        '    <html lang="en">',
        "      <body>{children}<Lumen /></body>",
        "    </html>",
        "  );",
        "}",
      ].join("\n"),
    },
  },
  {
    id: "react",
    label: "React",
    install: { packages: "@lumen/react" },
    key: { file: ".env", code: "VITE_LUMEN_KEY={{key}}" },
    code: {
      file: "src/main.tsx",
      code: [
        'import { createRoot } from "react-dom/client";',
        'import { LumenProvider } from "@lumen/react";',
        'import App from "./App";',
        "",
        'createRoot(document.getElementById("root")!).render(',
        "  <LumenProvider apiKey={import.meta.env.VITE_LUMEN_KEY}>",
        "    <App />",
        "  </LumenProvider>",
        ");",
      ].join("\n"),
    },
  },
  {
    id: "vue",
    label: "Vue",
    install: { packages: "@lumen/vue" },
    key: { file: ".env", code: "VITE_LUMEN_KEY={{key}}" },
    code: {
      file: "src/main.ts",
      code: [
        'import { createApp } from "vue";',
        'import { lumen } from "@lumen/vue";',
        'import App from "./App.vue";',
        "",
        "createApp(App)",
        "  .use(lumen, { apiKey: import.meta.env.VITE_LUMEN_KEY })",
        '  .mount("#app");',
      ].join("\n"),
    },
  },
  {
    id: "html",
    label: "HTML",
    install: {
      file: "index.html",
      code: '<script src="https://cdn.lumen.dev/v2/lumen.min.js" defer></script>',
    },
    key: { file: "index.html", code: '<meta name="lumen-key" content="{{key}}" />' },
    code: {
      file: "index.html",
      code: [
        "<script>",
        '  window.addEventListener("load", () => {',
        "    lumen.page();",
        '    document.querySelector("#upgrade").onclick = () =>',
        '      lumen.track("upgrade_clicked", { plan: "pro" });',
        "  });",
        "</script>",
      ].join("\n"),
    },
  },
];

const KEY_CHARS = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";

/** Simulated demo key: lm_live_ plus 24 random characters. Nothing is sent. */
export function simulateKey(): Promise<string> {
  return new Promise(resolve => {
    setTimeout(() => {
      let suffix = "";
      for (let i = 0; i < 24; i++) suffix += KEY_CHARS[Math.floor(Math.random() * KEY_CHARS.length)];
      resolve(`lm_live_${suffix}`);
    }, 900);
  });
}
