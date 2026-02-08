import Link from "next/link";
import { ReactNode } from "react";
import { FoundIDWithUser } from "@/types";

interface IDCardProps {
  foundId: FoundIDWithUser;
  className?: string;
  style?: React.CSSProperties;
}

function maskName(name: string): string {
  const parts = name.trim().split(" ");
  if (parts.length === 1) {
    return parts[0].charAt(0) + "***";
  }
  return parts[0] + " " + parts.slice(1).map((p) => p.charAt(0) + ".").join(" ");
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getTypeIcon(idType: string): ReactNode {
  switch (idType) {
    case "Driver's License":
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      );
    case "Passport":
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      );
    case "Student ID":
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
        </svg>
      );
    case "Work ID":
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 13.255A23.931 23.931 0 0112 15c-3.183 0-6.22-.62-9-1.745M16 6V4a2 2 0 00-2-2h-4a2 2 0 00-2 2v2m4 6h.01M5 20h14a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      );
    default:
      return (
        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
        </svg>
      );
  }
}

export function IDCard({ foundId, className = "", style }: IDCardProps) {
  const listingLabel = foundId.listingType === "found" ? "Found" : "Lost";

  return (
    <Link href={`/id/${foundId.id}`}>
      <div
        className={`group bg-white border border-slate-200 rounded-xl p-5 hover:bg-amber-50/40 hover:border-amber-200 transition-all duration-200 hover:shadow-lg hover:shadow-amber-200/40 ${className}`}
        style={style}
      >
        <div className="flex items-start justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-amber-100 to-orange-100 rounded-lg flex items-center justify-center text-amber-600">
              {getTypeIcon(foundId.idType)}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs font-medium text-amber-700 uppercase tracking-wide">{foundId.idType}</span>
                <span className="px-2 py-0.5 text-[10px] font-medium bg-blue-100 text-blue-700 rounded-full uppercase tracking-wide">
                  {listingLabel}
                </span>
              </div>
              <h3 className="text-lg font-semibold text-slate-900 group-hover:text-amber-700 transition-colors">
                {maskName(foundId.nameOnId)}
              </h3>
            </div>
          </div>
          {foundId.status === "claimed" && (
            <span className="px-2 py-1 text-xs font-medium bg-green-100 text-green-700 rounded-full">Claimed</span>
          )}
        </div>

        <div className="space-y-2 text-sm">
          <div className="flex items-center gap-2 text-slate-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span className="truncate">{foundId.city}, {foundId.county}</span>
          </div>
          <div className="flex items-center gap-2 text-slate-600">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{listingLabel} {formatDate(foundId.dateFound)}</span>
          </div>
        </div>

        {foundId.description && <p className="mt-3 text-sm text-slate-500 line-clamp-2">{foundId.description}</p>}

        <div className="mt-4 pt-4 border-t border-slate-200 flex items-center justify-between">
          <span className="text-xs text-slate-500">Posted by {foundId.user.name.split(" ")[0]}</span>
          <span className="text-xs text-slate-500">{formatDate(foundId.createdAt)}</span>
        </div>
      </div>
    </Link>
  );
}
