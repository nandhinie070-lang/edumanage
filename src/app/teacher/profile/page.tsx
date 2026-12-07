"use client";

import React, { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";

interface TeacherProfile {
  employeeId: string;
  qualification: string | null;
  specialization: string | null;
  phone: string | null;
  status: string;
  user: { name: string; email: string };
  subjects: { id: string; code: string; name: string; class: { name: string; section: string } }[];
}

export default function TeacherProfilePage() {
  const [profile, setProfile] = useState<TeacherProfile | null>(null);

  useEffect(() => {
    fetch("/api/teachers")
      .then((r) => r.json())
      .then((json) => {
        if (json.success && json.data.teachers[0]) {
          setProfile(json.data.teachers[0]);
        }
      });
  }, []);

  if (!profile) {
    return <Card>Loading teacher profile...</Card>;
  }

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold text-slate-900 dark:text-white">My Faculty Profile</h2>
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
            <p className="text-xs text-slate-500">Employee ID</p>
            <p className="font-medium">{profile.employeeId}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Qualification</p>
            <p className="font-medium">{profile.qualification || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Specialization</p>
            <p className="font-medium">{profile.specialization || "—"}</p>
          </div>
          <div>
            <p className="text-xs text-slate-500">Phone</p>
            <p className="font-medium">{profile.phone || "—"}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
