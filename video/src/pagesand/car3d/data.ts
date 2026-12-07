import words from "../data/pagesand-car-3d-test.words.json";
import meta from "../data/pagesand-car-3d-test.json";
export type Word = { word: string; display: string; start: number; end: number; segment: string; keyword: boolean };
export const WORDS = words as Word[];
const META = meta as unknown as { segments: { id: string; start: number; end: number }[]; total: number };
const F = 30;
export const wf = (seg: string, prefix: string, nth = 0) => {
  const m = WORDS.filter((w) => w.segment === seg && w.word.toLowerCase().replace(/[^a-z0-9']/g, "").startsWith(prefix.toLowerCase()));
  if (!m[nth]) throw new Error(`word ${seg}/${prefix}`);
  return Math.round(m[nth].start * F);
};
export const sf = (seg: string) => Math.round(META.segments.find((s) => s.id === seg)!.start * F);
export const seE = (seg: string) => META.segments.find((s) => s.id === seg)!.end;
export const TOTAL = META.total;
