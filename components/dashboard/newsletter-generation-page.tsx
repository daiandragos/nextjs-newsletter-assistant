"use client";

import { experimental_useObject as useObject } from "@ai-sdk/react";
import { ArrowLeft, Sparkles } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { z } from "zod";
import { saveGeneratedNewsletter } from "@/actions/generate-newsletter";
import { Button } from "../ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";
import { NewsletterDisplay } from "./newsletter-display";
import { NewsletterLoadingCard } from "./newsletter-loading-card";
import { useEffect, useRef, useState } from "react";
import { GeneratedNewsletter, NewsletterSchema } from "@/lib/newsletter/types";

type NewsletterObject = z.infer<typeof NewsletterSchema>;

export function NewsletterGenerationPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasStartedRef = useRef(false);
  const [articlesCount, setArticlesCount] = useState(0);

  //   get params from URL query string
  const feedIds = searchParams.get("feedIds");
  const startDate = searchParams.get("startDate");
  const endDate = searchParams.get("endDate");
  const userInput = searchParams.get("userInput");

  let params: {
    feedIds: string[];
    startDate: string;
    endDate: string;
    userInput?: string;
  } | null = null;

  if (feedIds && startDate && endDate) {
    try {
      params = {
        feedIds: JSON.parse(feedIds),
        startDate,
        endDate,
        userInput: userInput || undefined,
      };
    } catch {
      params = null;
    }
  }

  const { object, submit, isLoading } = useObject({
    api: "/api/newsletter/generate-stream",
    schema: NewsletterSchema,
  });

  const newsletter = object as Partial<NewsletterObject> | undefined;
  useEffect(() => {
    if (!params || hasStartedRef.current) {
      return;
    }

    hasStartedRef.current = true;

    const startGeneration = async () => {
      try {
        const response = await fetch("api/newsletter/prepare", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(params),
        });
        if (response.ok) {
          const data = await response.json();

          if (data.feedsToRefresh > 0) {
            toast.info(
              `Refreshing ${data.feedsToRefresh} feed${
                data.feedsToRefresh > 1 ? "s" : ""
              }...`
            );
          }

          if (data.articlesFound > 0) {
            toast.info(
              `Analyzing ${data.articlesFound} article${
                data.articlesFound > 1 ? "s" : ""
              } from your feeds ...`
            );
            setArticlesCount(data.articlesFound);
          }
        }
        // start AI generation
        submit(params);
      } catch (error) {
        console.error("Failed to prepare newsletter: ", error);
        submit(params);
      }
    };
    startGeneration();
  }, [params, submit]);

  //   show success message when generation is completed
  useEffect(() => {
    if (!isLoading && newsletter?.body && articlesCount > 0) {
      toast.success(`Newsletter generated from ${articlesCount} articles`);
    }
  }, [isLoading, newsletter?.body, articlesCount]);

  //   warn users before leaving during generation process ...
  useEffect(() => {
    if (!isLoading) {
      return;
    }

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
      return "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isLoading]);

  //   save generated newsletter to db
  const handleSave = async () => {
    if (!newsletter || !params) {
      return;
    }
    try {
      await saveGeneratedNewsletter({
        newsletter: newsletter as GeneratedNewsletter,
        feedIds: params.feedIds,
        startDate: new Date(params.startDate),
        endDate: new Date(params.endDate),
        userInput: params.userInput,
      });
      toast.success("Newsletter saved to history!");
    } catch (error) {
      console.error("Failed to save newsletter: ", error);
      toast.error("Failed to save newsletter!");
    }
  };

  const handleBackToDashboard = () => {
    router.push("/dashboard");
  };

  //   if there are no params, display an error
  if (!params) {
    return (
      <div className="min-h-screen bg-linear-to-b from-white to-gray-50 dark:from-black dark:to-gray-950">
        <div className="container mx-auto py-12 px-6 lg:px-8">
          <Card className="transition-all hover:shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">
                Invalid Generation Request
              </CardTitle>
              <CardDescription className="text-base">
                Missing required parameters for newsletter generation.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Button
                onClick={handleBackToDashboard}
                className="bg-linear-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white"
              >
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-linear-to-b from-white to-gray-50 dark:from-black dark:to-gray-950">
      <div className="container mx-auto py-12 px-6 lg:px-8 space-y-8">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button
              variant="ghost"
              size="sm"
              onClick={handleBackToDashboard}
              disabled={isLoading}
              className="hover:bg-accent"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
            <div className="h-4 w-px bg-border" />
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white">
                Newsletter Generation
              </h1>
            </div>
          </div>
          {isLoading && (
            <div className="flex items-center gap-2 text-base">
              <div className="inline-flex size-8 items-center justify-center rounded-md bg-linear-to-br from-blue-600 to-purple-600 text-white animate-pulse">
                <Sparkles className="h-4 w-4" />
              </div>
              <span className="font-medium">Generating newsletter...</span>
            </div>
          )}
        </div>

        {isLoading && !newsletter?.body && (
          <div className="transition-opacity duration-300 ease-in-out">
            <NewsletterLoadingCard />
          </div>
        )}

        {newsletter?.body && (
          <div className="transition-opacity duration-500 ease-in-out animate-in fade-in">
            <NewsletterDisplay
              newsletter={newsletter}
              onSave={handleSave}
              isGenerating={isLoading}
            />
          </div>
        )}

        {!isLoading && !newsletter?.body && (
          <Card className="transition-all hover:shadow-lg">
            <CardHeader>
              <CardTitle className="text-2xl">Preparing to Generate</CardTitle>
              <CardDescription className="text-base">
                Setting up newsletter generation ...
              </CardDescription>
            </CardHeader>
          </Card>
        )}
      </div>
    </div>
  );
}
