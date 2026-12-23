"use client";

import React, { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Spinner } from "@heroui/react";
import {
  RiBuildingLine,
  RiBriefcaseLine,
  RiCheckDoubleLine,
  RiStackLine,
  RiPriceTag3Line,
  RiSparklingLine,
} from "react-icons/ri";
import httpService from "@/helper/services/httpService";
import { fetchSignedUrl } from "@/helper/services/api";

interface WorkExperienceProgramDetailsViewProps {
  id: string;
}

export default function WorkExperienceProgramDetailsView({
  id,
}: WorkExperienceProgramDetailsViewProps) {
  const [coverUrl, setCoverUrl] = useState<string | null>(null);
  const [logoUrl, setLogoUrl] = useState<string | null>(null);

  const { data: experience, isLoading } = useQuery({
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
  const company = experience?.company || {};
  const level = experience?.level || {};
  const pricing = experience?.pricing || {};
  const stages: any[] = Array.isArray(experience?.stages)
    ? experience.stages
    : [];

  useEffect(() => {
    let active = true;
    const rawCover = basic?.coverImage || experience?.coverImage;
    if (rawCover) {
      fetchSignedUrl(rawCover).then((url) => {
        if (active) setCoverUrl(url);
      });
    } else {
      setCoverUrl(null);
    }

    const rawLogo = company?.logo;
    if (rawLogo) {
      fetchSignedUrl(rawLogo).then((url) => {
        if (active) setLogoUrl(url);
      });
    } else {
      setLogoUrl(null);
    }

    return () => {
      active = false;
    };
  }, [basic?.coverImage, experience?.coverImage, company?.logo]);

  if (isLoading) {
    return (
      <div className="w-full p-12 flex flex-col items-center justify-center gap-3 min-h-[320px]">
        <Spinner size="lg" color="primary" />
        <p className="text-sm font-medium text-[#475467]">
          Loading work experience details...
        </p>
      </div>
    );
  }

  if (!experience) {
    return (
      <div className="bg-white rounded-2xl border border-gray-100 p-10 text-center">
        <p className="text-base font-bold text-[#101828]">
          Work experience not found
        </p>
        <p className="text-sm text-[#475467] mt-1">
          Could not load details for ID {id}.
        </p>
      </div>
    );
  }

  const careers: string[] = Array.isArray(basic?.careers)
    ? basic.careers
    : typeof basic?.careers === "string" && basic.careers.trim()
    ? [basic.careers]
    : [];

  const skills: string[] = Array.isArray(basic?.skills)
    ? basic.skills
    : [];

  const price = Number(pricing?.price || 0);
  const currency = pricing?.currency || "NGN";

  return (
    <div className="w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      {/* Left Column: Overview, Outcomes, Careers, Skills & Stages */}
      <div className="lg:col-span-8 flex flex-col gap-6">
        {/* Cover Image & Description */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col gap-5">
          {coverUrl && (
            <div className="w-full h-56 rounded-xl overflow-hidden bg-[#F2F4FF] border border-[#EEF0FF]">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={coverUrl}
                alt="Work Experience Cover"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          <div>
            <h2 className="text-base font-bold text-[#1D1348]">Overview</h2>
            <p className="text-sm text-[#475467] mt-2 leading-relaxed whitespace-pre-line">
              {basic?.description || "No description provided."}
            </p>
          </div>

          {basic?.whoIsFor && (
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-[#101828]">
                Who this experience is for
              </h3>
              <div
                className="text-sm text-[#475467] mt-1.5 leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: basic.whoIsFor }}
              />
            </div>
          )}

          {basic?.whatTalents && (
            <div className="pt-4 border-t border-gray-100">
              <h3 className="text-sm font-bold text-[#101828]">
                What talents will gain
              </h3>
              <div
                className="text-sm text-[#475467] mt-1.5 leading-relaxed prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: basic.whatTalents }}
              />
            </div>
          )}
        </div>

        {/* Careers & Skills */}
        {(careers.length > 0 || skills.length > 0) && (
          <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 grid grid-cols-1 md:grid-cols-2 gap-6">
            {careers.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D1348]">
                  <RiBriefcaseLine size={16} className="text-[#5160E7]" />
                  <span>Careers Prepared For</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {careers.map((career, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-[#F2F4FF] border border-[#EEF0FF] text-xs font-medium text-[#5160E7]"
                    >
                      {career}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {skills.length > 0 && (
              <div className="flex flex-col gap-2.5">
                <div className="flex items-center gap-2 text-sm font-bold text-[#1D1348]">
                  <RiSparklingLine size={16} className="text-[#5160E7]" />
                  <span>Skills Built</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {skills.map((skill, idx) => (
                    <span
                      key={idx}
                      className="px-3 py-1 rounded-full bg-[#F2F4FF] border border-[#EEF0FF] text-xs font-medium text-[#5160E7]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Stages */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col gap-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <RiStackLine size={18} className="text-[#5160E7]" />
              <h2 className="text-base font-bold text-[#1D1348]">
                Stages ({stages.length})
              </h2>
            </div>
          </div>

          {stages.length === 0 ? (
            <p className="text-sm text-[#475467]">
              No stages have been attached to this work experience yet.
            </p>
          ) : (
            <div className="flex flex-col gap-3">
              {stages.map((st, idx) => {
                const isObj = typeof st === "object" && st !== null;
                const stageTitle = isObj
                  ? st.title || st.name || `Stage ${idx + 1}`
                  : `Stage ${idx + 1} (${st})`;
                const stageDuration = isObj && st.duration
                  ? `${st.duration} week${Number(st.duration) > 1 ? "s" : ""}`
                  : null;
                const stageDesc = isObj ? st.description : "";

                return (
                  <div
                    key={isObj ? st._id || st.id || idx : st}
                    className="p-4 rounded-xl border border-gray-100 bg-[#FAFAFC] flex items-start gap-3.5"
                  >
                    <div className="w-7 h-7 rounded-lg bg-[#F2F4FF] text-[#5160E7] text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                      {idx + 1}
                    </div>
                    <div className="flex flex-col gap-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-bold text-[#101828]">
                          {stageTitle}
                        </span>
                        {stageDuration && (
                          <span className="text-xs font-medium text-[#5160E7] bg-[#F2F4FF] px-2 py-0.5 rounded-full">
                            {stageDuration}
                          </span>
                        )}
                      </div>
                      {stageDesc && (
                        <p className="text-xs text-[#475467] leading-relaxed">
                          {stageDesc}
                        </p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right Column: Company, Levels, Pricing */}
      <div className="lg:col-span-4 flex flex-col gap-6">
        {/* Company Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D1348]">
            <RiBuildingLine size={16} className="text-[#5160E7]" />
            <span>Host Company</span>
          </div>
          <div className="flex items-center gap-3 mt-1">
            {logoUrl ? (
              <div className="w-11 h-11 rounded-xl overflow-hidden border border-gray-100 bg-[#F2F4FF] shrink-0">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={logoUrl}
                  alt={company?.name || "Company logo"}
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <div className="w-11 h-11 rounded-xl bg-[#F2F4FF] text-[#5160E7] flex items-center justify-center shrink-0">
                <RiBuildingLine size={20} />
              </div>
            )}
            <span className="text-sm font-bold text-[#101828]">
              {company?.name || "Not specified"}
            </span>
          </div>
          {company?.description && (
            <p className="text-xs text-[#475467] leading-relaxed mt-1">
              {company.description}
            </p>
          )}
        </div>

        {/* Experience Levels Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D1348]">
            <RiCheckDoubleLine size={16} className="text-[#5160E7]" />
            <span>Experience Levels</span>
          </div>
          <div className="flex flex-col gap-2.5 mt-1">
            {level?.beginnerEnabled !== false && (
              <div className="p-3 rounded-xl bg-[#FAFAFC] border border-gray-100">
                <span className="text-xs font-bold text-[#101828]">
                  {level?.beginnerName || "Beginner"}
                </span>
                {level?.beginnerGains && (
                  <p className="text-xs text-[#475467] mt-1">
                    {level.beginnerGains}
                  </p>
                )}
              </div>
            )}
            {level?.advancedEnabled && (
              <div className="p-3 rounded-xl bg-[#F2F4FF]/50 border border-[#EEF0FF]">
                <span className="text-xs font-bold text-[#5160E7]">
                  {level?.advancedName || "Advanced"}
                </span>
                {level?.advancedGains && (
                  <p className="text-xs text-[#475467] mt-1">
                    {level.advancedGains}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Pricing Card */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-xs p-6 flex flex-col gap-3">
          <div className="flex items-center gap-2 text-sm font-bold text-[#1D1348]">
            <RiPriceTag3Line size={16} className="text-[#5160E7]" />
            <span>Pricing</span>
          </div>
          <div className="flex items-center justify-between text-sm pt-1">
            <span className="text-[#475467]">Enrolment Fee</span>
            <span className="font-bold text-[#101828]">
              {currency === "NGN" ? "₦" : "$"}
              {price.toLocaleString()}
            </span>
          </div>
          {pricing?.couponCode && (
            <div className="flex items-center justify-between text-xs pt-2 border-t border-gray-100">
              <span className="text-[#475467]">Coupon Code</span>
              <span className="font-bold font-mono text-[#5160E7]">
                {pricing.couponCode}
              </span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
