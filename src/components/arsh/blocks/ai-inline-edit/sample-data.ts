import type { CompletionRequest, EditRequest, EditorDocument, QuickAction } from "./types";

export const sampleDocument: EditorDocument = {
  title: "Offline mode launch plan",
  paragraphs: [
    "We are going to be launching offline mode for the Field app on October 14.",
    "Crews in rural areas has been asking for this for over a year. Today, a lost signal can erase an entire inspection.",
    "The rollout happens in three stages. Internal teams and 20 pilot customers get access on October 14. Business plans follow on October 28.",
    "Next week we will",
  ],
};

export const sampleActions: QuickAction[] = [
  { id: "shorten", label: "Shorten", instruction: "Shorten this text, keeping the meaning." },
  { id: "clearer", label: "Make clearer", instruction: "Make this text clearer and more direct." },
  { id: "friendlier", label: "Friendlier tone", instruction: "Rewrite this in a friendlier tone." },
  { id: "formal", label: "More formal", instruction: "Rewrite this in a more formal tone." },
  { id: "grammar", label: "Fix grammar", instruction: "Fix the grammar, changing nothing else." },
];

const SCRIPTED: Record<string, string> = {
  "shorten:We are going to be launching offline mode for the Field app on October 14.":
    "Offline mode for the Field app launches October 14.",
  "clearer:We are going to be launching offline mode for the Field app on October 14.":
    "We launch offline mode for the Field app on October 14.",
  "friendlier:We are going to be launching offline mode for the Field app on October 14.":
    "Offline mode lands in the Field app on October 14!",
  "formal:We are going to be launching offline mode for the Field app on October 14.":
    "Offline mode for the Field app will launch on October 14.",
};

function scriptedResult(request: EditRequest): string {
  const exact = SCRIPTED[`${request.actionId ?? ""}:${request.text}`];
  if (exact) return exact;
  if (request.actionId === "grammar") {
    return request.text
      .replace(/\bhas been\b/g, "have been")
      .replace(/\bthey was\b/g, "they were")
      .replace(/\s{2,}/g, " ");
  }
  if (request.actionId === "shorten") {
    return request.text
      .replace(/\bWe are going to be launching\b/g, "We launch")
      .replace(/\bin order to\b/g, "to")
      .replace(/\ba lot of\b/g, "many");
  }
  if (request.actionId === "friendlier" && !request.text.endsWith("!")) {
    return request.text.replace(/\.$/, "!");
  }
  return request.text;
}

/** Scripted stand-in for a model: streams the replacement word by word. */
export async function* scriptedEdit(
  request: EditRequest,
  signal: AbortSignal,
): AsyncIterable<string> {
  const result = scriptedResult(request);
  const words = result.split(/(?<=\s)/);
  for (const word of words) {
    if (signal.aborted) return;
    await new Promise((resolve) => setTimeout(resolve, 110));
    if (signal.aborted) return;
    yield word;
  }
}

export async function scriptedCompletion(request: CompletionRequest): Promise<string | null> {
  await new Promise((resolve) => setTimeout(resolve, 450));
  if (request.text.trimEnd().endsWith("Next week we will")) {
    return " share the support macros and a short walkthrough video, so the team can answer conflict questions before the pilot starts.";
  }
  if (/[.!?]$/.test(request.text.trimEnd())) {
    return " Everything a technician captures offline syncs automatically once the device is back online.";
  }
  return null;
}
