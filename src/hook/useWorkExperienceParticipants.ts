"use client";

import { useQuery } from "@tanstack/react-query";
import httpService from "@/helper/services/httpService";
import { IParticipant } from "@/components/workexperience/participants/types";

const formatJoinedDate = (dateStr?: string): string => {
  if (!dateStr) return "Recent";
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return "Recent";
    return d.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return "Recent";
  }
};

const extractParticipantsList = (payload: any): any[] => {
  if (!payload) return [];
  if (Array.isArray(payload)) return payload;
  if (Array.isArray(payload?.data)) return payload.data;
  if (Array.isArray(payload?.participants)) return payload.participants;
  if (Array.isArray(payload?.items)) return payload.items;
  if (Array.isArray(payload?.members)) return payload.members;
  if (Array.isArray(payload?.results)) return payload.results;
  if (Array.isArray(payload?.data?.participants)) return payload.data.participants;
  if (Array.isArray(payload?.data?.items)) return payload.data.items;
  return [];
};

export const normalizeParticipant = (raw: any, index: number): IParticipant => {
  const user =
    (typeof raw?.userId === "object" && raw?.userId !== null
      ? raw.userId
      : null) ||
    raw?.user ||
    raw?.talent ||
    raw?.participant ||
    raw?.student ||
    raw ||
    {};
  const id = String(
    raw?._id || raw?.id || user?._id || user?.id || `p-${index}`
  );

  const firstName = user?.firstName || user?.firstname || raw?.firstName || "";
  const lastName = user?.lastName || user?.lastname || raw?.lastName || "";
  const name =
    user?.fullName ||
    user?.name ||
    raw?.fullName ||
    `${firstName} ${lastName}`.trim() ||
    raw?.name ||
    user?.email ||
    "Participant";

  const levelRaw = String(
    raw?.level?.name || raw?.level || user?.level || "Beginner"
  ).toLowerCase();
  const level: "Beginner" | "Intermediate" | "Advanced" = levelRaw.includes("adv")
    ? "Advanced"
    : levelRaw.includes("inter")
    ? "Intermediate"
    : "Beginner";

  const tasksCompleted = Number(
    raw?.tasksCompleted ??
      raw?.completedTasks ??
      raw?.completedTasksCount ??
      0
  );
  const totalTasks = Number(
    raw?.totalTasks ?? raw?.tasksCount ?? raw?.totalTasksCount ?? 0
  );
  const tasksPending = Math.max(0, totalTasks - tasksCompleted);
  const progress =
    typeof raw?.progress === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.progress)))
      : typeof raw?.progressPercentage === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.progressPercentage)))
      : typeof raw?.completionPercentage === "number"
      ? Math.min(100, Math.max(0, Math.round(raw.completionPercentage)))
      : totalTasks > 0
      ? Math.round((tasksCompleted / totalTasks) * 100)
      : 0;

  return {
    id,
    name,
    email: user?.email || raw?.email,
    avatar:
      user?.avatar ||
      user?.profilePicture ||
      user?.image ||
      raw?.avatar ||
      raw?.profilePicture ||
      "",
    programTitle:
      raw?.experience?.title ||
      raw?.experience?.type?.name ||
      raw?.programTitle ||
      raw?.track?.name ||
      "Work Experience",
    organization:
      raw?.organization ||
      raw?.experience?.company?.name ||
      raw?.company?.name ||
      "Ryzly",
    industry:
      raw?.industry?.name ||
      raw?.experience?.industry?.name ||
      raw?.industry ||
      "Technology",
    level,
    progress,
    joinedDate: formatJoinedDate(
      raw?.joinedAt || raw?.enrolledAt || raw?.createdAt
    ),
    tasksCompleted,
    tasksPending,
    totalTasks,
  };
};

export const useWorkExperienceParticipants = (
  experienceId?: string,
  filters?: { stageId?: string; taskId?: string }
) => {
  return useQuery<IParticipant[]>({
    queryKey: ["workExperienceParticipants", experienceId, filters],
    queryFn: async () => {
      if (!experienceId) return [];
      const res = await httpService.get(
        `/work-experience/${experienceId}/participants`,
        { params: filters }
      );
      const list = extractParticipantsList(res?.data);
      return list.map((item: any, idx: number) => normalizeParticipant(item, idx));
    },
    enabled: Boolean(experienceId),
    staleTime: 1000 * 60 * 2,
  });
};

export default useWorkExperienceParticipants;
