export type BookingStep = "start" | "party" | "date" | "time" | "review" | "booked";

export interface Booking {
  date: string;
  time: string;
  partySize: number;
}

export interface BookingPillLabels {
  back: string;
  backToPartySize: string;
  backToDates: string;
  changeTime: string;
  fewerGuests: string;
  moreGuests: string;
  guest: string;
  guests: string;
  nextChooseDate: string;
  nextChooseTime: string;
  partySize: string;
  date: string;
  time: string;
  free: string;
  timesFree: (count: number, date: string) => string;
  reviewBooking: string;
  confirmBooking: string;
  booking: string;
  dateLabel: string;
  timeLabel: string;
  guestsLabel: string;
  bookedTitle: (partySize: number) => string;
  bookAnother: string;
  bookingError: string;
}

export const DEFAULT_LABELS: BookingPillLabels = {
  back: "Back",
  backToPartySize: "Back to party size",
  backToDates: "Back to dates",
  changeTime: "Change time",
  fewerGuests: "Fewer guests",
  moreGuests: "More guests",
  guest: "guest",
  guests: "guests",
  nextChooseDate: "Next, choose a date",
  nextChooseTime: "Next, choose a time",
  partySize: "Party size",
  date: "Date",
  time: "Time",
  free: "free",
  timesFree: (count, date) => `${count} times free on ${date}`,
  reviewBooking: "Review booking",
  confirmBooking: "Confirm booking",
  booking: "Booking…",
  dateLabel: "Date",
  timeLabel: "Time",
  guestsLabel: "Guests",
  bookedTitle: (partySize) => `Table for ${partySize} booked`,
  bookAnother: "Book another table",
  bookingError: "That table could not be booked. Please try again.",
};

export interface BookingPillProps {
  venue: string;
  venueDetail?: string;
  startDate: string;
  days?: number;
  times?: string[];
  isAvailable?: (date: string, time: string, partySize: number) => boolean;
  preferredTime?: string;
  minPartySize?: number;
  maxPartySize?: number;
  defaultPartySize?: number;
  onConfirm?: (booking: Booking) => Promise<void> | void;
  onStepChange?: (step: BookingStep) => void;
  hourCycle?: 12 | 24;
  label?: string;
  labels?: Partial<BookingPillLabels>;
  className?: string;
}
