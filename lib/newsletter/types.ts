import type { UserSettings } from "@prisma/client";
import { z } from "zod";

export interface ArticleForPrompt {
  title: string;
  feed: { title: string | null };
  pubDate: Date;
  summary?: string | null;
  content?: string | null;
  link: string;
}

export interface NewsletterPromptParams {
  startDate: Date;
  endDate: Date;
  articleSummaries: string;
  articleCount: number;
  userInput?: string;
  settings?: UserSettings | null;
}

export const NewsletterSchema = z.object({
  suggestedTitles: z.array(z.string()).length(5),
  suggestedSubjectLines: z.array(z.string()).length(5),
  body: z.string(),
  topAnnouncements: z.array(z.string()).length(5),
  additionalInfo: z.string().nullable(),
});

export type GeneratedNewsletter = z.infer<typeof NewsletterSchema>;
