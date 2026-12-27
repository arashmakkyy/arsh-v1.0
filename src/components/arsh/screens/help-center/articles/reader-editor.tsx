import { Plus, Trash2 } from "lucide-react";
import type { HelpModel } from "../state";
import type { HelpArticle } from "../types";
import { focusRing } from "../classes";
import { Button } from "../ui/button";

const field =
  "w-full rounded-[10px] border border-border bg-surface px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted focus:ring-2 focus:ring-accent/40";

export function ReaderEditor({ model, article }: { model: HelpModel; article: HelpArticle }) {
  const { labels } = model;
  const patch = (next: Partial<HelpArticle>) => model.updateArticle({ ...article, ...next }, false);
  const patchSection = (index: number, next: Partial<HelpArticle["sections"][number]>) =>
    patch({ sections: article.sections.map((s, i) => (i === index ? { ...s, ...next } : s)) });

  return (
    <div className="space-y-4">
      <div>
        <label htmlFor="help-edit-title" className="mb-1 block text-xs font-medium text-muted">
          {labels.titleLabel}
        </label>
        <input
          id="help-edit-title"
          value={article.title}
          onChange={(e) => patch({ title: e.target.value })}
          onKeyDown={(e) => {
            if (e.key === "Escape") e.currentTarget.blur();
          }}
          className={`${field} text-[20px] font-semibold`}
        />
      </div>
      <div>
        <label htmlFor="help-edit-summary" className="mb-1 block text-xs font-medium text-muted">
          {labels.summaryLabel}
        </label>
        <textarea
          id="help-edit-summary"
          value={article.summary}
          rows={2}
          onChange={(e) => patch({ summary: e.target.value })}
          className={field}
        />
      </div>
      {article.sections.map((section, index) => (
        <fieldset key={index} className="space-y-2 rounded-[12px] border border-border-subtle p-3">
          <div className="flex items-center gap-2">
            <input
              aria-label={labels.sectionHeading}
              value={section.heading}
              onChange={(e) => patchSection(index, { heading: e.target.value })}
              className={`${field} font-semibold`}
            />
            <button
              type="button"
              aria-label={labels.removeSection}
              onClick={() => patch({ sections: article.sections.filter((_, i) => i !== index) })}
              className={`shrink-0 rounded-[8px] p-2 text-muted hover:bg-surface hover:text-danger ${focusRing}`}
            >
              <Trash2 className="size-4" aria-hidden />
            </button>
          </div>
          <textarea
            aria-label={labels.sectionBody}
            value={section.body}
            rows={4}
            placeholder={labels.sectionBody}
            onChange={(e) => patchSection(index, { body: e.target.value })}
            className={field}
          />
        </fieldset>
      ))}
      <Button
        onClick={() => patch({ sections: [...article.sections, { heading: labels.sectionHeading, body: "" }] })}
      >
        <Plus className="size-4" aria-hidden />
        {labels.addSection}
      </Button>
    </div>
  );
}
