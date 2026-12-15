import data from "@/content/videos.json";

// One video, as scripts/fetch-videos.mjs parsed it from the channel feed.
export type Video = {
  id: string;
  slug: string;
  title: string;
  claim: string;
  published: string;
  updated: string;
  short: boolean;
  description: string;
  views: number;
  hook: string;
  context: string[];
  catch: string;
  after: string[];
  question: string;
  sources: string[];
  credits: string[];
  tags: string[];
};

export const VIDEOS: readonly Video[] = data as Video[];

export const videoBySlug = (slug: string) => VIDEOS.find((v) => v.slug === slug);
export const latest = (n: number) => VIDEOS.slice(0, n);
export const thumb = (v: Pick<Video, "id">) => `/v/${v.id}.webp`;
export const watchUrl = (v: Pick<Video, "id" | "short">) =>
  v.short ? `https://www.youtube.com/shorts/${v.id}` : `https://www.youtube.com/watch?v=${v.id}`;

// Neighbours in publish order, for "previous / next catch".
export function around(slug: string) {
  const i = VIDEOS.findIndex((v) => v.slug === slug);
  return { newer: i > 0 ? VIDEOS[i - 1] : undefined, older: i >= 0 && i < VIDEOS.length - 1 ? VIDEOS[i + 1] : undefined };
}
