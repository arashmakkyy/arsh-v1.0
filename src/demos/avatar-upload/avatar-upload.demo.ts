import type { DemoEntry } from "../registry";
import { AvatarUploadDemo } from "./AvatarUploadDemo";

export const demo: DemoEntry = {
  id: "avatar-upload",
  title: "Avatar Upload",
  kind: "component",
  tier: "pro",
  Component: AvatarUploadDemo,
};
