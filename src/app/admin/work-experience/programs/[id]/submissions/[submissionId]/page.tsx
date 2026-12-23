"use client";

import React, { use, Suspense } from "react";
import { WorkExperienceSubmissionDetailsView } from "@/components/workexperience/submissions";

interface PageProps {
  params: Promise<{ id: string; submissionId: string }>;
}

export default function ProgramSubmissionDetailsPage({ params }: PageProps) {
  const resolvedParams = use(params);
  return (
    <Suspense fallback={<div className="w-full p-6 lg:p-8" />}>
      <WorkExperienceSubmissionDetailsView id={resolvedParams.submissionId} />
    </Suspense>
  );
}
