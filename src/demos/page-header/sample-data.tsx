import { FileSpreadsheet, FileText, Film, PenTool, Presentation } from "lucide-react";
import type {
  PageHeaderActivity,
  PageHeaderFile,
  PageHeaderIssue,
  PageHeaderMilestone,
  PageHeaderPersonMap,
  PageHeaderUpdate,
} from "../../components/arsh/blocks/page-header";
import { person } from "../_shared/media";

const emma = person("emma-collins");
const marcus = person("marcus-johnson");
const ava = person("ava-mitchell");
const sofia = person("sofia-ramirez");
const jasmine = person("jasmine-brooks");

export const pageHeaderPeople: PageHeaderPersonMap = {
  emma: { name: emma.name, src: emma.src },
  marcus: { name: marcus.name, src: marcus.src },
  ava: { name: ava.name, src: ava.src },
  sofia: { name: sofia.name, src: sofia.src },
  jasmine: { name: jasmine.name, src: jasmine.src },
};

export const pageHeaderIssues: PageHeaderIssue[] = [
  { id: "CHK-138", title: "Saved card list clips the expiry date on small screens", owner: "sofia", label: "Bug" },
  { id: "CHK-136", title: "Add an edit link beside each section of the review step", owner: "emma", label: "Design" },
  { id: "CHK-135", title: "Wallet sheet opens twice after a failed card check", owner: "marcus", label: "Bug" },
  { id: "CHK-133", title: "Show the delivery estimate before payment", owner: "ava", label: "Research" },
  { id: "CHK-131", title: "Promo code field loses focus after an invalid code", owner: "sofia", label: "Bug" },
  { id: "CHK-129", title: "Track drop-off between review and pay", owner: "ava", label: "Analytics" },
  { id: "CHK-127", title: "Preselect the last used card for returning customers", owner: "marcus", label: "Feature" },
  { id: "CHK-124", title: "Write clearer copy for declined cards", owner: "emma", label: "Content" },
  { id: "CHK-122", title: "Address autocomplete drops apartment numbers", owner: "sofia", label: "Bug" },
];

export const pageHeaderUpdates: PageHeaderUpdate[] = [
  { id: "u4", author: "emma", date: "Sep 19", tone: "success", status: "On track", body: "Saved payment methods reached every iOS customer on Thursday. Returning customers now finish checkout 3.1 points more often. The review step is next." },
  { id: "u3", author: "ava", date: "Sep 12", tone: "success", status: "On track", body: "Five usability sessions are done. People trust a single review step as long as the total stays visible while they edit." },
  { id: "u2", author: "marcus", date: "Sep 5", tone: "warning", status: "At risk", body: "Card tokenization is waiting on the payments team. We moved the review step ahead so the October date can hold." },
  { id: "u1", author: "emma", date: "Aug 29", tone: "success", status: "On track", body: "Kickoff. Scope is saved cards, one review step, and a staged rollout starting October 14." },
];

export const pageHeaderFiles: PageHeaderFile[] = [
  { name: "Checkout flows v3", kind: "Design file", size: "18.4 MB", owner: "emma", date: "Sep 20", icon: PenTool },
  { name: "Review step walkthrough", kind: "Video", size: "46 MB", owner: "emma", date: "Sep 18", icon: Film },
  { name: "Payments API notes", kind: "Document", size: "96 KB", owner: "marcus", date: "Sep 16", icon: FileText },
  { name: "Usability findings, round two", kind: "PDF", size: "2.1 MB", owner: "ava", date: "Sep 13", icon: FileText },
  { name: "Rollout plan", kind: "Slides", size: "4.8 MB", owner: "sofia", date: "Sep 11", icon: Presentation },
  { name: "Conversion baseline", kind: "Spreadsheet", size: "640 KB", owner: "ava", date: "Sep 9", icon: FileSpreadsheet },
  { name: "Empty and error states", kind: "Design file", size: "9.2 MB", owner: "emma", date: "Sep 6", icon: PenTool },
  { name: "Launch checklist", kind: "Document", size: "54 KB", owner: "sofia", date: "Sep 2", icon: FileText },
];

export const pageHeaderMilestones: PageHeaderMilestone[] = [
  { name: "Saved payment methods", note: "Shipped Sep 18", state: "done" },
  { name: "Single review step", note: "In progress, due Oct 1", state: "active" },
  { name: "Staged rollout", note: "Planned for Oct 14", state: "planned" },
];

export const pageHeaderActivity: PageHeaderActivity[] = [
  { who: "ava", text: "moved CHK-131 to review", time: "1h ago" },
  { who: "marcus", text: "merged the saved cards endpoint", time: "3h ago" },
  { who: "emma", text: "shared Checkout flows v3", time: "Yesterday" },
  { who: "sofia", text: "closed CHK-119, a double charge on retry", time: "Yesterday" },
  { who: "jasmine", text: "set the rollout date to October 14", time: "Sep 17" },
];

export const pageHeaderDraftIssues = [
  "Keyboard focus skips the save card checkbox",
  "Recalculate tax when the shipping country changes",
  "Pay button needs a pressed and loading state",
  "Review totals wrap awkwardly at large text sizes",
];

export const pageHeaderDraftUpdates = [
  "The review step is in staging behind a flag. If error rates hold through Friday, we open it to 10% of traffic on Monday.",
  "Declined card copy is final and with support for review. No change to the October 14 rollout.",
];
