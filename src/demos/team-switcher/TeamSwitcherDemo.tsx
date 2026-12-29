"use client";

import { TeamSwitcher } from "../../components/arsh/components/team-switcher";

export function TeamSwitcherDemo() {
  return (
    <div
      data-accent="blue"
      className="mx-auto flex w-[360px] max-w-[calc(100%-48px)] justify-center pt-[204px] pb-16 font-sans max-[480px]:pt-[176px]"
    >
      <TeamSwitcher defaultOpen />
    </div>
  );
}
