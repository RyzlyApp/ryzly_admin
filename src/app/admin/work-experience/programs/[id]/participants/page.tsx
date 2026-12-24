"use client";

import React, { use } from "react";
import { ProgramParticipantsView } from "@/components/workexperience/programs";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProgramParticipantsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <ProgramParticipantsView id={resolvedParams.id} />;
}
