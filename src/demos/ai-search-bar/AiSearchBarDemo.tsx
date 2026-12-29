import { AiSearchBar } from "../../components/arsh/blocks/ai-search-bar";

export function AiSearchBarDemo() {
  return (
    <div
      data-accent="blue"
      className="flex min-h-full w-full items-center justify-center bg-background p-4 sm:p-8"
    >
      <div className="w-full max-w-[600px]">
        <AiSearchBar recent={["webhook retries", "Figma"]} />
      </div>
    </div>
  );
}
