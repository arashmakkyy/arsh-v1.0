import { useCallback, useEffect, useRef, useState } from "react";
import { useInView, useReducedMotion } from "motion/react";
import { SAMPLE_REFERRALS, type Referral, type ReferralCardLabels, type ReferralStage } from "./types";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
export const isEmail = (v: string) => EMAIL_RE.test(v.trim());

export interface UseReferralOptions {
  referrals?: Referral[];
  simulate: boolean;
  maxInvites: number;
  labels: ReferralCardLabels;
  onInvite?: (emails: string[], options: { signal: AbortSignal }) => void | Promise<unknown>;
}

export function useReferral({ referrals, simulate, maxInvites, labels, onInvite }: UseReferralOptions) {
  const [list, setList] = useState<Referral[]>(() => referrals ?? SAMPLE_REFERRALS);
  const [chips, setChips] = useState<string[]>([]);
  const [draft, setDraft] = useState("");
  const [hint, setHint] = useState<{ text: string; error: boolean }>({ text: labels.hint, error: false });
  const [sending, setSending] = useState(false);
  const [announce, setAnnounce] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);
  const inView = useInView(rootRef, { amount: 0.4, once: true });
  const reduced = useReducedMotion();
  const timers = useRef<number[]>([]);
  const played = useRef(false);
  const abort = useRef<AbortController | null>(null);

  useEffect(() => {
    if (referrals) setList(referrals);
  }, [referrals]);
  useEffect(() => () => {
    timers.current.forEach(clearTimeout);
    abort.current?.abort();
  }, []);

  const later = useCallback((ms: number, fn: () => void) => {
    timers.current.push(window.setTimeout(fn, ms));
  }, []);
  const setStage = useCallback((id: string, stage: ReferralStage) => {
    setList((prev) => prev.map((r) => (r.id === id ? { ...r, stage } : r)));
  }, []);

  // Sample program: a friend subscribes, another signs up and subscribes.
  useEffect(() => {
    if (!simulate || !inView || played.current) return;
    played.current = true;
    const k = reduced ? 0.5 : 1;
    later(2200 * k, () => setStage("chloe", "earned"));
    later(3600 * k, () => setStage("ryan", "signed-up"));
    later(4600 * k, () => setStage("ryan", "earned"));
  }, [simulate, referrals, inView, reduced, later, setStage]);

  const addChips = useCallback(
    (raw: string[]): boolean => {
      const values = raw.map((v) => v.trim()).filter(Boolean);
      if (!values.length) return true;
      const bad = values.find((v) => !isEmail(v));
      if (bad) {
        setHint({ text: labels.invalidEmail(bad), error: true });
        return false;
      }
      const next = [...chips];
      for (const v of values) if (!next.includes(v)) next.push(v);
      if (next.length > maxInvites) {
        setHint({ text: labels.tooMany(maxInvites), error: true });
        setChips(next.slice(0, maxInvites));
        return false;
      }
      setChips(next);
      setHint({ text: labels.hint, error: false });
      return true;
    },
    [chips, labels, maxInvites],
  );

  const send = useCallback(async () => {
    if (sending) return;
    let emails = chips;
    if (draft.trim()) {
      if (!isEmail(draft)) {
        setHint({ text: labels.invalidEmail(draft.trim()), error: true });
        return;
      }
      emails = [...chips, draft.trim()];
    }
    if (!emails.length) {
      setHint({ text: labels.hint, error: false });
      return;
    }
    setSending(true);
    abort.current = new AbortController();
    try {
      if (onInvite) await onInvite(emails, { signal: abort.current.signal });
      else await new Promise((r) => setTimeout(r, 900));
      const now = new Date().toISOString();
      const added: Referral[] = emails.map((email, i) => ({
        id: `invite-${Date.now()}-${i}`,
        email,
        stage: "invited",
        invitedAt: now,
      }));
      setList((prev) => [...added, ...prev]);
      setChips([]);
      setDraft("");
      const msg = onInvite ? labels.inviteSent(emails.length) : labels.simulatedInvite(emails.length);
      setHint({ text: msg, error: false });
      setAnnounce(msg);
      if (simulate && added[0]) {
        const id = added[0].id;
        later(2400, () => setStage(id, "signed-up"));
        later(5200, () => setStage(id, "earned"));
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message : labels.hint;
      setHint({ text: msg, error: true });
      setAnnounce(msg);
    } finally {
      setSending(false);
    }
  }, [chips, draft, labels, later, onInvite, sending, setStage, simulate]);

  return {
    rootRef, list, chips, setChips, draft, setDraft, hint, setHint,
    sending, announce, setAnnounce, addChips, send,
  };
}
