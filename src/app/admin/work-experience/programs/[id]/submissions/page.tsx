"use client";

import React, { use } from "react";
import { ProgramSubmissionsView } from "@/components/workexperience/programs";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function ProgramSubmissionsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <ProgramSubmissionsView id={resolvedParams.id} />;
}
