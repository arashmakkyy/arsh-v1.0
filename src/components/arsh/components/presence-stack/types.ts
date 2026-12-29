export type PresenceStatus = "active" | "idle" | "typing";

export interface PresencePerson {
  id: string;
  name: string;
  src?: string;
  status?: PresenceStatus;
  detail?: string;
}

export interface PresenceStackLabels {
  you: string;
  active: string;
  idle: string;
  typing: string;
  more: string;
  showEveryone: string;
  person: string;
  people: string;
  joined: string;
  left: string;
}

export const DEFAULT_LABELS: PresenceStackLabels = {
  you: "(you)",
  active: "Active now",
  idle: "Idle",
  typing: "Typing",
  more: "more",
  showEveryone: "Show everyone",
  person: "person",
  people: "people",
  joined: "joined",
  left: "left",
};

export function statusText(person: PresencePerson, labels: PresenceStackLabels): string {
  if (person.status === "typing") return labels.typing;
  if (person.status === "idle") return labels.idle;
  return labels.active;
}

export function detailText(person: PresencePerson, labels: PresenceStackLabels): string {
  return person.detail ?? statusText(person, labels);
}

export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}
