"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { formatDate } from "@/lib/utils";

interface StudentProfile {
  rollNumber: string;
  admissionNo: string;
  gender: string | null;
  phone: string | null;
  address: string | null;
  guardianName: string | null;
  guardianPhone: string | null;
  enrollmentDate: string;
  status: string;
  user: { name: string; email: string };
  class: { name: string; section: string; academicYear: string } | null;
}

export default function StudentProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);

  useEffect(() => {
    fetch("/api/dashboard/stats")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data.student) {
          setProfile(json.data.student);
        }
      });
  }, []);

  if (!profile) return <Card>Loading profile...</Card>;

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My Academic Profile</h2>
      <Card>
        <CardHeader>
          <CardTitle>{profile.user.name}</CardTitle>
          <Badge variant="success">{profile.status}</Badge>
        </CardHeader>
        <div className="grid grid-cols-1 gap-4 text-sm sm:grid-cols-2">
          <div>
            <p className="text-xs text-slate-500">Email</p>
            <p className="font-medium">{profile.user.email}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Roll Number</p>
            <p className="font-medium">{profile.rollNumber}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Admission Number</p>
            <p className="font-medium">{profile.admissionNo}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Class &amp; Section</p>
            <p className="font-medium">
              {profile.class
                ? `${profile.class.name} - ${profile.class.section} (${profile.class.academicYear})`
                : "Unassigned"}
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Guardian</p>
            <p className="font-medium">
              {profile.guardianName || "—"} ({profile.guardianPhone || "—"})
            </p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Enrollment Date</p>
            <p className="font-medium">{formatDate(profile.enrollmentDate)}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
