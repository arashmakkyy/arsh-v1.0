export interface Labels {
  overview: string; growth: string; sources: string; locations: string; goals: string;
  product: string; pages: string; devices: string; savedViews: string;
  onlineNow: string; filter: string; export: string; exported: string;
  compare: string; previousPeriod: string; clearAll: string;
  viewAll: string; averages: string; addFilter: string; search: string;
  collapseSidebar: string; openNavigation: string; saveCurrentView: string;
  upOnPrevious: string; downOnPrevious: string; ofVisitors: string;
}
export const DEFAULT_LABELS: Labels = {
  overview: "Overview", growth: "Growth", sources: "Sources", locations: "Locations",
  goals: "Goals", product: "Product", pages: "Pages", devices: "Devices",
  savedViews: "Saved views", onlineNow: "Online now", filter: "Filter",
  export: "Export", exported: "Exported", compare: "Compare",
  previousPeriod: "Previous period", clearAll: "Clear all",
  viewAll: "View all", averages: "Averages for this range",
  addFilter: "Add filter", search: "Search",
  collapseSidebar: "Collapse sidebar", openNavigation: "Open navigation",
  saveCurrentView: "Save current view",
  upOnPrevious: "up on the previous period", downOnPrevious: "down on the previous period",
  ofVisitors: "of visitors",
};
