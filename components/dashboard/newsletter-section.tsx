import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";
import { Label } from "../ui/label";
import { Badge } from "../ui/badge";

interface NewsletterSectionProps {
  title: string;
  items: string[];
  onCopy: (text: string) => void;
  isCopied: boolean;
  isGenerating?: boolean;
  compact?: boolean;
}

export function NewsletterSection({
  title,
  items,
  onCopy,
  isCopied,
  isGenerating = false,
  compact = false,
}: NewsletterSectionProps) {
  const safeItems = items ?? [];

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <Label
          className={compact ? "text-base font-bold" : "text-lg font-bold"}
        >
          {title}
        </Label>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => onCopy(safeItems.join("\n"))}
          disabled={safeItems.length === 0}
          className="hover:bg-accent transition-all"
        >
          {isCopied ? (
            <Check className="w-4 h-4 text-green-600" />
          ) : (
            <Copy className="w-4 h-4" />
          )}
        </Button>
      </div>
      <div
        className={`border rounded-lg ${
          compact ? "p-3 max-h-[500px] overflow-y-auto" : "p-4"
        } space-y-2 $`}
      >
        {safeItems.length === 0 ? (
          <div className="space-y-2">
            <p className="text-muted-foreground italic text-sm">
              {isGenerating
                ? `Generating ${title.toLowerCase()}...`
                : `No ${title.toLowerCase} available`}
            </p>
            {isGenerating && (
              <div className="space-y-2">
                <div className="h-4 bg-muted animate-pulse rounded" />
                <div className="h-4 bg-muted animate-pulse rounded w-4/5" />
                <div className="h-4 bg-muted animate-pulse rounded w-3/5" />
              </div>
            )}
          </div>
        ) : (
          safeItems.map((item, index) => (
            <div
              key={`${title}-${item.substring(0, 20)}-${index}`}
              className="flex items-start gap-2 animate-in fade-in slide-in-from-left-2 duration-300"
            >
              <Badge
                variant="outline"
                className={`${
                  compact ? "text-xs" : ""
                } border-purple-600 text-purple-600`}
              >
                {index + 1}
              </Badge>
              <p className={`flex-1 ${compact ? "text-sm" : ""}`}>{item}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
