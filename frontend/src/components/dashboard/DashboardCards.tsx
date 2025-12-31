"use client";
import React from "react";
import StatCard from "./StatCard";

type Props = {
  present?: number;
  absent?: number;
  onLeave?: number;
  totalHours?: number;
  pendingLeaves?: number;
  totalEmployees?: number;
};

export default function DashboardCards({
  present = 0,
  absent = 0,
  onLeave = 0,
  totalHours = 0,
  pendingLeaves = 0,
  totalEmployees = 0,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-6 cursor-default">
      <StatCard
        title="Present Today"
        value={present}
        subtitle="Employees present"
      />
      <StatCard title="Not Present Yet" value={absent} subtitle="Marked absent" />
      <StatCard title="On Leave" value={onLeave} subtitle="On leave today" />
      <StatCard
        title="Total Employees"
        value={totalEmployees}
        subtitle="All employees"
      />
    </div>
  );
}
