import { useState } from "react";
import { MultiStepForm } from "../../components/arsh/blocks/multi-step-form";
import { OwnerCombobox } from "./owner-combobox";

export function MultiStepFormDemo() {
  const [projectName, setProjectName] = useState("Arsh launch");
  return (
    <div className="h-full w-full overflow-auto bg-background">
      <div className="mx-auto w-full max-w-[572px] px-4 py-6">
        <MultiStepForm
          completeLabel="Finish setup"
          steps={[
            {
              id: "project",
              title: "Project details",
              description: "A little context helps.",
              content: (
                <div>
                  <label htmlFor="msf-project" className="block text-[13px] leading-[18.85px] font-medium">
                    <bdi>Project name</bdi>
                  </label>
                  <input
                    id="msf-project"
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    autoComplete="off"
                    className="mt-1.5 h-[38px] w-full rounded-[14px] border border-border-strong/60 bg-surface px-3 text-[13px] leading-[18.85px] tracking-[-0.065px] outline-none transition-colors duration-150 focus:border-[color:var(--accent)] @max-[419px]:text-base @max-[419px]:leading-[23.2px]"
                  />
                </div>
              ),
            },
            {
              id: "owner",
              title: "Assign owner",
              content: <OwnerCombobox />,
            },
          ]}
        />
      </div>
    </div>
  );
}
