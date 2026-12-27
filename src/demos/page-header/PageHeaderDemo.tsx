import { PageHeader } from "../../components/arsh/blocks/page-header";
import {
  pageHeaderActivity,
  pageHeaderDraftIssues,
  pageHeaderDraftUpdates,
  pageHeaderFiles,
  pageHeaderIssues,
  pageHeaderMilestones,
  pageHeaderPeople,
  pageHeaderUpdates,
} from "./sample-data";

export function PageHeaderDemo() {
  return (
    <div className="h-full w-full overflow-hidden bg-background p-4">
      <PageHeader
        title="Checkout redesign"
        description="Rebuilding mobile checkout around saved payment methods and a single review step, then rolling it out in stages from October 14."
        crumbs={["Northline", "Projects", "Checkout redesign"]}
        statusLabel="On track"
        targetLabel="Target Oct 14"
        leadName="Emma Collins"
        url="https://northline.example/projects/checkout-redesign"
        people={pageHeaderPeople}
        issues={pageHeaderIssues}
        updates={pageHeaderUpdates}
        files={pageHeaderFiles}
        milestones={pageHeaderMilestones}
        activity={pageHeaderActivity}
        draftIssues={pageHeaderDraftIssues}
        draftUpdates={pageHeaderDraftUpdates}
        doneAtStart={31}
        authorId="jasmine"
      />
    </div>
  );
}
