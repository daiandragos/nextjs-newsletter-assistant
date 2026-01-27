import type { ArticleForPrompt, NewsletterPromptParams } from "./types";

export function buildArticleSummaries(articles: ArticleForPrompt[]): string {
  return articles
    .map((article, index) => {
      const summary =
        article.summary ||
        article.content?.substring(0, 200) ||
        "No summary available";

      return `
      ${index + 1}. "${article.title}"
        Source: ${article.feed.title}
        Published: ${article.pubDate.toLocaleDateString()}
        Summary: ${summary}
        Link: ${article.link}
      `;
    })
    .join("\n");
}

function buildSettingsContext(
  settings?: NewsletterPromptParams["settings"]
): string {
  if (!settings) {
    return "";
  }

  const settingLines: string[] = [];

  const addSetting = (label: string, value: string | undefined | null) => {
    if (value) {
      settingLines.push(`${label}: ${value}`);
    }
  };

  // basics
  addSetting("Newsletter Name", settings.newsletterName);
  addSetting("Newsletter Description", settings.description);
  addSetting("Target Audience", settings.targetAudience);
  addSetting("Tone", settings.defaultTone);

  // branding
  addSetting("Brand voice", settings.brandVoice);
  addSetting("Company", settings.companyName);
  addSetting("Industry", settings.industry);

  // contact info
  addSetting("Sender Name", settings.senderName);
  addSetting("Sender Email", settings.senderEmail);

  // tags
  if (settings.defaultTags && settings.defaultTags.length > 0) {
    settingLines.push(`Tags: ${settings.defaultTags.join(", ")}`);
  }

  // required content
  if (settings.discalimerText) {
    settingLines.push(
      `Required disclaimer text to include at the end: "${settings.discalimerText}"`
    );
  }
  if (settings.customerFooter) {
    settingLines.push(
      `Required footer content to include at the very end: "${settings.customerFooter}"`
    );
  }

  //   return empty string if no settings collected
  if (settingLines.length === 0) {
    return "";
  }

  return `NEWSLETTER SETTINGS:\n${settingLines.join("\n")}\n\n`;
}

function buildUserInstructionsSection(userInput?: string): string {
  const trimmedInput = userInput?.trim();
  if (!trimmedInput) {
    return "";
  }

  return `🔴 CRITICAL USER INSTRUCTIONS (MUST FOLLOW): \n ${trimmedInput}\n\n`;
}

function buildBodyRequirements(params: NewsletterPromptParams): string[] {
  const requirements = [
    "Strong opening hook",
    "Use headings(##, ###) for structure",
    "Highlight important stories with context",
    "Group related stories thematically",
    "Use **bold** and *italics* for emphasis",
    "Inclued blockquotes (>) for key quotes",
    "Maintain professional, engaging tone",
    "Conclude with forward-looking statement",
  ];

  //   integrate disclaimer
  if (params.settings?.discalimerText) {
    requirements.push(
      `Near the end, naturally incorporate the required disclaimer text without using labels like "Disclaimer:" or "Note:" - just integrate the text seamlessly`
    );
  }

  //   add footer if present
  if (params.settings?.customerFooter) {
    requirements.push(
      `At the very end, include the required footer content without labels like "Footer:" or "Custom Footer:" - just add the content naturally with proper formatting(e.g. add a horizontal rule "---" before the content)`
    );
  }

  return requirements;
}

function buildImportantNotes(params: NewsletterPromptParams): string[] {
  const hasUserInput = params.userInput?.trim();
  const hasDisclaimer = params.settings?.discalimerText;
  const hasFooter = params.settings?.customerFooter;

  const notes = [
    "Use all the newsletter settings provided above to inform the style, tone and content",
  ];

  if (hasUserInput) {
    notes.push(
      `🔴 CRITICAL: The user instructions above are mandatory and must be incorporated into the newsletter`
    );
  }

  if (hasDisclaimer) {
    notes.push(
      `Include the required disclaimer text near the end without adding labels like "Disclaimer:" - weave it in naturally`
    );
  }

  if (hasFooter) {
    notes.push(
      `Include the required footer content at the very end without labels like "Footer:" - format it naturally (use "---" separator if appropriate)`
    );
  }

  notes.push(
    `Ensure the newsletter aligns with the target audience and brand voice specified`,
    "Follow the tone and style guidelines provided in the settings"
  );

  if (hasUserInput) {
    notes.push(
      `The user's specific instructions take precedence and should be clearly reflected in the content`
    );
  }

  return notes;
}

export function buildNewsletterPrompt(params: NewsletterPromptParams): string {
  const settingsContext = buildSettingsContext(params.settings);
  const userInstructions = buildUserInstructionsSection(params.userInput);
  const bodyRequirements = buildBodyRequirements(params);
  const importantNotes = buildImportantNotes(params);

  const promptSections = [
    "You are an expert newsletter writer. Create a professional, engaging newsletter from these RSS articles",
    "",
    `DATE RANGE: ${params.startDate.toLocaleDateString()} to ${params.endDate.toLocaleDateString()}`,
    "",
    settingsContext,
    userInstructions,
    `ARTICLES(${params.articleCount} total)`,
    params.articleSummaries,
    "",
    "Create a newsletter with:",
    "",
    "1. **5 Newsletter Titles**: Creative titles capturing the content period",
    "2. **5 Email Subject Lines: Compelling Subject lines to drive opens",
    "3. **Newsletter Body** (1200-2000 words, Markdown format):",
    ...bodyRequirements.map((req) => `   - ${req}`),
    "4. **5 Top Announcements**: Brief, punchy format",
    "5. **Additional Information**: Supplementary notes, trends, recommendations(Markdown)",
    "",
    "IMPORTANT:",
    ...importantNotes.map((note) => `- ${note}`),
    "",
    "Return as structured JSON",
  ];

  return promptSections.join("\n");
}
