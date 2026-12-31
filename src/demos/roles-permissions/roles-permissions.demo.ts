import type { DemoEntry } from "../registry";
import { RolesPermissionsDemo } from "./RolesPermissionsDemo";

export const demo: DemoEntry = {
  id: "roles-permissions",
  title: "Roles and Permissions",
  kind: "block",
  tier: "pro",
  Component: RolesPermissionsDemo,
};
