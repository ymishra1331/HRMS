"use client";

import { Calendar } from "@/components/ui/calendar";

type Holiday = { date: string };
type Leave = { date: string };

export default function SmallCalendar({
  holidays = [],
  leaves = [],
  role,
  presentDates = [],
  absentDates = [],
}: {
  holidays: Holiday[];
  leaves: Leave[];
  role: "EMPLOYEE" | "HR" | "ADMIN";
  presentDates?: string[];
  absentDates?: string[];
}) {
  const holidayDates = holidays.map((h) => new Date(h.date));
  const leaveDates =
    role === "EMPLOYEE" ? leaves.map((l) => new Date(l.date)) : [];
  const absent =  absentDates.map((d) => new Date(d));
  const givenPresent = presentDates.map((d) => new Date(d));

  function weekend(date: Date) {
    const d = date.getDay();
    return d === 0 || d === 6;
  }

  function sameDay(a: Date, b: Date) {
    return (
      a.getFullYear() === b.getFullYear() &&
      a.getMonth() === b.getMonth() &&
      a.getDate() === b.getDate()
    );
  }

  function isIn(list: Date[], day: Date) {
    return list.some((d) => sameDay(d, day));
  }

  const present = givenPresent.filter(
    (d) =>
      !weekend(d) &&
      !isIn(absent, d) &&
      !isIn(leaveDates, d) &&
      !isIn(holidayDates, d)
  );

  return (
    <div className="rounded-lg border bg-background p-4">
      <Calendar
        mode="single"
        className="w-full"
        modifiers={{
          weekend,
          holiday: holidayDates,
          leave: leaveDates,
          present,
          absent,
        }}
        modifiersStyles={{
          weekend: { opacity: 0.5 },
          holiday: { backgroundColor: "#f9a8d4", color: "black" },
          leave: { backgroundColor: "#fde68a", color: "black" },
          present: { backgroundColor: "#60a5fa", color: "white" },
          absent: { backgroundColor: "#f87171", color: "red" }, // 🔴 FIXED
        }}
      />
    </div>
  );
}
