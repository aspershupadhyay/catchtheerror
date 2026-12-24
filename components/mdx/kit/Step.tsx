"use client";

import type { ReactNode } from "react";

/** One step of <Steps> (Interactive.tsx), which draws it. On its own so that the two can load apart. */
export function Step({ children }: { title: string; children: ReactNode }) {
  return <>{children}</>;
}
