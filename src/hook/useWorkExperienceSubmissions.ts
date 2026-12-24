"use client";

import { useEffect, useMemo } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { AxiosError } from "axios";
import { addToast } from "@heroui/toast";
import httpService from "@/helper/services/httpService";
import { handleError } from "@/helper/utils/hanlderAxoisError";
import {
  selectedSubmissionAtom,
  workExperienceSubmissionsAtom,
} from "@/helper/atom/workExperienceSubmissions";
import {
  ISubmissionDetails,
  IUploadedFile,
  SubmissionStatus,
} from "@/components/workexperience/submissions/types";

export const DEFAULT_SUBMISSIONS_EXPERIENCE_ID = "6b11b0bedfe5756162eec877";

const formatSubmittedAt = (dateStr?: string): string => {
  if (!dateStr) return "Recent";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Recent";
    return d.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return "Recent";
  }
};

const normalizeStatus = (raw: any): SubmissionStatus => {
  if (typeof raw?.passed === "boolean") {
    return raw.passed ? "Passed" : "Needs Improvement";
  }
  const s = String(raw?.status || raw?.gradeStatus || "").toLowerCase();
  if (s === "passed" || s === "approved" || s === "pass") return "Passed";
  if (
    s === "needs improvement" ||
    s === "needs_improvement" ||
    s === "failed" ||
    s === "rejected" ||
    s === "fail"
  ) {
    return "Needs Improvement";
  }
  return "Pending Review";
};

const normalizeFiles = (raw: any): IUploadedFile[] => {
  const candidates =
    raw?.files ||
    raw?.attachments ||
    raw?.deliverables ||
    raw?.uploadedFiles ||
    (raw?.fileUrl ? [raw.fileUrl] : []) ||
    (raw?.url ? [raw.url] : []);

  if (!Array.isArray(candidates)) return [];

  return candidates
    .map((f: any, idx: number): IUploadedFile | null => {
      if (!f) return null;
      if (typeof f === "string") {
        const name = f.split("/").pop()?.split("?")[0] || `Attachment ${idx + 1}`;
        return {
          id: `file-${idx}`,
          name,
          type: "application/octet-stream",
          url: f,
        };
      }
      const url = f.url || f.fileUrl || f.link || f.path || "#";
      const name =
        f.name ||
        f.fileName ||
        f.originalName ||
        (typeof url === "string" && url !== "#"
          ? url.split("/").pop()?.split("?")[0]
          : undefined) ||
        `Attachment ${idx + 1}`;
      return {
        id: String(f._id || f.id || `file-${idx}`),
        name,
        size: f.size ? String(f.size) : undefined,
        type: f.type || f.mimeType || "application/octet-stream",
        url,
      };
    })
    .filter((f): f is IUploadedFile => f !== null);
};

