import { useEffect, useRef, useState } from "react";
import type {
  LivePage,
  LiveVisitorEvent,
  LiveVisitorPing,
  LiveVisitorsStream,
} from "./types";

interface City {
  city: string;
  country: string;
  lat: number;
  lon: number;
}

const CITIES: City[] = [
  { city: "San Francisco", country: "US", lat: 37.8, lon: -122.4 },
  { city: "New York", country: "US", lat: 40.7, lon: -74 },
  { city: "Austin", country: "US", lat: 30.3, lon: -97.7 },
  { city: "Seattle", country: "US", lat: 47.6, lon: -122.3 },
  { city: "London", country: "GB", lat: 51.5, lon: -0.1 },
  { city: "Manchester", country: "GB", lat: 53.5, lon: -2.2 },
  { city: "Berlin", country: "DE", lat: 52.5, lon: 13.4 },
  { city: "Munich", country: "DE", lat: 48.1, lon: 11.6 },
  { city: "Paris", country: "FR", lat: 48.9, lon: 2.4 },
  { city: "Amsterdam", country: "NL", lat: 52.4, lon: 4.9 },
  { city: "Stockholm", country: "SE", lat: 59.3, lon: 18.1 },
  { city: "Zurich", country: "CH", lat: 47.4, lon: 8.5 },
  { city: "Tokyo", country: "JP", lat: 35.7, lon: 139.7 },
  { city: "Bengaluru", country: "IN", lat: 13, lon: 77.6 },
  { city: "Mumbai", country: "IN", lat: 19.1, lon: 72.9 },
  { city: "São Paulo", country: "BR", lat: -23.6, lon: -46.6 },
];

const LABELS = ["Signed up", "Signed up", "Signed up", "Upgraded to Pro", "Upgraded to Team"];

const INITIAL_PAGES: LivePage[] = [
  { path: "/pricing", visitors: 30 },
  { path: "/docs/quickstart", visitors: 26 },
  { path: "/", visitors: 18 },
  { path: "/changelog", visitors: 11 },
  { path: "/blog/realtime-analytics", visitors: 10 },
];

let seq = 0;
const nextId = () => `sim-${++seq}`;
const pick = <T,>(items: T[]): T => items[Math.floor(Math.random() * items.length)]!;

function initialEvents(now: number): LiveVisitorEvent[] {
  const seed: Array<[string, number, number]> = [
    ["Signed up", 0, 0],
    ["Signed up", 6, 6],
    ["Upgraded to Pro", 0, 19],
    ["Signed up", 12, 41],
    ["Signed up", 4, 61],
  ];
  return seed.map(([label, cityIndex, ago]) => {
    const place = CITIES[cityIndex]!;
    return {
      id: nextId(),
      label,
      city: place.city,
      country: place.country,
      at: now - ago * 1000,
      lat: place.lat,
      lon: place.lon,
    };
  });
}

function initialPings(): LiveVisitorPing[] {
  return [0, 6, 7, 12, 13].map((index) => {
    const place = CITIES[index]!;
    return { id: nextId(), lat: place.lat, lon: place.lon };
  });
}

/**
 * The simulated stream behind the default demo: about 128 people, a new
 * arrival every 600ms, drifting page counts and a conversion every 2.4s.
 * Nothing is fetched or tracked.
 */
export function useLiveVisitorsSimulation(active = true): LiveVisitorsStream {
  const [stream, setStream] = useState<LiveVisitorsStream>(() => ({
    count: 128,
    pages: INITIAL_PAGES,
    visitors: initialPings(),
    events: initialEvents(Date.now()),
  }));
  const activeRef = useRef(active);
  activeRef.current = active;

  useEffect(() => {
    if (!active) return;
    const arrival = window.setInterval(() => {
      const place = pick(CITIES);
      setStream((prev) => ({
        ...prev,
        count: Math.min(148, Math.max(112, prev.count + Math.round((Math.random() - 0.46) * 5))),
        visitors: [
          ...prev.visitors.slice(-9),
          { id: nextId(), lat: place.lat, lon: place.lon },
        ],
        pages: prev.pages.map((page) => ({
          ...page,
          visitors: Math.max(
            6,
            Math.min(34, page.visitors + Math.round((Math.random() - 0.5) * 3)),
          ),
        })),
      }));
    }, 600);
    const conversion = window.setInterval(() => {
      const place = pick(CITIES);
      const event: LiveVisitorEvent = {
        id: nextId(),
        label: pick(LABELS),
        city: place.city,
        country: place.country,
        at: Date.now(),
        lat: place.lat,
        lon: place.lon,
      };
      setStream((prev) => ({
        ...prev,
        events: [event, ...prev.events].slice(0, 6),
        visitors: [
          ...prev.visitors.slice(-9),
          { id: nextId(), lat: place.lat, lon: place.lon, kind: "event" as const },
        ],
      }));
    }, 2400);
    return () => {
      window.clearInterval(arrival);
      window.clearInterval(conversion);
    };
  }, [active]);

  return stream;
}
