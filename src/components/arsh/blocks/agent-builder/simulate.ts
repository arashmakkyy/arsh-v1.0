import type { AgentConfig, TestReply, TestToolCall } from "./types";

/**
 * Built-in reply used when onSend is left out. Matches billing, bug and
 * booking requests and changes its answer and tool calls to the tools that
 * are on. Disabled tools are never called.
 */
export function simulateReply(message: string, config: AgentConfig): TestReply {
  const on = (id: string) => config.tools.includes(id);
  const lower = message.toLowerCase();
  const calls: TestToolCall[] = [];

  if (/charg|refund|invoice|billing|payment|twice|duplicate/.test(lower)) {
    if (on("stripe")) calls.push({ tool: "stripe", label: "Searched customers", result: "2 charges on Oct 14" });
    if (config.files.some(f => (f.status ?? "ready") === "ready"))
      calls.push({ tool: "knowledge", label: "Read Refund policy 2026.pdf", result: "Section 2.1" });
    if (on("gmail")) calls.push({ tool: "gmail", label: "Drafted reply", result: "maya@northwind.studio" });
    return {
      calls,
      text: "Maya Chen at Northwind was charged $49.00 twice on Oct 14. The second charge is a duplicate from a retried payment. The refund policy allows a full refund for duplicates within 30 days. I drafted a reply to Maya and can refund $49.00 once you approve.",
    };
  }

  if (/bug|broken|error|crash|fail|export/.test(lower)) {
    if (on("linear")) calls.push({ tool: "linear", label: "Created issue", result: "ENG-2481" });
    if (on("slack")) calls.push({ tool: "slack", label: "Posted message", result: "#support-escalations" });
    return {
      calls,
      text: "I filed ENG-2481, “CSV export fails for team workspaces”, with the customer's steps and flagged it in #support-escalations. I told the customer the team is on it, without promising a date. I'll follow up when the issue moves to In progress.",
    };
  }

  if (/book|call|meeting|calendar|schedule|enterprise/.test(lower)) {
    if (on("notion")) calls.push({ tool: "notion", label: "Searched help center", result: "Enterprise plan" });
    if (on("google-calendar")) {
      calls.push({ tool: "google-calendar", label: "Checked availability", result: "Thu 10:00" });
      return {
        calls,
        text: "I found the Enterprise plan page and a free slot on Thursday at 10:00. I can book the call with the sales team and send the invite once you confirm the customer's email.",
      };
    }
    return {
      calls,
      text: "Google Calendar is turned off, so I can't book time directly. Turn it on in Configure, or I can share the sales team's booking link from the Enterprise plan page.",
    };
  }

  if (config.files.some(f => (f.status ?? "ready") === "ready"))
    calls.push({ tool: "knowledge", label: "Searched knowledge", result: `${config.files.length} files` });
  return {
    calls,
    text: `I checked the configured tools and knowledge for “${message}”. Nothing needs escalating yet — I can draft a reply from the help docs, or hand this to a person if you'd rather.`,
  };
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function fileKind(name: string): string {
  const ext = name.split(".").pop() ?? "";
  return ext.toUpperCase();
}
