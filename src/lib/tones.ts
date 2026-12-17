// Each area of church life has its own colour, so colour tells people where they are.
// Class strings are written out in full so Tailwind can see them.
export type Tone = "blue" | "hibiscus" | "sun" | "lagoon" | "ink";

export const TONES: Record<
  Tone,
  { solid: string; soft: string; text: string; border: string; on: string; arc: string; chip: string }
> = {
  blue: { solid: "bg-blue", soft: "bg-blue-soft", text: "text-blue", border: "border-blue", on: "text-white", arc: "text-blue/20", chip: "bg-blue-soft text-blue-deep" },
  hibiscus: { solid: "bg-hibiscus", soft: "bg-hibiscus-soft", text: "text-hibiscus", border: "border-hibiscus", on: "text-white", arc: "text-hibiscus/20", chip: "bg-hibiscus-soft text-hibiscus-deep" },
  sun: { solid: "bg-sun", soft: "bg-sun-soft", text: "text-sun-deep", border: "border-sun", on: "text-ink", arc: "text-sun/40", chip: "bg-sun-soft text-sun-deep" },
  lagoon: { solid: "bg-lagoon", soft: "bg-lagoon-soft", text: "text-lagoon-deep", border: "border-lagoon", on: "text-ink", arc: "text-lagoon/25", chip: "bg-lagoon-soft text-lagoon-deep" },
  ink: { solid: "bg-ink", soft: "bg-paper", text: "text-ink", border: "border-ink", on: "text-white", arc: "text-blue/10", chip: "bg-line/60 text-muted" },
};
