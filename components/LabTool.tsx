"use client";

import { BlastRadius, CompoundingCalc, LeadCheck, TokenCost, UrlAnatomy } from "@/components/mdx/Calculators";

// The interactive part of each lab page, by slug (the same tools the lessons use).
const TOOLS = { "agent-reliability": CompoundingCalc, "token-cost": TokenCost, "lead-check": LeadCheck, "url-anatomy": UrlAnatomy, "blast-radius": BlastRadius } as const;

export default function LabTool({ slug }: { slug: string }) {
  const Tool = TOOLS[slug as keyof typeof TOOLS];
  return Tool ? <Tool /> : null;
}
