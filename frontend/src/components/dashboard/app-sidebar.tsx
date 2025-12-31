"use client";

import { useState } from "react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

import {
  LayoutDashboard,
  CalendarCheck,
  FileText,
  CalendarDays,
  Users,
  LogOut,
  Bell,
  BarChart2,
} from "lucide-react";

import { ConfirmDialog } from "../ui/common/ConfirmDialog";

const items = [
  { label: "Dashboard", href: "/dashboard", icon: LayoutDashboard },
  { label: "Stats", href: "/dashboard/stats", icon: BarChart2 },
  { label: "Attendance", href: "/dashboard/attendance", icon: CalendarCheck },
  { label: "Leave", href: "/dashboard/leave", icon: FileText },
  { label: "Holiday", href: "/dashboard/holiday", icon: CalendarDays },
  {
    label: "Employee",
    href: "/dashboard/employee",
    icon: Users,
    roles: ["ADMIN", "HR", "EMPLOYEE"],
  },
  { label: "Notification", href: "/dashboard/notification", icon: Bell },
];

export function AppSidebar() {
  const router = useRouter();
  const pathname = usePathname();
  const { user } = useAuth();

  const [open, setOpen] = useState(false);

  if (!user) return null;

  const role = user.role;

  return (
    <div className="h-screen flex flex-col p-4 ">
      {}
      <div className="mb-8 text-2xl font-semibold ">HRMS</div>

      {}
      <nav className="flex flex-col gap-3">
        {items
          .filter((item) => !item.roles || item.roles.includes(role))
          .map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;

            return (
              <button
                key={item.href}
                onClick={() => router.push(item.href)}
                className={cn(
                  "flex items-center gap-3 rounded-md px-4 py-6 text-lg transition cursor-pointer",
                  "hover:bg-muted",
                  active && "bg-muted font-medium",
                )}
              >
                <Icon className="h-6 w-6" />
                <span>{item.label}</span>
              </button>
            );
          })}
      </nav>

      {}
      <div className="mt-auto pt-6 pl-3 cursor-pointer">
        <button
          onClick={() => setOpen(true)}
          className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm text-destructive transition hover:bg-muted cursor-pointer"
        >
          <LogOut className="h-10 w-10 " />
          <span className="font-bold text-xl">LOG OUT</span>
        </button>
      </div>

      <ConfirmDialog
        open={open}
        onOpenChange={setOpen}
        title="Logout?"
        description="Are you sure you want to log out?"
        confirmText="Logout"
        cancelText="Cancel"
        onConfirm={() => {
          localStorage.clear();
          window.location.href = "/auth/login";
        }}
      />
    </div>
  );
}
