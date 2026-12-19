"use client";

import React, { useMemo, useState } from "react";
import { Award, FileSpreadsheet, Search } from "lucide-react";
import { isCertificateEligible } from "@/lib/certificate";

export interface AdminResultRow {
  id: string;
  name: string;
  number: string;
  email: string;
  address: string;
  college: string;
  sem: string;
  branch: string;
  hasSubmitted: boolean;
  marks: number | null;
  totalQuestions: number | null;
  percentage: number | null;
  completionSec: number | null;
  createdAt: string;
}

function formatDuration(sec: number | null): string {
  if (sec === null || sec === undefined) return "N/A";
  if (sec < 60) return `${sec}s`;
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}m ${s}s`;
}

function formatTimestamp(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

export function OverviewClient({ rows }: { rows: AdminResultRow[] }) {
  const [query, setQuery] = useState("");
  const [certificateOnly, setCertificateOnly] = useState(false);

  const certificateCount = useMemo(
    () =>
      rows.filter((r) => isCertificateEligible(r.percentage, r.college)).length,
    [rows]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return rows.filter((r) => {
      if (certificateOnly && !isCertificateEligible(r.percentage, r.college)) {
        return false;
      }
      if (!q) return true;
      return [r.name, r.number, r.email, r.address, r.college, r.sem, r.branch]
        .join(" ")
        .toLowerCase()
        .includes(q);
    });
  }, [rows, query, certificateOnly]);

  const completedRows = rows.filter((r) => r.hasSubmitted && r.marks !== null);
  const avgMarks =
    completedRows.length > 0
      ? (
          completedRows.reduce((sum, r) => sum + (r.marks ?? 0), 0) /
          completedRows.length
        ).toFixed(1)
      : "—";
  const topMarks =
    completedRows.length > 0
      ? Math.max(...completedRows.map((r) => r.marks ?? 0))
      : null;

  return (
    <div className="space-y-6">
      {/* Header & Search + Excel Export Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#E0B263] pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#82180E] font-bold block mb-1">
            Gita Jayanti 2026 · Results Ledger
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#2B130B]">
            Participant Information &amp; Marks
          </h1>
          <p className="text-xs sm:text-sm text-[#6A3F29] mt-1">
            Total Registered: <strong className="text-[#2B130B]">{rows.length}</strong>
            {" · "}Completed Quiz: <strong className="text-[#2B130B]">{completedRows.length}</strong>
            {" · "}Avg Marks: <strong className="text-[#2B130B]">{avgMarks}</strong>
            {topMarks !== null && (
              <>
                {" · "}Highest: <strong className="text-[#82180E]">{topMarks}</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative min-w-[240px]">
            <Search className="h-4 w-4 text-[#6A3F29] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, college, branch, number..."
              aria-label="Search participant results"
              className="w-full pl-9 pr-3 py-2 rounded-xl border border-[#E0B263] bg-white text-xs sm:text-sm text-[#2B130B] placeholder:text-[#9E7860] focus:outline-none focus:border-[#82180E]"
            />
          </div>

          <button
            type="button"
            onClick={() => setCertificateOnly((prev) => !prev)}
            className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full border text-xs sm:text-sm font-semibold transition-colors shrink-0 ${
              certificateOnly
                ? "border-[#82180E] bg-[#FCECE4] text-[#82180E]"
                : "border-[#E0B263] bg-[#FFF1CC] text-[#4A2A1B] hover:bg-[#FFE8AF]"
            }`}
          >
            <Award className="h-4 w-4" />
            <span>VGEC 70%+ Certificate ({certificateCount})</span>
          </button>

          <a
            href={
              certificateOnly
                ? "/api/admin/export-excel?certificateOnly=1"
                : "/api/admin/export-excel"
            }
            download
            className="btn-uthsav px-4 py-2 text-xs sm:text-sm font-bold shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>
              {certificateOnly
                ? "Export Certificate List (.csv)"
                : "Export to Excel (.csv)"}
            </span>
          </a>
        </div>
      </div>

      {/* Single Clean Participant + Marks Table */}
      <div className="bg-white border border-[#DCE3EA] rounded-lg overflow-hidden shadow-sm">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-[#64748B]">
            {rows.length === 0
              ? "No quiz submissions recorded yet."
              : "No participants match your search."}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-[#4A2A1B]">
              <thead className="bg-[#FFF8EA] border-b border-[#E0B263] font-mono uppercase text-[10px] text-[#6A3F29]">
                <tr>
                  <th className="px-4 py-3 font-semibold">#</th>
                  <th className="px-4 py-3 font-semibold">Name</th>
                  <th className="px-4 py-3 font-semibold">Number</th>
                  <th className="px-4 py-3 font-semibold">Email</th>
                  <th className="px-4 py-3 font-semibold">Address</th>
                  <th className="px-4 py-3 font-semibold">College</th>
                  <th className="px-4 py-3 font-semibold">Sem</th>
                  <th className="px-4 py-3 font-semibold">Branch</th>
                  <th className="px-4 py-3 font-semibold">Marks</th>
                  <th className="px-4 py-3 font-semibold">Time</th>
                  <th className="px-4 py-3 font-semibold">Submitted</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFE0C4]">
                {filtered.map((row, idx) => {
                  const certEligible = isCertificateEligible(row.percentage, row.college);
                  return (
                  <tr key={row.id} className="hover:bg-[#FFF9ED] transition-colors">
                    <td className="px-4 py-3 font-mono text-[#6A3F29]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#2B130B] whitespace-nowrap">
                      {row.name}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap">
                      {row.number}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.email}
                    </td>
                    <td className="px-4 py-3 min-w-[160px] max-w-[240px]">
                      {row.address}
                    </td>
                    <td className="px-4 py-3 min-w-[150px]">
                      {row.college}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.sem}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.branch}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap">
                      {row.hasSubmitted && row.marks !== null ? (
                        <div className="inline-flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FCECE4] text-[#82180E] font-mono font-bold">
                            <span>
                              {row.marks}/{row.totalQuestions ?? 20}
                            </span>
                            {row.percentage !== null && (
                              <span className="text-[10px] opacity-80">
                                ({row.percentage}%)
                              </span>
                            )}
                          </span>
                          {certEligible && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#D1FAE5] text-[#047857] text-[10px] font-bold">
                              <Award className="h-3 w-3" />
                              <span>Cert</span>
                            </span>
                          )}
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#F5F5F4] text-[#78716C] font-mono font-semibold text-[11px]">
                          0 (N/A)
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[#6A3F29]">
                      {formatDuration(row.completionSec)}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[#6A3F29]">
                      {row.hasSubmitted ? (
                        formatTimestamp(row.createdAt)
                      ) : (
                        <span className="text-[#78716C]" title={`Registered ${formatTimestamp(row.createdAt)}`}>
                          N/A ({formatTimestamp(row.createdAt)})
                        </span>
                      )}
                    </td>
                  </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
