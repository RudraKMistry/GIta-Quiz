"use client";

import React, { useMemo, useState } from "react";
import { FileSpreadsheet, Search } from "lucide-react";

export interface AdminResultRow {
  id: string;
  name: string;
  number: string;
  email: string;
  address: string;
  college: string;
  sem: string;
  branch: string;
  marks: number | null;
  totalQuestions: number | null;
  percentage: number | null;
  completionSec: number;
  attemptNumber: number;
  createdAt: string;
}

function formatDuration(sec: number): string {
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

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return rows;
    return rows.filter((r) =>
      [r.name, r.number, r.email, r.address, r.college, r.sem, r.branch]
        .join(" ")
        .toLowerCase()
        .includes(q)
    );
  }, [rows, query]);

  const scoredRows = rows.filter((r) => r.marks !== null);
  const avgMarks =
    scoredRows.length > 0
      ? (
          scoredRows.reduce((sum, r) => sum + (r.marks ?? 0), 0) /
          scoredRows.length
        ).toFixed(1)
      : "—";
  const topMarks =
    scoredRows.length > 0
      ? Math.max(...scoredRows.map((r) => r.marks ?? 0))
      : null;

  return (
    <div className="space-y-6">
      {/* Header & Search + Excel Export Bar */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 border-b border-[#DCE3EA] pb-5">
        <div>
          <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-[#0F6E6A] font-bold block mb-1">
            Gita Quiz • Results Ledger
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-[#0F172A]">
            Participant Information &amp; Marks
          </h1>
          <p className="text-xs sm:text-sm text-[#475569] mt-1">
            Total Submissions: <strong className="text-[#0F172A]">{rows.length}</strong>
            {" · "}Avg Marks: <strong className="text-[#0F172A]">{avgMarks}</strong>
            {topMarks !== null && (
              <>
                {" · "}Highest: <strong className="text-[#0F6E6A]">{topMarks}</strong>
              </>
            )}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
          <div className="relative min-w-[240px]">
            <Search className="h-4 w-4 text-[#64748B] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name, college, branch, number..."
              aria-label="Search participant results"
              className="w-full pl-9 pr-3 py-2 rounded-md border border-[#CBD5E1] bg-white text-xs sm:text-sm text-[#0F172A] placeholder:text-[#94A3B8] focus:outline-none focus:border-[#0F6E6A]"
            />
          </div>

          <a
            href="/api/admin/export-excel"
            download
            className="inline-flex items-center justify-center gap-2 px-4 py-2 rounded-md bg-[#0F6E6A] hover:bg-[#0B5552] text-white text-xs sm:text-sm font-semibold transition-colors shrink-0"
          >
            <FileSpreadsheet className="h-4 w-4" />
            <span>Export to Excel (.csv)</span>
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
            <table className="w-full text-left text-xs text-[#334155]">
              <thead className="bg-[#F7F8FA] border-b border-[#DCE3EA] font-mono uppercase text-[10px] text-[#475569]">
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
              <tbody className="divide-y divide-[#DCE3EA]">
                {filtered.map((row, idx) => (
                  <tr key={row.id} className="hover:bg-[#F7F8FA] transition-colors">
                    <td className="px-4 py-3 font-mono text-[#64748B]">
                      {idx + 1}
                    </td>
                    <td className="px-4 py-3 font-semibold text-[#0F172A] whitespace-nowrap">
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
                      {row.marks !== null ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#E6F4F3] text-[#0F6E6A] font-mono font-bold">
                          <span>
                            {row.marks}/{row.totalQuestions ?? 20}
                          </span>
                          {row.percentage !== null && (
                            <span className="text-[10px] opacity-80">
                              ({row.percentage}%)
                            </span>
                          )}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[#475569]">
                      {formatDuration(row.completionSec)}
                    </td>
                    <td className="px-4 py-3 font-mono whitespace-nowrap text-[#64748B]">
                      {formatTimestamp(row.createdAt)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
