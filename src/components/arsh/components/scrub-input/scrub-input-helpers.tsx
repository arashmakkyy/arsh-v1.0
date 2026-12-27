"use client";

import { useSyncExternalStore } from "react";
import type { Transition } from "motion/react";
import { motionTokens } from "./motion";

export type ScrubInputSource = "scrub" | "type" | "key" | "reset";

export interface ScrubInputChangeDetails {
  /** What produced the value: a label drag, a typed entry, an arrow key, or a double click reset. */
  source: ScrubInputSource;
  /** The unit in effect after the change. */
  unit: string;
}

export const { spring, duration, ease } = motionTokens;

/** Movement before a press on the label becomes a scrub, and the most pixels the field strains past a limit. */
export const SLOP = 3, STRAIN = 12, OVERSHOOT_CAP = 90;

export const physical = (visualDuration: number, bounce: number): Transition => {
  const root = 2 * Math.PI / (visualDuration * 1.2);
  return { type: "spring", stiffness: root * root, damping: 2 * (1 - bounce) * root, mass: 1, restDelta: .01, restSpeed: .5 };
};

export const settle = physical(spring.smooth.visualDuration, 0), shake = physical(spring.smooth.visualDuration, 0);

export const decimalsOf = (value: number) => {
  const text = String(value);
  if (text.includes("e-")) return Number(text.split("e-")[1]);
  return (text.split(".")[1] ?? "").length;
};

export const roundTo = (value: number, places: number) => { const f = 10 ** places; return Math.round(value * f) / f; };

/** iOS style resistance: each extra pixel gives less, and the strain never exceeds `limit`. */
export const rubber = (distance: number, limit = STRAIN) => Math.sign(distance) * (1 - 1 / (Math.abs(distance) * .55 / limit + 1)) * limit;

export const format = (value: number, places: number) => String(roundTo(value, places)).replace(/^-0$/, "0");

export type Parsed = { value: number; unit?: string } | null;

/** Evaluates + - * / and parentheses over numbers that may carry a unit. Returns null for anything else, or for an unknown unit. */
export function evaluateScrubExpression(text: string, units: readonly string[]): Parsed {
  const source = text.trim().replace(/,/g, ".").replace(/[×x](?=\s*[\d(.])/gi, "*").replace(/÷/g, "/").replace(/−/g, "-");
  if (!source) return null;
  const tokens = source.match(/\d*\.?\d+(?:e[+-]?\d+)?|[a-z%°]+|[-+*/()]|\S/gi);
  if (!tokens) return null;
  let index = 0, unit: string | undefined, bad = false;
  const known = units.map(entry => entry.toLowerCase());
  const peek = () => tokens[index];
  function primary(): number {
    const token = tokens![index++];
    if (token === "(") { const inner = sum(); if (tokens![index++] !== ")") bad = true; return inner; }
    if (token === "-") return -primary();
    if (token === "+") return primary();
    if (token === undefined || !/^\d*\.?\d+/.test(token)) { bad = true; return 0; }
    const number = Number(token);
    const next = peek();
    if (next && /^[a-z%°]+$/i.test(next)) {
      index++;
      const word = next.toLowerCase(), alias = word === "°" ? "deg" : word === "deg" ? "°" : word;
      const found = known.includes(word) ? known.indexOf(word) : known.indexOf(alias);
      if (found < 0) bad = true; else unit = units[found];
    }
    return number;
  }
  function product(): number {
    let left = primary();
    while (peek() === "*" || peek() === "/") { const op = tokens![index++]; const right = primary(); left = op === "*" ? left * right : left / right; }
    return left;
  }
  function sum(): number {
    let left = product();
    while (peek() === "+" || peek() === "-") { const op = tokens![index++]; const right = product(); left = op === "+" ? left + right : left - right; }
    return left;
  }
  const value = sum();
  if (bad || index !== tokens.length || !Number.isFinite(value)) return null;
  return { value, unit };
}

export const subscribe = () => () => {};

export function useHydrated() { return useSyncExternalStore(subscribe, () => true, () => false); }

export type Drag = { id: number; lastX: number; travel: number; raw: number; start: number; moved: boolean; locked: boolean; mouse: boolean };
