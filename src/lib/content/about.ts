import { z } from "zod";
import data from "@/content/about.json";

const text = z.string().trim().min(1);
const paragraph = z.strictObject({ title: text, body: text });
export const aboutSchema = z.strictObject({
  headline: text, introduction: text, story: z.array(text).min(1),
  // The story in three lines, shown beside the portrait. Each ends with a full stop, where the ball rests.
  statements: z.array(text.regex(/\.$/)).length(3),
  // Stays null until the owner supplies a photo of himself. A tall one: it fills the left side of the screen.
  portrait: z.strictObject({ src: z.string().regex(/^\/assets\/about\/[a-zA-Z0-9_-]+\.(webp|avif|jpg)$/), alt: text, width: z.number().int().min(900), height: z.number().int().min(1200) }).nullable(),
  education: z.array(z.strictObject({ short: text, field: text, institution: text, period: text })).min(1),
  // The four milestones of the climb on the Experience page. Its steps and colours are in components/experience.
  timeline: z.array(z.strictObject({ slug: z.enum(["btech", "graduate", "trainer", "me"]), year: z.string().regex(/^20\d\d$/), period: text, title: text, organisation: text, note: text.optional(), short: text })).length(4),
  coursework: z.strictObject({ subject: text, platform: text, status: z.literal("Course completed") }),
  cloudLearning: z.strictObject({ title: z.literal("AWS Certified Developer – Associate"), status: z.literal("Currently pursuing"), body: text }),
  journey: z.array(paragraph.extend({ slug: z.string().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/) })).min(1).superRefine((items, ctx) => {
    if (new Set(items.map((item) => item.slug)).size !== items.length) ctx.addIssue({ code: "custom", message: "Journey slugs must be unique" });
  }),
  contributions: z.array(paragraph).min(1), interests: z.array(paragraph).min(1),
});

export type Milestone = z.infer<typeof aboutSchema>["timeline"][number];
export const about = aboutSchema.parse(data);
