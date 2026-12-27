"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import type { KeyboardEvent } from "react";
import { styles } from "./agent-plan.classes";

export interface TitleFieldProps {
  value: string;
  label: string;
  describedBy: string;
  placeholder: string;
  onChange: (value: string) => void;
  onFocus: () => void;
  onBlur: () => void;
  onKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
}

/** Auto-growing single-line textarea used for inline draft step titles. */
export function TitleField({
  value,
  label,
  describedBy,
  placeholder,
  onChange,
  onFocus,
  onBlur,
  onKeyDown,
}: TitleFieldProps) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const resize = () => {
    const node = ref.current;
    if (!node) return;
    node.style.height = "0px";
    node.style.height = `${node.scrollHeight}px`;
  };
  useLayoutEffect(resize, [value]);
  useEffect(() => {
    const node = ref.current;
    if (!node || typeof ResizeObserver === "undefined") return;
    let width = node.getBoundingClientRect().width;
    const observer = new ResizeObserver(entries => {
      const next = entries[0]?.contentRect.width ?? width;
      if (Math.abs(next - width) < 0.5) return;
      width = next;
      resize();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  return (
    <textarea
      ref={ref}
      data-plan-title=""
      rows={1}
      value={value}
      aria-label={label}
      aria-describedby={describedBy}
      placeholder={placeholder}
      className={styles.titleField}
      onChange={event => onChange(event.target.value)}
      onFocus={onFocus}
      onBlur={onBlur}
      onKeyDown={onKeyDown}
    />
  );
}