export const normalizeSubmission = (
  raw: any,
  index: number,
  stageContext?: any
): ISubmissionDetails => {
  const id = String(raw?._id || raw?.id || `sub-${index}`);

  const user =
    raw?.user || raw?.talent || raw?.participant || raw?.student || {};
  const firstName = user?.firstName || user?.firstname || "";
  const lastName = user?.lastName || user?.lastname || "";
  const fullName =
    user?.fullName ||
    user?.name ||
    `${firstName} ${lastName}`.trim() ||
    raw?.participantName ||
    "Participant";

  const task = raw?.task || raw?.taskId || {};
  const taskName =
    (typeof task === "object" ? task?.title || task?.name : undefined) ||
    raw?.taskName ||
    raw?.taskTitle ||
    "Task Submission";

  const stageTitle =
    stageContext?.title ||
    stageContext?.name ||
    raw?.stage?.title ||
    raw?.stageTitle ||
    "";

  const uploadedFiles = normalizeFiles(raw);
  const firstFile = uploadedFiles[0];
  const submissionType =
    raw?.submissionType ||
    (firstFile?.name ? `File (${firstFile.name.split(".").pop()?.toUpperCase() || "FILE"})` : "Submission");

  const status = normalizeStatus(raw);
  const existingFeedback =
    typeof raw?.feedback === "string"
      ? raw.feedback
      : raw?.grade?.feedback || raw?.feedbackData?.generalFeedback || "";

  const levelRaw = String(raw?.level || user?.level || "Beginner").toLowerCase();
  const level: "Beginner" | "Intermediate" | "Advanced" = levelRaw.includes("adv")
    ? "Advanced"
    : levelRaw.includes("inter")
    ? "Intermediate"
    : "Beginner";

  const whatToDoRaw =
    task?.whatToDo || task?.steps || task?.instructions || [];
  const whatToDo = Array.isArray(whatToDoRaw)
    ? whatToDoRaw.map((item: any) =>
        typeof item === "string" ? item : item?.title || item?.description || String(item)
      )
    : typeof whatToDoRaw === "string" && whatToDoRaw.trim()
    ? [whatToDoRaw]
    : [];

  return {
    id,
    submissionTitle:
      raw?.title || raw?.submissionTitle || taskName || "Task Submission",
    submissionType,
    participantName: fullName,
    avatar: user?.avatar || user?.profileImage || user?.image || "",
    taskName,
    submittedAt: formatSubmittedAt(raw?.submittedAt || raw?.createdAt || raw?.updatedAt),
    status,
    programTitle:
      raw?.experience?.title ||
      raw?.programTitle ||
      stageTitle ||
      "Work Experience",
    industry: raw?.industry?.name || raw?.industry || "Technology",
    level,
    email: user?.email || raw?.email,
    description:
      raw?.description ||
      raw?.content ||
      raw?.notes ||
      raw?.submissionText ||
      "No description provided.",
    uploadedFiles,
    taskBrief: {
      title: taskName,
      overview:
        task?.description ||
        task?.overview ||
        "Review the participant's submission against the task objectives.",
      whatToDo,
      expectedDeliverable:
        task?.expectedDeliverable ||
        task?.deliverable ||
        "Submitted task deliverable.",
    },
    ...(existingFeedback || status !== "Pending Review"
      ? {
          feedbackData: {
            generalFeedback: existingFeedback,
            outcome: status === "Passed" ? "Passed" : "Needs Improvement",
            whatTheyDidWell: "",
          },
        }
      : {}),
    assessmentCriteria: Array.isArray(task?.assessmentCriteria)
      ? task.assessmentCriteria
      : [
          "Relevance to the task and objectives",
          "Quality of thinking and approach",
          "Clarity and structure of the output",
        ],
    competenciesToCheck: Array.isArray(task?.competencies)
      ? task.competencies
      : [
          "Understand the business and product",
          "Analyse user and market needs",
          "Communicate insights clearly",
        ],
    passRequirements:
      task?.passRequirements ||
      "The submission meets all the assessment criteria and shows a clear understanding of the task.",
  };
};

const extractSubmissionsList = (payload: any): ISubmissionDetails[] => {
  const root = payload?.data ?? payload;
  if (!root) return [];

  // Shape 1: Array of stage groups [{ stage, submissions: [...] }] or flat submissions
  if (Array.isArray(root)) {
    const result: ISubmissionDetails[] = [];
    root.forEach((entry, idx) => {
      if (Array.isArray(entry?.submissions)) {
        entry.submissions.forEach((sub: any, sIdx: number) => {
          result.push(normalizeSubmission(sub, result.length + sIdx, entry.stage || entry));
        });
      } else {
        result.push(normalizeSubmission(entry, idx));
      }
    });
    return result;
  }

  // Shape 2: { stages: [{ submissions: [...] }] } or { submissions: [...] }
  if (Array.isArray(root?.stages)) {
    const result: ISubmissionDetails[] = [];
    root.stages.forEach((stageGroup: any) => {
      const subs = stageGroup?.submissions || [];
      if (Array.isArray(subs)) {
        subs.forEach((sub: any, sIdx: number) => {
          result.push(normalizeSubmission(sub, result.length + sIdx, stageGroup));
        });
      }
    });
    return result;
  }

  if (Array.isArray(root?.submissions)) {
    return root.submissions.map((sub: any, idx: number) =>
      normalizeSubmission(sub, idx)
    );
  }

  return [];
};

