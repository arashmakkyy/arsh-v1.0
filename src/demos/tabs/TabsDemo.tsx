import { Tabs, TabsList, TabsTrigger, TabsContent } from "../../components/arsh/components/tabs";

export function TabsDemo() {
  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Tabs defaultValue="overview">
            <TabsList aria-label="Project sections">
              <TabsTrigger value="overview">Overview</TabsTrigger>
              <TabsTrigger value="activity">Activity</TabsTrigger>
              <TabsTrigger value="settings">Settings</TabsTrigger>
            </TabsList>
            <TabsContent value="overview">
              <p className="text-sm text-secondary">Arsh UI is a source-owned registry of accessible, motion-forward components and blocks.</p>
            </TabsContent>
            <TabsContent value="activity">
              <p className="text-sm text-secondary">Emma published a release, Marcus merged a refactor, and Jasmine updated the design tokens.</p>
            </TabsContent>
            <TabsContent value="settings">
              <p className="text-sm text-secondary">Manage workspace visibility, notifications, and member permissions.</p>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
