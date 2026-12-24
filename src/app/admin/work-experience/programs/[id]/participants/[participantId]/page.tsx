"use client";

import React, { use, Suspense } from "react";
import { WorkExperienceParticipantDetailsView } from "@/components/workexperience/participants";

interface PageProps {
  params: Promise<{ id: string; participantId: string }>;
}

export default function ProgramParticipantDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return (
    <Suspense fallback={<div className="w-full p-6 lg:p-8" />}>
      <WorkExperienceParticipantDetailsView id={resolvedParams.participantId} />
    </Suspense>
  );
}
