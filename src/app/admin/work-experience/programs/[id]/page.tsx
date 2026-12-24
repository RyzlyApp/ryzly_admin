"use client";

import React, { use } from "react";
import { WorkExperienceProgramDetailsView } from "@/components/workexperience/programs";

interface PageProps {
  params: Promise<{ id: string }>;
}

export default function WorkExperienceProgramDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return <WorkExperienceProgramDetailsView id={resolvedParams.id} />;
}
