"use client";

import React, { ReactNode, useEffect } from "react";
import Link from "next/link";
import { useParams, usePathname, useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { useSetAtom } from "jotai";
import { selectedProgramNameAtom } from "@/helper/atom/workExperienceProgram";
import {
  RiArrowLeftLine,
  RiPencilLine,
  RiEyeLine,
  RiFileList3Line,
  RiGroupLine,
} from "react-icons/ri";
import httpService from "@/helper/services/httpService";

interface WorkExperienceProgramDetailLayoutProps {
  children: ReactNode;
}

export default function WorkExperienceProgramDetailLayout({
  children,
}: WorkExperienceProgramDetailLayoutProps) {
  const params = useParams();
  const pathname = usePathname();
  const router = useRouter();
  const id = Array.isArray(params?.id)
    ? params.id[0]
    : (params?.id as string | undefined);

  const { data: experience } = useQuery({
    queryKey: ["workExperienceDetail", id],
    queryFn: async () => {
      if (!id) return null;
      try {
        const res = await httpService.get(`/work-experience/${id}`);
        return res?.data?.data || res?.data;
      } catch {
        const fallback = await httpService.get(
          `/work-experience/admin/experiences/${id}`
        );
        return fallback?.data?.data || fallback?.data;
      }
    },
    enabled: Boolean(id),
  });

  const basic = experience?.basicInformation || experience || {};
  const typeObj = basic?.type || experience?.type;
  const industryObj = basic?.industry || experience?.industry;

  const title =
    (typeof typeObj === "object" && typeObj !== null ? typeObj.name : typeObj) ||
    basic?.title ||
    "Work Experience";
  const industryName =
    (typeof industryObj === "object" && industryObj !== null
      ? industryObj.name
      : industryObj) || "";
  const companyName = experience?.company?.name || "";
  const isPublished =
    String(experience?.status || "").toLowerCase() === "published";

  const setSelectedProgramName = useSetAtom(selectedProgramNameAtom);
  useEffect(() => {
    if (title) {
      setSelectedProgramName(title);
    }
  }, [title, setSelectedProgramName]);

  const navTabs = [
    {
      label: "Overview",
      href: `/admin/work-experience/programs/${id}`,
      icon: RiEyeLine,
      active: pathname === `/admin/work-experience/programs/${id}`,
    },
    {
      label: "Submissions",
      href: `/admin/work-experience/programs/${id}/submissions`,
      icon: RiFileList3Line,
      active: pathname?.includes(`/admin/work-experience/programs/${id}/submissions`),
    },
    {
      label: "Participants",
      href: `/admin/work-experience/programs/${id}/participants`,
      icon: RiGroupLine,
      active: pathname?.includes(`/admin/work-experience/programs/${id}/participants`),
    },
  ];

  return (
    <div className="w-full max-w-6xl mx-auto p-6 lg:p-8 flex flex-col gap-6">
      {/* Persistent Top Navigation & Header Banner */}
      <div className="flex flex-col gap-4 bg-white rounded-2xl border border-gray-100 shadow-xs p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/work-experience/programs")}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5160E7] hover:text-[#4351d1] transition-colors cursor-pointer"
          >
            <RiArrowLeftLine size={16} />
            <span>Back to Programs</span>
          </button>

          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                isPublished
                  ? "bg-[#E8FAF0] text-[#10B981]"
                  : "bg-[#F2F4F7] text-[#475467]"
              }`}
            >
              {isPublished ? "Published" : "Draft"}
            </span>

            {id && (
              <button
                type="button"
                onClick={() =>
                  router.push(`/admin/work-experience/create-workexp/${id}`)
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#5160E7] text-white text-xs font-semibold hover:bg-[#4351d1] transition-colors cursor-pointer shadow-xs"
              >
                <RiPencilLine size={14} />
                <span>Edit Work Experience</span>
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1">
          <h1 className="text-2xl lg:text-3xl font-bold text-[#1D1348] tracking-tight">
            {title}
          </h1>
          {(companyName || industryName) && (
            <p className="text-sm text-[#475467]">
              {[companyName, industryName].filter(Boolean).join(" • ")}
            </p>
          )}
        </div>

        {/* Sub-Navigation Tabs */}
        <div className="flex items-center gap-2 pt-3 border-t border-gray-100 overflow-x-auto">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <Link
                key={tab.label}
                href={tab.href}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold transition-colors whitespace-nowrap ${
                  tab.active
                    ? "bg-[#F2F4FF] text-[#5160E7]"
                    : "text-[#475467] hover:bg-gray-50 hover:text-[#101828]"
                }`}
              >
                <Icon size={15} />
                <span>{tab.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Dynamic Page Content */}
      <div className="w-full">{children}</div>
    </div>
  );
}