export const useWorkExperienceSubmissions = (
  experienceId: string = DEFAULT_SUBMISSIONS_EXPERIENCE_ID
) => {
  const queryClient = useQueryClient();
  const setSubmissionsAtom = useSetAtom(workExperienceSubmissionsAtom);
  const setSelectedSubmission = useSetAtom(selectedSubmissionAtom);

  // GET /work-experience/admin/experiences/{id}/submissions
  const {
    data: submissions = [],
    isLoading,
    isError,
    refetch,
  } = useQuery({
    queryKey: ["workExperienceSubmissions", experienceId],
    queryFn: async () => {
      const res = await httpService.get(
        `/work-experience/admin/experiences/${experienceId}/submissions`
      );
      return extractSubmissionsList(res?.data);
    },
    enabled: Boolean(experienceId),
    staleTime: 1000 * 60 * 2,
  });

  useEffect(() => {
    if (submissions.length > 0) {
      setSubmissionsAtom(submissions);
    }
  }, [submissions, setSubmissionsAtom]);

  const metrics = useMemo(() => {
    const totalSubmissions = submissions.length;
    const pendingReview = submissions.filter(
      (s) => s.status === "Pending Review"
    ).length;
    const passed = submissions.filter((s) => s.status === "Passed").length;
    const needsImprovement = submissions.filter(
      (s) => s.status === "Needs Improvement"
    ).length;
    return { totalSubmissions, pendingReview, passed, needsImprovement };
  }, [submissions]);

  // PATCH /work-experience/admin/submissions/{id}/grade
  const gradeMutation = useMutation({
    mutationFn: async ({
      id,
      passed,
      feedback,
    }: {
      id: string;
      passed: boolean;
      feedback: string;
    }) => {
      const res = await httpService.patch(
        `/work-experience/admin/submissions/${id}/grade`,
        { passed, feedback }
      );
      return res?.data?.data || res?.data;
    },
    onError: (error: AxiosError) => {
      handleError(error);
    },
    onSuccess: (_data, variables) => {
      const nextStatus: SubmissionStatus = variables.passed
        ? "Passed"
        : "Needs Improvement";

      setSubmissionsAtom((prev) =>
        prev.map((item) =>
          item.id === variables.id
            ? {
                ...item,
                status: nextStatus,
                feedbackData: {
                  generalFeedback: variables.feedback,
                  outcome: nextStatus,
                  whatTheyDidWell: item.feedbackData?.whatTheyDidWell || "",
                },
              }
            : item
        )
      );

      setSelectedSubmission((prev) =>
        prev && prev.id === variables.id
          ? {
              ...prev,
              status: nextStatus,
              feedbackData: {
                generalFeedback: variables.feedback,
                outcome: nextStatus,
                whatTheyDidWell: prev.feedbackData?.whatTheyDidWell || "",
              },
            }
          : prev
      );

      queryClient.invalidateQueries({
        queryKey: ["workExperienceSubmissions", experienceId],
      });

      addToast({
        title: "Submission Graded",
        description: `Evaluation saved with outcome: ${nextStatus}`,
        color: variables.passed ? "success" : "warning",
      });
    },
  });

  return {
    submissions,
    metrics,
    isLoading,
    isError,
    refetch,
    gradeSubmission: gradeMutation.mutateAsync,
    isGrading: gradeMutation.isPending,
  };
};

export default useWorkExperienceSubmissions;
