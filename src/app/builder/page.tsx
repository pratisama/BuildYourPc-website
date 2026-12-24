import React, { Suspense } from "react";
import { BuilderWorkspace } from "@/components/builder/BuilderWorkspace";

export const dynamic = "force-dynamic";

export default function BuilderPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-[1440px] px-4 py-12 text-sm text-text-secondary">
          Loading PC Builder...
        </div>
      }
    >
      <BuilderWorkspace />
    </Suspense>
  );
}
