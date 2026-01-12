"use client";

import { useAuth } from "@clerk/nextjs";
import { Plus, RefreshCw } from "lucide-react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { validateAndAddFeed } from "@/actions/rss-fetch";
import { upsertUserFromClerk } from "@/actions/user";
import { Button } from "../ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "../ui/dialog";
import { Input } from "../ui/input";
import { Label } from "../ui/label";
import { useState } from "react";

interface AddFeedDialogProps {
  currentFeedCount: number;
  feedLimit: number;
  isPro: boolean;
  trigger?: React.ReactNode;
}

function AddFeedDialog({
  currentFeedCount,
  feedLimit,
  isPro,
  trigger,
}: AddFeedDialogProps) {
  const { userId } = useAuth();
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [newFeedUrl, setNewFeedUrl] = useState("");
  const [isAdding, setIsAdding] = useState(false);

  const handleAddFeed = async () => {
    if (!newFeedUrl.trim()) {
      toast.error("Please enter a valid URL");
      return;
    }
    try {
      setIsAdding(true);

      // error when feed limit is passed
      if (currentFeedCount >= feedLimit) {
        toast.error(
          isPro
            ? "Feed limit reached"
            : "Starter plan limited to 3 feeds. Upgrade to Pro for unlimited feeds."
        );
        return;
      }
      if (!userId) {
        throw new Error("Not Authenticated!");
      }
      const user = await upsertUserFromClerk(userId);
      const result = await validateAndAddFeed(user.id, newFeedUrl.trim());

      if (result.error) {
        toast.warning(`Feed added, but Error encountered: ${result.error}`);
      } else {
        toast.success(
          `Feed added successfully! ${result.articlesCreated} articles imported.`
        );
      }
      setNewFeedUrl("");
      setIsOpen(false);
      router.refresh();
    } catch (error) {
      console.error("Failed to add feed: ", error);
      toast.error(
        error instanceof Error ? error.message : "Failed to add RSS feed"
      );
    } finally {
      setIsAdding(false);
    }
  };
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button size="sm">
            <Plus className="h-4 w-4 mr-2" />
          </Button>
        )}
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add RSS Feed</DialogTitle>
          <DialogDescription>
            Enter the URL of the RSS feed that you want to add. It will be
            automatically fetched and validated.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="feed-url">RSS Feed URL</Label>
            <Input
              id="feed-url"
              type="text"
              placeholder="example.com/feed.xml or https://example.com/feed.xml"
              value={newFeedUrl}
              onChange={(e) => setNewFeedUrl(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  handleAddFeed();
                }
              }}
            />
          </div>
        </div>
        <DialogFooter>
          <Button
            variant="outline"
            onClick={() => setIsOpen(false)}
            disabled={isAdding}
          >
            cancel
          </Button>
          <Button onClick={handleAddFeed} disabled={isAdding}>
            {isAdding ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Adding...
              </>
            ) : (
              "Add Feed"
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default AddFeedDialog;
