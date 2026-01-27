"use client";
import { useAuth } from "@clerk/nextjs";
import { Check, Copy, Download, Save } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { toast } from "sonner";
import type { GeneratedNewsletter } from "@/actions/generate-newsletter";
import { Badge } from "../ui/badge";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { Label } from "../ui/label";
import { NewsletterSection } from "./newsletter-section";
import { useEffect, useState } from "react";

interface NewsletterDisplayProps {
  newsletter: Partial<GeneratedNewsletter>;
  onSave: () => Promise<void>;
  isGenerating?: boolean;
  hideSaveButton?: boolean;
}

export function NewsletterDisplay({
  newsletter,
  onSave,
  isGenerating = false,
  hideSaveButton = false,
}: NewsletterDisplayProps) {
  const { has } = useAuth();
  const [isPro, setIsPro] = useState(false);

  useEffect(() => {
    const checkPlan = async () => {
      if (has) {
        const proStatus = await has({ plan: "pro" });
        setIsPro(proStatus);
      }
    };
    checkPlan();
  }, [has]);

  const [copiedSection, setCopiedSection] = useState<string | null>(null);
  const copyToClipboard = async (text: string, section: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedSection(section);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopiedSection(null), 2000);
    } catch {
      toast.error("Failed to copy to clipboard");
    }
  };

  const downloadNewsletter = () => {
    const formatSection = (title: string, items: string[]) =>
      `${title}:\n${items.map((item, i) => `${i + 1}. ${item}`).join("\n")}`;
    const sections = [
      "NEWSLETTER",
      "",
      formatSection("TITLE OPTIONS", newsletter.suggestedTitles ?? []),
      "",
      formatSection(
        "SUBJECT LINE OPTIONS",
        newsletter.suggestedSubjectLines ?? []
      ),
      "",
      "NEWSLETTER BODY:",
      newsletter.body ?? "",
      "",
      formatSection("TOP 5 ANNOUNCEMENTS", newsletter.topAnnouncements ?? []),
    ];

    if (newsletter.additionalInfo) {
      sections.push("", "ADDTIONAL INFORMATION", newsletter.additionalInfo);
    }

    const content = sections.join("\n").trim();
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");

    link.href = url;
    link.download = `newsletter-${new Date().toISOString().split("T")[0]}.txt`;
    link.click();

    URL.revokeObjectURL(url);
    toast.success("Newsletter downloaded!");
  };

  return (
    <Card className="transition-all hover:shadow-lg">
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="text-2xl">Generated Newsletter</CardTitle>
            <CardDescription className="text-base">
              Copy sections one by one or download the full newsletter
            </CardDescription>
          </div>
          <div className="flex gap-2">
            {isPro && !hideSaveButton && (
              <Button
                variant="outline"
                size="sm"
                onClick={onSave}
                disabled={isGenerating}
                className="hover:bg-blue-50 dark:hover:bg-blue-950 transition-all"
              >
                <Save className="h-4 w-4 mr-2" />
                Save
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={downloadNewsletter}
              disabled={isGenerating}
              className="hover:bg-purple-50 dark:hover:bg-purple-950 transition-all"
            >
              <Download className="h-4 w-4 mr-2" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-[300px_1fr_300px] gap-6">
          <div className="xl:row-start-1">
            <NewsletterSection
              title="Newsletter Title Options"
              items={newsletter.suggestedTitles ?? []}
              onCopy={(text) => copyToClipboard(text, "titles")}
              isCopied={copiedSection === "titles"}
              isGenerating={isGenerating}
              compact
            />
          </div>

          <div className="xl:col-start-1 xl:row-start-2">
            <NewsletterSection
              title="Email Subject Line Options "
              items={newsletter.suggestedSubjectLines ?? []}
              onCopy={(text) => copyToClipboard(text, "subjects")}
              isCopied={copiedSection === "subjects"}
              isGenerating={isGenerating}
              compact
            />
          </div>
          {/* Newsletter Body */}
          <div className="space-y-3 md:col-span-2 xl:col-span-1 xl:col-start-2 xl:row-start-1 xl:row-span-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Label className="text-lg font-bold">Newsletter Body</Label>
                {newsletter.body && (
                  <Badge
                    variant="outline"
                    className="text-xs border-purple-600 text-purple-600"
                  >
                    {newsletter.body.split(/\s+/).filter(Boolean).length} words
                  </Badge>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() =>
                  newsletter.body && copyToClipboard(newsletter.body, "body")
                }
                disabled={!newsletter.body}
                className="hover:bg-accent transition-all"
              >
                {copiedSection === "body" ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="border rounded-lg p-6 prose prose-sm maw-w-none dark:prose-invert min-h-[400px]">
              {newsletter.body ? (
                <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                  <ReactMarkdown>{newsletter.body}</ReactMarkdown>
                </div>
              ) : (
                <div className="space-y-3">
                  <span className="text-muted-foreground italic">
                    {isGenerating
                      ? "Generating newsletter body..."
                      : "No newsletter body available"}
                  </span>
                  {isGenerating && (
                    <div className="space-y-3">
                      <div className="h-4 bg-muted animate-pulse rounded" />
                      <div className="h-4 bg-muted animate-pulse rounded w-5/6" />
                      <div className="h-4 bg-muted animate-pulse rounded w-4/5" />
                      <div className="h-4 bg-muted animate-pulse rounded w-full" />
                      <div className="h-4 bg-muted animate-pulse rounded w-3/4" />
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          <div className="md:col-span-2 xl:col-span-1 xl:col-start-3 xl:row-start-1">
            <NewsletterSection
              title="Top 5 Announcements"
              items={newsletter.topAnnouncements ?? []}
              onCopy={(text) => copyToClipboard(text, "announcements")}
              isCopied={copiedSection === "announcements"}
              isGenerating={isGenerating}
              compact
            />
          </div>
        </div>

        {/* Additional Info */}
        {newsletter.additionalInfo && (
          <div className="space-y-3 mt-6">
            <div className="flex items-center justify-between">
              <Label className="text-lg font-bold">
                Additional Information
              </Label>
              <Button
                variant={"ghost"}
                size="sm"
                onClick={() =>
                  newsletter.additionalInfo &&
                  copyToClipboard(newsletter.additionalInfo, "additional")
                }
                className="hover:bg-accent transition-all"
              >
                {copiedSection === "additional" ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
            <div className="border rounded-lg p-6 prose prose-sm max-w-none dark:prose-invert">
              <div className="animate-in fade-in slide-in-from-left-2 duration-300">
                <ReactMarkdown>{newsletter.additionalInfo}</ReactMarkdown>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
