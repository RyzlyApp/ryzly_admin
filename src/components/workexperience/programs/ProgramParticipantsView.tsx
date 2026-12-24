"use client";

import React, { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { useAtomValue } from "jotai";
import { addToast } from "@heroui/toast";
import { selectedProgramNameAtom } from "@/helper/atom/workExperienceProgram";
import ParticipantsFilters from "@/components/workexperience/participants/ParticipantsFilters";
import ParticipantsTable from "@/components/workexperience/participants/ParticipantsTable";
import { IParticipant } from "@/components/workexperience/participants/types";
import { useWorkExperienceParticipants } from "@/hook/useWorkExperienceParticipants";

interface ProgramParticipantsViewProps {
  id: string;
}

export default function ProgramParticipantsView({
  id,
}: ProgramParticipantsViewProps) {
  const router = useRouter();
  const programName = useAtomValue(selectedProgramNameAtom);
  const { data: rawParticipants = [], isLoading } =
    useWorkExperienceParticipants(id);
  const participants = useMemo(
    () =>
      rawParticipants.map((p) => ({
        ...p,
        programTitle: programName || p.programTitle,
      })),
    [rawParticipants, programName]
  );
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProgram, setSelectedProgram] = useState("all");
  const [selectedIndustry, setSelectedIndustry] = useState("all");
  const [selectedLevel, setSelectedLevel] = useState("all");

  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      if (searchQuery.trim()) {
        const query = searchQuery.toLowerCase().trim();
        const matchesName = p.name.toLowerCase().includes(query);
        const matchesEmail = p.email?.toLowerCase().includes(query) ?? false;
        const matchesId = p.id.toLowerCase().includes(query);
        if (!matchesName && !matchesEmail && !matchesId) return false;
      }
      if (
        selectedProgram !== "all" &&
        !p.programTitle.toLowerCase().includes(selectedProgram.toLowerCase())
      ) {
        return false;
      }
      if (
        selectedIndustry !== "all" &&
        p.industry.toLowerCase() !== selectedIndustry.toLowerCase()
      ) {
        return false;
      }
      if (
        selectedLevel !== "all" &&
        p.level.toLowerCase() !== selectedLevel.toLowerCase()
      ) {
        return false;
      }
      return true;
    });
  }, [
    participants,
    searchQuery,
    selectedProgram,
    selectedIndustry,
    selectedLevel,
  ]);

  const metrics = useMemo(() => {
    const total = participants.length;
    const active = participants.filter((p) => p.progress < 100).length;
    const completed = participants.filter((p) => p.progress >= 100).length;
    return [
      { label: "Total Participants", value: total },
      { label: "Active Learners", value: active },
      { label: "Completed", value: completed },
    ];
  }, [participants]);

  const handleMessageParticipant = (participant: IParticipant) => {
    addToast({
      title: "Message Participant",
      description: `Opening direct message thread with ${participant.name}...`,
      color: "primary",
    });
  };

  const handleExportParticipant = (participant: IParticipant) => {
    addToast({
      title: "Exporting Progress",
      description: `Exporting progress report for ${participant.name}...`,
      color: "success",
    });
  };

  return (
    <div className="w-full flex flex-col gap-6">
      <div className="w-full grid grid-cols-1 sm:grid-cols-3 gap-6">
        {metrics.map((m, idx) => (
          <div
            key={idx}
            className="flex flex-col bg-white rounded-2xl border border-gray-100 shadow-xs p-5 space-y-2"
          >
            <span className="text-xs font-semibold text-[#3A3A3C]">
              {m.label}
            </span>
            <p className="text-2xl lg:text-3xl font-bold text-[#101828] tracking-tight">
              {m.value}
            </p>
          </div>
        ))}
      </div>

      <ParticipantsFilters
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        selectedProgram={selectedProgram}
        onProgramChange={setSelectedProgram}
        selectedIndustry={selectedIndustry}
        onIndustryChange={setSelectedIndustry}
        selectedLevel={selectedLevel}
        onLevelChange={setSelectedLevel}
      />

      <ParticipantsTable
        participants={filteredParticipants}
        isLoading={isLoading}
        onSelectParticipant={(participantId) =>
          router.push(
            `/admin/work-experience/programs/${id}/participants/${participantId}`
          )
        }
        onMessageParticipant={handleMessageParticipant}
        onExportParticipant={handleExportParticipant}
      />
    </div>
  );
}
