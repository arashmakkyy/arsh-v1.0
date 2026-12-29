import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { DEFAULT_LABELS, firstName, sentNames } from "./labels";
import type { ChannelState } from "./parts";
import type { ShareChannel, SharePerson, ShareSheetProps } from "./types";

export type Face = "trigger" | "panel" | "sent";
const wait = (ms: number) => new Promise((r) => window.setTimeout(r, ms));

export interface Fly {
  person: SharePerson;
  from: { x: number; y: number };
  to: { x: number; y: number };
}

export function useShareSheet(props: ShareSheetProps, reduced: boolean) {
  const { link, access, defaultAccess, onSend, onChannel, onCopy } = props;
  const labels = useMemo(() => ({ ...DEFAULT_LABELS, ...props.labels }), [props.labels]);
  const [face, setFace] = useState<Face>("trigger");
  const [accessValue, setAccessValue] = useState(defaultAccess ?? access[0]?.value ?? "");
  const [accessOpen, setAccessOpen] = useState(false);
  const [picked, setPicked] = useState<SharePerson[]>([]);
  const [channelStates, setChannelStates] = useState<Record<string, ChannelState>>({});
  const [copied, setCopied] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [warnPick, setWarnPick] = useState(false);
  const [shakeKey, setShakeKey] = useState(0);
  const [announce, setAnnounce] = useState({ key: 0, text: "" });
  const [fly, setFly] = useState<Fly | null>(null);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const copyRef = useRef<HTMLButtonElement>(null);
  const doneRef = useRef<HTMLButtonElement>(null);
  const avatarRefs = useRef(new Map<string, HTMLImageElement>());
  const chipAvatarRefs = useRef(new Map<string, HTMLImageElement>());
  const copyTimer = useRef(0);
  const say = useCallback((text: string) =>
    setAnnounce((a) => ({ key: a.key + 1, text })), []);

  const close = useCallback((focusTrigger: boolean) => {
    setFace("trigger");
    setAccessOpen(false);
    if (focusTrigger) window.setTimeout(() => triggerRef.current?.focus(), 60);
  }, []);

  useEffect(() => {
    if (face === "trigger") return;
    const onDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) close(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") close(true);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [face, close]);

  useEffect(() => {
    if (face === "panel") window.setTimeout(() => copyRef.current?.focus(), 80);
    if (face === "sent") window.setTimeout(() => doneRef.current?.focus(), 80);
  }, [face]);

  const handleCopy = async () => {
    try { await navigator.clipboard.writeText(link); } catch { /* clipboard unavailable */ }
    setCopied(true);
    say(labels.linkCopied);
    onCopy?.(accessValue);
    window.clearTimeout(copyTimer.current);
    copyTimer.current = window.setTimeout(() => setCopied(false), 2000);
  };

  const handleChannel = async (channel: ShareChannel) => {
    setChannelStates((s) => ({ ...s, [channel.id]: "pending" }));
    try {
      if (onChannel) await onChannel(channel.id); else await wait(900);
      setChannelStates((s) => ({ ...s, [channel.id]: "done" }));
      say(labels.channelDone(channel.label, channel.doneLabel));
    } catch {
      setChannelStates((s) => ({ ...s, [channel.id]: "failed" }));
      say(labels.channelFailed(channel.label));
    }
  };

  const togglePerson = (person: SharePerson) => {
    setWarnPick(false);
    if (picked.some((p) => p.id === person.id)) {
      setPicked(picked.filter((p) => p.id !== person.id));
      say(labels.removed(person.name));
      return;
    }
    const from = avatarRefs.current.get(person.id)?.getBoundingClientRect();
    setPicked([...picked, person]);
    say(labels.added(person.name));
    if (!reduced && from) {
      window.requestAnimationFrame(() => {
        const to = chipAvatarRefs.current.get(person.id)?.getBoundingClientRect();
        if (to) {
          setFly({ person, from: { x: from.x, y: from.y }, to: { x: to.x, y: to.y } });
          window.setTimeout(() => setFly(null), 400);
        }
      });
    }
  };

  const heading = labels.sentTo(sentNames(picked.map((p) => firstName(p.name)), labels));
  const currentAccess = access.find((a) => a.value === accessValue) ?? access[0];
  const sentSub = currentAccess
    ? `${currentAccess.label} · ${currentAccess.description.charAt(0).toLowerCase()}${currentAccess.description.slice(1)}`
    : "";

  const handleSend = async () => {
    if (picked.length === 0) {
      setWarnPick(true);
      setShakeKey((k) => k + 1);
      say(labels.pickSomeone);
      return;
    }
    setSending(true);
    setError(null);
    try {
      if (onSend) await onSend({ people: picked, access: accessValue });
      else await wait(1000);
      setFace("sent");
      say(heading);
    } catch {
      setError(labels.couldntSend);
      say(labels.couldntSend);
    } finally {
      setSending(false);
    }
  };

  const handleDone = () => {
    close(true);
    setPicked([]);
    setChannelStates({});
    setCopied(false);
    setError(null);
    setWarnPick(false);
  };

  const handleUndo = () => {
    setFace("panel");
    say(labels.backToSharing);
  };

  return {
    labels, face, setFace, accessValue, setAccessValue, accessOpen, setAccessOpen,
    picked, channelStates, copied, sending, error, warnPick, shakeKey, announce, fly,
    rootRef, triggerRef, copyRef, doneRef, avatarRefs, chipAvatarRefs,
    close, handleCopy, handleChannel, togglePerson, handleSend, handleDone, handleUndo,
    heading, sentSub,
  };
}
