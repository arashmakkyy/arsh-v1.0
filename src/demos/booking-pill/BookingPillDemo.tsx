import { BookingPill } from "../../components/arsh/components/booking-pill";

const CLOSED_MONDAY = 1;
const FULL = new Set(["20:00", "21:00", "21:30"]);

function isAvailable(date: string, time: string, partySize: number): boolean {
  const [y = 1970, m = 1, d = 1] = date.split("-").map(Number);
  if (new Date(y, m - 1, d).getDay() === CLOSED_MONDAY) return false;
  if (FULL.has(time)) return false;
  if (partySize > 2 && time === "22:30") return false;
  if (partySize > 6 && time === "19:00") return false;
  return true;
}

export function BookingPillDemo() {
  return (
    <div
      data-accent="blue"
      className="flex h-full min-h-[420px] w-full items-end justify-center bg-background px-3 pb-8 pt-2"
    >
      <BookingPill
        venue="Olea"
        venueDetail="432 Octavia Street, San Francisco"
        startDate="2026-09-21"
        isAvailable={isAvailable}
      />
    </div>
  );
}
