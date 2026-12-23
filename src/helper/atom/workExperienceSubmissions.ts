import { atom } from "jotai";
import { ISubmissionDetails } from "@/components/workexperience/submissions/types";

export const workExperienceSubmissionsAtom = atom<ISubmissionDetails[]>([]);
export const selectedSubmissionAtom = atom<ISubmissionDetails | null>(null);
