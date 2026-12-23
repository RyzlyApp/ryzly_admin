"use client";
import React, { useEffect } from "react";
import { useRouter, usePathname, useSearchParams } from "next/navigation";
import { useAtom, useAtomValue } from "jotai";
import { Spinner } from "@heroui/react";
import SubmissionDetailsHeader from "./SubmissionDetailsHeader";
import SubmissionOverviewTab from "./SubmissionOverviewTab";
import SubmissionFeedbackTab from "./SubmissionFeedbackTab";
import {
  selectedSubmissionAtom,
  workExperienceSubmissionsAtom,
} from "@/helper/atom/workExperienceSubmissions";
import {
  DEFAULT_SUBMISSIONS_EXPERIENCE_ID,
  useWorkExperienceSubmissions,
} from "@/hook/useWorkExperienceSubmissions";

interface WorkExperienceSubmissionDetailsViewProps {
  id?: string;
  initialTab?: "submission" | "feedback";
}

export default function WorkExperienceSubmissionDetailsView({
  id,
  initialTab = "submission",
}: WorkExperienceSubmissionDetailsViewProps) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [selectedSubmission, setSelectedSubmission] = useAtom(selectedSubmissionAtom);
  const allSubmissionsAtom = useAtomValue(workExperienceSubmissionsAtom);

  const {
    submissions: fetchedSubmissions,
    isLoading,
    gradeSubmission,
    isGrading,
  } = useWorkExperienceSubmissions(DEFAULT_SUBMISSIONS_EXPERIENCE_ID);

  // Resolve submission from Jotai state first, then fallback to fetched list
  const submission =
    (selectedSubmission && (!id || selectedSubmission.id === id)
      ? selectedSubmission
      : undefined) ||
    allSubmissionsAtom.find((s) => s.id === id) ||
    fetchedSubmissions.find((s) => s.id === id);

  useEffect(() => {
    if (submission && (!selectedSubmission || selectedSubmission.id !== submission.id)) {
      setSelectedSubmission(submission);
    }
  }, [submission, selectedSubmission, setSelectedSubmission]);

  const tabParam = searchParams.get("tab");
  const activeTab: "submission" | "feedback" =
    tabParam === "feedback"
      ? "feedback"
      : tabParam === "submission"
      ? "submission"
      : initialTab;

  const handleTabChange = (nextTab: "submission" | "feedback") => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("tab", nextTab);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleSaveFeedback = async (feedbackData: {
    generalFeedback: string;
    outcome: "Passed" | "Needs Improvement";
    whatTheyDidWell: string;
    whatToImprove?: string;
    smallSuggestion?: string;
  }) => {
    if (!submission) return;

    const stripHtml = (html?: string) =>
      (html || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

    const parts = [
      stripHtml(feedbackData.generalFeedback),
      stripHtml(feedbackData.whatTheyDidWell)
        ? `What they did well: ${stripHtml(feedbackData.whatTheyDidWell)}`
        : "",
      stripHtml(feedbackData.whatToImprove)
        ? `What to improve: ${stripHtml(feedbackData.whatToImprove)}`
        : "",
      stripHtml(feedbackData.smallSuggestion)
        ? `Suggestion: ${stripHtml(feedbackData.smallSuggestion)}`
        : "",
    ].filter(Boolean);

    const combinedFeedback = parts.join("\n\n") || `Outcome: ${feedbackData.outcome}`;

    await gradeSubmission({
      id: submission.id,
      passed: feedbackData.outcome === "Passed",
      feedback: combinedFeedback,
    });
  };

  if (isLoading && !submission) {
    return (
      <div className="w-full p-12 flex flex-col items-center justify-center gap-3 min-h-[360px]">
        <Spinner size="lg" color="primary" />
        <p className="text-sm font-medium text-[#475467]">
          Loading submission details...
        </p>
      </div>
    );
  }

  if (!submission) {
    return (
      <div className="w-full p-6 lg:p-8 flex flex-col gap-6">
        <SubmissionDetailsHeader
          activeTab={activeTab}
          onTabChange={handleTabChange}
          onAddFeedback={() => handleTabChange("feedback")}
        />
        <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
          <p className="text-base font-bold text-[#101828]">
            Submission not found
          </p>
          <p className="text-sm text-[#475467] mt-1">
            We could not find a submission matching ID {id}.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full p-6 lg:p-8 flex flex-col gap-8">
      <SubmissionDetailsHeader
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onAddFeedback={() => handleTabChange("feedback")}
      />

      {activeTab === "submission" ? (
        <SubmissionOverviewTab submission={submission} />
      ) : (
        <SubmissionFeedbackTab
          submission={submission}
          onSaveFeedback={handleSaveFeedback}
          isSubmitting={isGrading}
        />
      )}
    </div>
  );
}
