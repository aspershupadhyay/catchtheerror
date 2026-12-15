import type { ComponentType } from "react";
import Benchmarks, { meta as benchmarks } from "@/content/lessons/read-a-benchmark.mdx";
import Compounding, { meta as compounding } from "@/content/lessons/compounding-errors.mdx";
import Injection, { meta as injection } from "@/content/lessons/prompt-injection.mdx";
import Tokens, { meta as tokens } from "@/content/lessons/tokens.mdx";

export type LessonMeta = {
  slug: string;
  title: string;
  /** under ~155 characters: the meta description and the card text */
  description: string;
  /** the one mistake the lesson is built around */
  mistake: string;
  minutes: number;
  level: "Starter" | "Intermediate";
  published: string;
  updated?: string;
  /** what you can do after reading */
  outcomes: string[];
  /** slugs of videos that go with it */
  related?: string[];
};

export type Lesson = LessonMeta & { Content: ComponentType };

// The order here is the order of the course.
export const LESSONS: readonly Lesson[] = [
  { ...tokens, Content: Tokens },
  { ...benchmarks, Content: Benchmarks },
  { ...compounding, Content: Compounding },
  { ...injection, Content: Injection },
];

export const lessonBySlug = (slug: string) => LESSONS.find((l) => l.slug === slug);
