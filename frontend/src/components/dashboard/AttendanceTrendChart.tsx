"use client";
import React from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend,
} from "recharts";

type Row = { date: string; present: number; absent?: number; onLeave?: number };

export default function AttendanceTrendChart({ data }: { data: Row[] }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-lg font-medium mb-3">Attendance Trend</h3>

      {}
      <div style={{ height: 260, minWidth: 0 }} className="w-full">
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={data}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="date" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line
              type="monotone"
              dataKey="present"
              stroke="#16a34a"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="absent"
              stroke="#ef4444"
              dot={false}
            />
            <Line
              type="monotone"
              dataKey="onLeave"
              stroke="#f59e0b"
              dot={false}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
