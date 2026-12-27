import { useState } from "react";
import { SearchField } from "../../components/arsh/components/search-field";

export function SearchFieldDemo() {
  const [query, setQuery] = useState("");

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-md">
        <SearchField label="Search components" value={query} onValueChange={setQuery} placeholder="Search by name or category…" />
      </div>
    </div>
  );
}
