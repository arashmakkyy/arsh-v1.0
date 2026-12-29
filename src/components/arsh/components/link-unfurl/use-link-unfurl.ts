import { useCallback, useEffect, useRef, useState } from "react";
import type {
  LinkState,
  LinkUnfurlPreview,
  LinkUnfurlProps,
  Segment,
} from "./types";
let seq = 0;
export const uid = () => `lu-${++seq}`;
function plainPreview(url: string): LinkUnfurlPreview {
  const host =
    url.replace(/^https?:\/\//, "").replace(/^www\./, "").split("/")[0] ?? url;
  return { url, site: host, title: host, description: url.replace(/^https?:\/\//, "") };
}
type Options = Pick<
  LinkUnfurlProps,
  "samples" | "resolve" | "autoExpand" | "autoPlay" | "speed" | "paused" | "onSend"
> & { defaultValue: string; samples: LinkUnfurlPreview[] };
export function useLinkUnfurl(opts: Options) {
  const { samples, resolve, autoExpand = true, autoPlay = true } = opts;
  const speed = opts.speed ?? 1;
  const rootRef = useRef<HTMLDivElement>(null);
  const editorRef = useRef<HTMLDivElement>(null);
  const laneRef = useRef<HTMLDivElement>(null);
  const interacted = useRef(false);
  const aborts = useRef(new Map<string, AbortController>());
  const [segments, setSegments] = useState<Segment[]>([
    { kind: "text", id: uid(), value: opts.defaultValue },
  ]);
  const [links, setLinks] = useState<Record<string, LinkState>>({});
  const [announce, setAnnounce] = useState("");
  const [sendState, setSendState] = useState<"idle" | "sending" | "sent">("idle");
  const [sendError, setSendError] = useState("");
  const linksRef = useRef(links);
  linksRef.current = links;
  const segmentsRef = useRef(segments);
  segmentsRef.current = segments;
  const measureOrigin = useCallback((id: string) => {
    const chip = editorRef.current?.querySelector<HTMLElement>(`[data-link-id="${id}"]`);
    const lane = laneRef.current;
    if (!chip || !lane) return undefined;
    const c = chip.getBoundingClientRect();
    const l = lane.getBoundingClientRect();
    const rtl = getComputedStyle(lane).direction === "rtl";
    return { x: rtl ? l.right - c.right : c.left - l.left, y: c.top - l.top - 10, w: c.width };
  }, []);
  const setOpen = useCallback(
    (id: string, open: boolean) => {
      setLinks((prev) => {
        const link = prev[id];
        if (!link) return prev;
        const next = { ...prev };
        if (open) {
          const openIds = segmentsRef.current
            .filter((s) => s.kind === "link" && s.id !== id)
            .map((s) => s.id)
            .filter((oid) => prev[oid]?.open && !prev[oid]?.closing);
          for (const oid of openIds.slice(0, Math.max(0, openIds.length - 1)))
            next[oid] = { ...prev[oid]!, open: false, closing: true };
        }
        return {
          ...next,
          [id]: {
            ...link,
            open,
            closing: !open && link.open,
            origin: open ? (measureOrigin(id) ?? link.origin) : link.origin,
          },
        };
      });
      const link = linksRef.current[id];
      if (link?.preview)
        setAnnounce(
          open
            ? `Preview shown. ${link.preview.site}, ${link.preview.title}.`
            : `Preview collapsed. ${link.preview.title}.`,
        );
    },
    [measureOrigin],
  );
  const startResolve = useCallback(
    (id: string, url: string) => {
      aborts.current.get(id)?.abort();
      const ctrl = new AbortController();
      aborts.current.set(id, ctrl);
      const sample = samples.find((s) => s.url === url);
      const work = resolve
        ? resolve(url, ctrl.signal)
        : new Promise<LinkUnfurlPreview | null>((res) =>
            window.setTimeout(
              () => res(sample ?? plainPreview(url)),
              (sample ? 900 : 1150) / speed,
            ),
          );
      work
        .then(async (preview) => {
          if (ctrl.signal.aborted) return;
          if (!preview) throw new Error("none");
          if (preview.image)
            await new Promise<void>((res) => {
              const img = new Image();
              img.onload = img.onerror = () => res();
              img.src = preview.image as string;
            });
          if (ctrl.signal.aborted) return;
          setLinks((prev) =>
            prev[id] ? { ...prev, [id]: { ...prev[id], status: "ready", preview } } : prev,
          );
          if (autoExpand)
            requestAnimationFrame(() => {
              setOpen(id, true);
              setAnnounce(`Preview shown. ${preview.site}, ${preview.title}.`);
            });
          else setAnnounce(`Preview ready. ${preview.site}, ${preview.title}.`);
        })
        .catch(() => {
          if (ctrl.signal.aborted) return;
          setLinks((prev) =>
            prev[id] ? { ...prev, [id]: { ...prev[id], status: "failed" } } : prev,
          );
          setAnnounce("Preview failed to load. Click the link to try again.");
        });
    },
    [resolve, samples, speed, autoExpand, setOpen],
  );
  const insertLink = useCallback(
    (url: string, build: (chip: Segment) => Segment[]) => {
      const id = uid();
      setLinks((prev) => ({
        ...prev,
        [id]: { id, url, status: "loading", open: false, closing: false },
      }));
      setSegments(build({ kind: "link", id }));
      setAnnounce(`Link added. Loading preview for ${url}.`);
      startResolve(id, url);
      return id;
    },
    [startResolve],
  );
  const addLink = useCallback(
    (url: string) =>
      insertLink(url, (chip) => {
        const prev = segmentsRef.current;
        const last = prev[prev.length - 1];
        const needsSpace =
          last?.kind === "text" && last.value !== "" && !/\s$/.test(last.value);
        return [
          ...prev,
          ...(needsSpace ? [{ kind: "text", id: uid(), value: " " } as Segment] : []),
          chip,
          { kind: "text", id: uid(), value: " " },
        ];
      }),
    [insertLink],
  );
  const removeLink = useCallback((id: string) => {
    aborts.current.get(id)?.abort();
    const title = linksRef.current[id]?.preview?.title;
    setSegments((prev) => prev.filter((s) => s.id !== id));
    setLinks((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setAnnounce(title ? `Link removed. ${title}.` : "Link removed.");
  }, []);
  const toggleLink = useCallback(
    (id: string) => {
      const link = linksRef.current[id];
      if (!link) return;
      if (link.status === "failed") {
        setLinks((prev) => ({ ...prev, [id]: { ...prev[id]!, status: "loading" } }));
        startResolve(id, link.url);
      } else if (link.status === "ready") setOpen(id, !(link.open && !link.closing));
    },
    [setOpen, startResolve],
  );
  const send = useCallback(async () => {
    if (sendState === "sending") return;
    const text = segmentsRef.current
      .map((s) => (s.kind === "text" ? s.value : (linksRef.current[s.id]?.url ?? "")))
      .join("")
      .trim();
    if (!text) return;
    const previews = segmentsRef.current
      .filter((s) => s.kind === "link")
      .map((s) => linksRef.current[s.id]?.preview)
      .filter((p): p is LinkUnfurlPreview => !!p);
    setSendError("");
    setSendState("sending");
    try {
      await opts.onSend?.({ text, previews });
      aborts.current.forEach((c) => c.abort());
      setSegments([{ kind: "text", id: uid(), value: "" }]);
      setLinks({});
      setSendState("sent");
      setAnnounce("Message sent.");
      window.setTimeout(() => setSendState("idle"), 1600);
    } catch (err) {
      setSendState("idle");
      setSendError(err instanceof Error ? err.message : "Message could not be sent.");
    }
  }, [opts, sendState]);
  useEffect(() => {
    if (!autoPlay || opts.paused || samples.length === 0) return;
    const root = rootRef.current;
    if (!root) return;
    let timer = 0;
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          timer = window.setTimeout(() => {
            if (!interacted.current) addLink(samples[0]!.url);
          }, 650);
          io.disconnect();
        }
      },
      { threshold: 0.4 },
    );
    io.observe(root);
    return () => {
      io.disconnect();
      window.clearTimeout(timer);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    const map = aborts.current;
    return () => map.forEach((c) => c.abort());
  }, []);
  return {
    rootRef, editorRef, laneRef, interacted, aborts,
    segments, setSegments, links, setLinks, linksRef,
    announce, setAnnounce, sendState, sendError,
    setOpen, insertLink, addLink, removeLink, toggleLink, send,
  };
}
