"use client";

import { useEffect, useState } from "react";
import QuickActions from "@/components/dashboard/QuickActions";
import DashboardCards from "@/components/dashboard/DashboardCards";
import RecentAttendanceTable from "@/components/dashboard/RecentAttendanceTable";
import HolidaysCard from "@/components/dashboard/HolidaysList";
import SmallCalendar from "@/components/dashboard/SmallCalendar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { api } from "@/lib/api-client";
import { useRouter } from "next/navigation";
import { API_ROUTES } from "@/lib/api-routes";

type Holiday = {
  name: string;
  date: string;
};

type Leave = {
  date: string;
};

type User = {
  id: string;
  firstName: string;
  lastName: string;
  role: "EMPLOYEE" | "HR" | "ADMIN";
};

export default function DashboardPage() {
  const [cards, setCards] = useState({
    present: 0,
    absent: 0,
    onLeave: 0,
    totalEmployees: 0,
  });

  const router = useRouter();

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [leaves, setLeaves] = useState<Leave[]>([]);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [recentAttendance, setRecentAttendance] = useState([]);

  useEffect(() => {
    let mounted = true;

    async function fetchDashboard() {
      try {
        const res = await api.get(API_ROUTES.DASHBOARD.ROOT);

        if (!mounted) return;

        setUser(res.data.user);
        setHolidays(res.data.holidays);
        setLeaves(res.data.leaves);
        setRecentAttendance(res.data.recentAttendance ?? []);

        setCards({
          totalEmployees: res.data.cards.total,
          present: res.data.cards.present,
          onLeave: res.data.cards.onLeave,
          absent: res.data.cards.notPresentYet,
        });
      } catch (err) {
        console.error("Dashboard fetch failed", err);
      } finally {
        if (mounted) setLoading(false);
      }
    }

    fetchDashboard();
    return () => {
      mounted = false;
    };
  }, []);

  if (loading) return <h1>Loading...</h1>;
  if (!user) return <h1>Not authenticated</h1>;

  const initial = user.firstName?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <div className="space-y-8">
      {}
      <div
        onClick={() => router.push("/dashboard/employee/me")}
        className="flex items-center gap-4 rounded-lg  p-6 cursor-pointer hover:bg-muted/40 transition-colors"
      >
        <Avatar className="h-14 w-14">
          <AvatarFallback className="text-lg font-semibold">
            {initial}
          </AvatarFallback>
        </Avatar>

        <div>
          <h1 className="text-2xl font-semibold">Welcome, {user.firstName}</h1>
          <p className="text-muted-foreground">Have a productive day ✨</p>
        </div>
      </div>

      {}
      <DashboardCards {...cards} />

      {}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <QuickActions role={user.role} />
        <HolidaysCard holidays={holidays} />
      </div>

      <div className="flex flex-col md:flex-row gap-6">
        {}
        <div className="md:w-1/4">
          <SmallCalendar
            role={user.role}
            holidays={holidays.map((h) => ({ date: h.date }))}
            leaves={leaves}
          />
        </div>

        {}
        <div className="md:w-2/3">
          <RecentAttendanceTable
            data={recentAttendance}
            showEmployee={user.role !== "EMPLOYEE"}
          />
        </div>
      </div>
    </div>
  );
}
