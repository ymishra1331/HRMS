"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { PieChart, Pie, Tooltip, Legend, Cell } from "recharts";

export default function ChartsPage() {
  const [departments, setDepartments] = useState<any[]>([]);
  const [attendance, setAttendance] = useState<any[]>([]);

  async function load() {
    const res = await api.get("/stats");

    setDepartments(res.data.departments || []);

    setAttendance([
      { name: "PRESENT", value: res.data.attendance.PRESENT },
      { name: "ON_LEAVE", value: res.data.attendance.ON_LEAVE },
      { name: "ABSENT", value: res.data.attendance.ABSENT },
    ]);
  }

  useEffect(() => {
    load();
  }, []);

  const COLOR_MAP: Record<string, string> = {
    PRESENT: "#3B82F6",
    ON_LEAVE: "#FBBF24",
    ABSENT: "#EF4444",
  };

  return (
    <div className="space-y-8">
      <h1 className="text-2xl font-semibold">Analytics Dashboard 📊</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {}
        <div className="rounded-xl border p-6 bg-background shadow-sm">
          <h2 className="text-lg font-medium mb-4">Department Distribution</h2>

          <PieChart width={400} height={300}>
            <Pie
              data={departments}
              dataKey="count"
              nameKey="department"
              cx="50%"
              cy="50%"
              outerRadius={110}
              label
            >
              {departments.map((_, i) => (
                <Cell
                  key={i}
                  fill={
                    ["#3B82F6", "#10B981", "#F97316", "#8B5CF6", "#0EA5E9"][
                      i % 5
                    ]
                  }
                />
              ))}
            </Pie>
            <Tooltip />
            <Legend />
          </PieChart>
        </div>

        {}
        <div className="rounded-xl border p-6 bg-background shadow-sm">
          <h2 className="text-lg font-medium mb-4">Attendance Summary</h2>

          <PieChart width={400} height={300}>
            <Pie
              data={attendance}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={110}
              label
            >
              {attendance.map((a, i) => (
                <Cell key={i} fill={COLOR_MAP[a.name]} />
              ))}
            </Pie>

            <Tooltip />
            <Legend />
          </PieChart>
        </div>
      </div>
    </div>
  );
}
