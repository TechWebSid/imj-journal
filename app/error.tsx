"use client";

import { useEffect } from "react";
import { ErrorState } from "@/src/components/ui/States";

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="editorial-container py-16">
      <ErrorState
        title="Unable to load this page"
        description="An unexpected error occurred while rendering this page. You can try reloading the section or return to the journal home."
        onRetry={reset}
      />
    </div>
  );
}
