"use client";
import React, { useMemo, useState } from "react";
import SubmissionsHeader from "./SubmissionsHeader";
import SubmissionsMetrics from "./SubmissionsMetrics";
import SubmissionsFilters from "./SubmissionsFilters";
import SubmissionsTable from "./SubmissionsTable";
import { ISubmissionDetails, ISubmissionRecord } from "./types";
import { addToast } from "@heroui/toast";
import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import { selectedSubmissionAtom } from "@/helper/atom/workExperienceSubmissions";
import {
  DEFAULT_SUBMISSIONS_EXPERIENCE_ID,
  useWorkExperienceSubmissions,
} from "@/hook/useWorkExperienceSubmissions";

export default function WorkExperienceSubmissionsView() {
  const router = useRouter();
  const setSelectedSubmission = useSetAtom(selectedSubmissionAtom);
  const { submissions, metrics, isLoading } = useWorkExperienceSubmissions(
    DEFAULT_SUBMISSIONS_EXPERIENCE_ID
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
      // Search
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = s.participantName.toLowerCase().includes(query);
        const matchesTitle = s.submissionTitle.toLowerCase().includes(query);
        const matchesTask = s.taskName.toLowerCase().includes(query);
        const matchesId = s.id.toLowerCase().includes(query);
        if (!matchesName && !matchesTitle && !matchesTask && !matchesId) {
          return false;
        }
      }

      // Program
      if (
        selectedProgram !== "all" &&
        !s.programTitle.toLowerCase().includes(selectedProgram.toLowerCase())
      ) {
        return false;
      }

      // Industry
      if (
        selectedIndustry !== "all" &&
        s.industry.toLowerCase() !== selectedIndustry.toLowerCase()
      ) {
        return false;
      }

      // Status
      if (
        selectedStatus !== "all" &&
        s.status.toLowerCase() !== selectedStatus.toLowerCase()
      ) {
        return false;
      }

      // Level
      if (
        selectedLevel !== "all" &&
        s.level.toLowerCase() !== selectedLevel.toLowerCase()
      ) {
        return false;
      }

      return true;
    });
  }, [
    submissions,
    searchQuery,
    selectedProgram,
    selectedIndustry,
    selectedStatus,
    selectedLevel,
  ]);

  const handleSelectSubmission = (
    submission: ISubmissionRecord,
    tab: "submission" | "feedback" = "submission"
  ) => {
    const full = submissions.find((s) => s.id === submission.id);
    if (full) {
      setSelectedSubmission(full as ISubmissionDetails);
    }
    router.push(`/admin/work-experience/submissions/${submission.id}?tab=${tab}`);
  };

  const handleAddFeedback = (submission: ISubmissionRecord) => {
    handleSelectSubmission(submission, "feedback");
  };

  const handleDownloadFiles = (submission: ISubmissionRecord) => {
    addToast({
      title: "Downloading Assets",
      description: `Downloading files for ${submission.participantName}'s submission...`,
      color: "primary",
    });
  };

  return (
    <div className="w-full p-6 lg:p-8 flex flex-col gap-6">
      <SubmissionsHeader />

      <SubmissionsMetrics metrics={metrics} />

      <SubmissionsFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedProgram={selectedProgram}
        onProgramChange={setSelectedProgram}
        selectedIndustry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
        selectedLevel={selectedLevel}
        onLevelChange={setSelectedLevel}
      />

      <SubmissionsTable
        submissions={filteredSubmissions}
        isLoading={isLoading}
        onSelectSubmission={handleSelectSubmission}
        onAddFeedback={handleAddFeedback}
        onDownloadFiles={handleDownloadFiles}
      />
    </div>
  );
}
