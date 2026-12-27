import { useState } from "react";
import { AiTranslate } from "../../components/arsh/components/ai-translate";

export function AiTranslateDemo() {
  const [fail, setFail] = useState(false);
  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center gap-4 p-6">
      <AiTranslate
        translate={
          fail
            ? async () => {
                await new Promise(r => setTimeout(r, 500));
                throw new Error("The translation service is unavailable.");
              }
            : undefined
        }
      />
      <button
        type="button"
        role="switch"
        aria-checked={fail}
        onClick={() => setFail(f => !f)}
        className="inline-flex h-[38px] items-center gap-3 text-[13px] text-foreground"
      >
        <span className={`flex h-6 w-[42px] items-center rounded-full p-[3px] transition-colors ${fail ? "bg-accent" : "bg-control-track"}`}>
          <span className={`size-[18px] rounded-full bg-white shadow transition-transform ${fail ? "translate-x-[18px] rtl:-translate-x-[18px]" : ""}`} />
        </span>
        Simulate failure
      </button>
    </div>
  );
}
