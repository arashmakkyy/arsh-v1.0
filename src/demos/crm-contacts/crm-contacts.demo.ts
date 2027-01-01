import type { DemoEntry } from "../registry";
import { CrmContactsDemo } from "./CrmContactsDemo";

export const demo: DemoEntry = {
  id: "crm-contacts",
  title: "CRM Contacts",
  kind: "screen",
  tier: "pro",
  Component: CrmContactsDemo,
};
