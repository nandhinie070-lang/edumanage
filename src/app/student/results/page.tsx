"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface ResultItem {
  id: string;
  marksObtained: number;
  maxMarks: number;
  percentage: number;
  grade: string;
  gradePoint: number;
  remarks: string | null;
  examination: { title: string; examType: string };
  subject: { code: string; name: string };
}

export default function StudentResultsPage() {
  const [results, setResults] = useState<ResultItem[]>([]);

  useEffect(() => {
    fetch("/api/results")
      .then((r) => r.json())
      .then((json) => {
        if (json.success) setResults(json.data.results);
      });
  }, []);

  const totalObtained = results.reduce((a, b) => a + b.marksObtained, 0);
  const totalMax = results.reduce((a, b) => a + b.maxMarks, 0);
  const overallPct = totalMax > 0 ? Math.round((totalObtained / totalMax) * 1000) / 10 : 0;

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-slate-900 dark:text-white">Examination Results</h2>
        <p className="text-sm text-slate-500">
          Published subject-wise marks, percentages, and grades.
        </p>
      </div>

      <Card>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs text-slate-500">Cumulative Marks</p>
            <p className="text-xl font-bold">
              {totalObtained} / {totalMax}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Overall Percentage</p>
            <p className="text-xl font-bold text-[#1E3A8A] dark:text-sky-400">{overallPct}%</p>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Subject-wise Marks Breakdown</CardTitle>
        </CardHeader>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-slate-200 text-xs uppercase text-slate-500 dark:border-slate-800">
              <tr>
                <th className="py-2.5 pr-4">Examination</th>
                <th className="py-2.5 pr-4">Subject</th>
                <th className="py-2.5 pr-4">Marks</th>
                <th className="py-2.5 pr-4">%</th>
                <th className="py-2.5 pr-4">Grade</th>
                <th className="py-2.5">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
              {results.map((r) => (
                <tr key={r.id}>
                  <td className="py-2.5 pr-4 font-medium">{r.examination.title}</td>
                  <td className="py-2.5 pr-4">
                    {r.subject.code} - {r.subject.name}
                  </td>
                  <td className="py-2.5 pr-4">
                    {r.marksObtained} / {r.maxMarks}
                  </td>
                  <td className="py-2.5 pr-4 font-semibold">{r.percentage}%</td>
                  <td className="py-2.5 pr-4">
                    <Badge variant={r.percentage >= 50 ? "success" : "danger"}>{r.grade}</Badge>
                  </td>
                  <td className="py-2.5 text-xs text-slate-500">{r.remarks || "—"}</td>
                </tr>
              ))}
              {results.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-6 text-center text-slate-500">
                    No published examination results available yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
