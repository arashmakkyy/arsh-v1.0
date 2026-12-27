import { useEffect, useState } from "react";

export function useDirection(): "ltr" | "rtl" {
  const [dir, setDir] = useState<"ltr" | "rtl">(() =>
    typeof document !== "undefined" && document.documentElement.dir === "rtl" ? "rtl" : "ltr",
  );
  useEffect(() => {
    const root = document.documentElement;
    const update = () => setDir(root.dir === "rtl" ? "rtl" : "ltr");
    update();
    const observer = new MutationObserver(update);
    observer.observe(root, { attributes: true, attributeFilter: ["dir"] });
    return () => observer.disconnect();
  }, []);
  return dir;
}
