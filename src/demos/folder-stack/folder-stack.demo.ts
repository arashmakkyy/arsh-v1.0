import type { DemoEntry } from "../registry";
import { FolderStackDemo } from "./FolderStackDemo";

export const demo: DemoEntry = {
  id: "folder-stack",
  title: "Folder stack",
  kind: "component",
  tier: "pro",
  Component: FolderStackDemo,
};
