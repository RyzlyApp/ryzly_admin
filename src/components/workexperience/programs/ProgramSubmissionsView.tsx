"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useSetAtom } from "jotai";
import { addToast } from "@heroui/toast";
import SubmissionsMetrics from "@/components/workexperience/submissions/SubmissionsMetrics";
import SubmissionsFilters from "@/components/workexperience/submissions/SubmissionsFilters";
import SubmissionsTable from "@/components/workexperience/submissions/SubmissionsTable";
import {
  ISubmissionDetails,
  ISubmissionRecord,
} from "@/components/workexperience/submissions/types";
import { selectedSubmissionAtom } from "@/helper/atom/workExperienceSubmissions";
import { useWorkExperienceSubmissions } from "@/hook/useWorkExperienceSubmissions";

interface ProgramSubmissionsViewProps {
  id: string;
}

export default function ProgramSubmissionsView({
  id,
}: ProgramSubmissionsViewProps) {
  const router = useRouter();
  const setSelectedSubmission = useSetAtom(selectedSubmissionAtom);
  const { submissions, metrics, isLoading } = useWorkExperienceSubmissions(id);

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const filteredSubmissions = useMemo(() => {
    return submissions.filter((s) => {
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
      if (
        selectedProgram !== "all" &&
        !s.programTitle.toLowerCase().includes(selectedProgram.toLowerCase())
      ) {
        return false;
      }
      if (
        selectedIndustry !== "all" &&
        s.industry.toLowerCase() !== selectedIndustry.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedStatus !== "all" &&
        s.status.toLowerCase() !== selectedStatus.toLowerCase()
      ) {
        return false;
      }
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
    router.push(
      `/admin/work-experience/programs/${id}/submissions/${submission.id}?tab=${tab}`
    );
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
    <div className="w-full flex flex-col gap-6">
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
