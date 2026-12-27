import { ChangelogFeed } from "../../components/arsh/blocks/changelog-feed";
import { exampleEntries } from "./sample-data";

const exampleMonths = [
  { key: "2026-09", label: "September 2026", short: "Sep" },
  { key: "2026-08", label: "August 2026", short: "Aug" },
  { key: "2026-07", label: "July 2026", short: "Jul" },
  { key: "2026-06", label: "June 2026", short: "Jun" },
];

export function ChangelogFeedDemo() {
  return (
    <div className="h-full w-full overflow-auto bg-background p-6">
      <ChangelogFeed
        title="Product changelog"
        subtitle="New features, improvements and fixes, shipped every week."
        endNote="That is everything since June. Older releases live in the archive."
        entries={exampleEntries}
        months={exampleMonths}
      />
    </div>
  );
}
