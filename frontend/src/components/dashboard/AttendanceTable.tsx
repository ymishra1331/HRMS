"use client";
import React from "react";

export default function AttendanceTable({ rows }: { rows: any[] }) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <h3 className="text-lg font-medium mb-3">Attendance History</h3>
      <div className="overflow-auto">
        <table className="w-full text-sm">
          <thead className="text-left text-gray-500">
            <tr>
              <th className="py-2">Date</th>
              <th>Check In</th>
              <th>Check Out</th>
              <th>Duration (min)</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.date} className="border-t">
                <td className="py-2">{r.date}</td>
                <td>{r.checkInAt ?? "-"}</td>
                <td>{r.checkOutAt ?? "-"}</td>
                <td>{r.durationMin ?? "-"}</td>
                <td>{r.status ?? "-"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
