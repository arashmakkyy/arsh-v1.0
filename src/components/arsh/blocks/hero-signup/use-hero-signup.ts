import {
  useEffect,
  useRef,
  useState,
  type FormEvent,
} from "react";
import { typoSuggestion, validateEmail } from "./validate";

export type HeroSignupState = "idle" | "submitting" | "error" | "success";

interface Options {
  count: number;
  onSubscribe?: (
    email: string,
  ) => void | number | Promise<void | number>;
  onStateChange?: (state: HeroSignupState) => void;
}

/** Waitlist state machine: validation, typo suggestion, simulated submit. */
export function useHeroSignup({ count, onSubscribe, onStateChange }: Options) {
  const sectionRef = useRef<HTMLElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLDivElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const failedOnce = useRef(false);
  const [email, setEmail] = useState("");
  const [state, setState] = useState<HeroSignupState>("idle");
  const [touched, setTouched] = useState(false);
  const [position, setPosition] = useState(count + 1);
  const [failure, setFailure] = useState("");
  const [shake, setShake] = useState(0);
  const [buttonWidth, setButtonWidth] = useState(113);
  const [rtl, setRtl] = useState(false);

  const validation = validateEmail(email);
  const suggestion = state === "idle" ? typoSuggestion(email.trim()) : null;
  const showValidation =
    touched && validation !== null && state !== "success";
  const displayCount = state === "success" ? count + 1 : count;

  useEffect(() => onStateChange?.(state), [state, onStateChange]);
  useEffect(() => {
    if (state === "success")
      confirmRef.current?.focus({ preventScroll: true });
  }, [state]);

  async function submit(event?: FormEvent) {
    event?.preventDefault();
    if (state === "submitting" || state === "success") return;
    setTouched(true);
    if (validation) {
      setShake((n) => n + 1);
      inputRef.current?.focus();
      return;
    }
    if (buttonRef.current) setButtonWidth(buttonRef.current.offsetWidth + 6);
    if (sectionRef.current)
      setRtl(getComputedStyle(sectionRef.current).direction === "rtl");
    setState("submitting");
    try {
      let result: void | number = undefined;
      if (onSubscribe) {
        result = await onSubscribe(email.trim());
      } else {
        await new Promise((resolve) => setTimeout(resolve, 750));
        if (/fail/i.test(email) && !failedOnce.current) {
          failedOnce.current = true;
          throw new Error("We couldn't save your spot");
        }
      }
      setPosition(typeof result === "number" ? result : count + 1);
      setState("success");
    } catch (error) {
      setFailure(
        error instanceof Error ? error.message : "We couldn't save your spot",
      );
      setState("error");
    }
  }

  function changeEmail() {
    setState("idle");
    setTouched(false);
    requestAnimationFrame(() => {
      inputRef.current?.focus();
      inputRef.current?.select();
    });
  }

  function applySuggestion() {
    if (!suggestion) return;
    setEmail(suggestion);
    inputRef.current?.focus();
  }

  function editEmail(value: string) {
    setEmail(value);
    if (state === "error") setState("idle");
  }

  return {
    sectionRef,
    inputRef,
    confirmRef,
    buttonRef,
    email,
    state,
    position,
    failure,
    shake,
    buttonWidth,
    rtl,
    validation,
    suggestion,
    showValidation,
    displayCount,
    submit,
    changeEmail,
    applySuggestion,
    editEmail,
    markTouched: () => setTouched(true),
  };
}
