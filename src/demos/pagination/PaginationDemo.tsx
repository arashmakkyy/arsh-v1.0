import { useState } from "react";
import { Pagination } from "../../components/arsh/components/pagination";

export function PaginationDemo() {
  const [page, setPage] = useState(2);

  return (
    <div className="flex min-h-full w-full items-center justify-center overflow-auto bg-background p-6 font-sans text-foreground">
      <div className="w-full max-w-3xl">
        <div className="flex justify-center rounded-surface border border-border bg-surface p-5 shadow-resting">
          <Pagination page={page} pageCount={8} onPageChange={setPage} />
        </div>
      </div>
    </div>
  );
}
