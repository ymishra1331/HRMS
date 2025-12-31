"use client";

import React, { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { API_ROUTES } from "@/lib/api-routes";

import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/Input";
import { useRouter } from "next/navigation";

import {
  LogIn,
  LogOut,
  FileText,
  Users,
  CalendarPlus,
  Clock,
} from "lucide-react";

import { ConfirmDialog } from "../ui/common/ConfirmDialog";

function formatTime(seconds: number) {
  const h = Math.floor(seconds / 3600).toString().padStart(2, "0");
  const m = Math.floor((seconds % 3600) / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${h}:${m}:${s}`;
}

const WORK_KEY = "WORK_START";
const BREAK_KEY = "BREAK_START";
const ACCUM_KEY = "WORK_ELAPSED";


function getWorkedSeconds() {
  const workStart = localStorage.getItem(WORK_KEY);
  const accumulated = Number(localStorage.getItem(ACCUM_KEY) ?? 0);

  if (workStart) {
    const diff = Math.floor((Date.now() - Number(workStart)) / 1000);
    return accumulated + diff;
  }

  return accumulated;
}

export default function QuickActions({ role }: { role?: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);

  const [seconds, setSeconds] = useState(0);
  const [onBreak, setOnBreak] = useState(false);

  const [showHolidayForm, setShowHolidayForm] = useState(false);
  const [holidayName, setHolidayName] = useState("");
  const [holidayDate, setHolidayDate] = useState("");
  const [holidayLoading, setHolidayLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [tickFlag, setTickFlag] = useState(0);

  const [checkoutOpen, setCheckoutOpen] = useState(false); // ⭐ ADDED

  useEffect(() => {
    const workStart = localStorage.getItem(WORK_KEY);
    const breakStart = localStorage.getItem(BREAK_KEY);
    const accumulated = Number(localStorage.getItem(ACCUM_KEY) ?? 0);

    if (workStart) {
      if (breakStart) {
        setSeconds(accumulated);
        setOnBreak(true);
      } else {
        const diff = Math.floor((Date.now() - Number(workStart)) / 1000);
        setSeconds(accumulated + diff);
      }
    }
  }, []);

  useEffect(() => {
    if (onBreak) return;

    const workStart = localStorage.getItem(WORK_KEY);
    if (!workStart) return;

    const accumulated = Number(localStorage.getItem(ACCUM_KEY) ?? 0);

    const id = setInterval(() => {
      const diff = Math.floor((Date.now() - Number(workStart)) / 1000);
      setSeconds(accumulated + diff);
    }, 1000);

    return () => clearInterval(id);
  }, [onBreak, tickFlag]);

  async function doCheckin() {
    try {
      setBusy(true);
      setError(null);

      await api.post(API_ROUTES.ATTENDANCE.CHECKIN);

      localStorage.setItem(WORK_KEY, Date.now().toString());
      localStorage.setItem(ACCUM_KEY, "0");
      localStorage.removeItem(BREAK_KEY);

      setSeconds(0);
      setOnBreak(false);

      setTickFlag((x) => x + 1);
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Unable to check in today");
    } finally {
      setBusy(false);
    }
  }

  function startBreak() {
    const workStart = localStorage.getItem(WORK_KEY);
    if (!workStart) return;

    const accumulated = Number(localStorage.getItem(ACCUM_KEY) ?? 0);
    const now = Date.now();

    const worked = Math.floor((now - Number(workStart)) / 1000);

    localStorage.setItem(ACCUM_KEY, String(accumulated + worked));
    localStorage.setItem(BREAK_KEY, now.toString());
    localStorage.removeItem(WORK_KEY);

    setOnBreak(true);
  }

  function resumeWork() {
    localStorage.setItem(WORK_KEY, Date.now().toString());
    localStorage.removeItem(BREAK_KEY);

    setOnBreak(false);
    setTickFlag((x) => x + 1);
  }

  async function doCheckout() {
    try {
      setBusy(true);
      setError(null);

      const workedSeconds = getWorkedSeconds();

      await api.patch(API_ROUTES.ATTENDANCE.CHECKOUT, {
        workedSeconds,
      });

      localStorage.removeItem(WORK_KEY);
      localStorage.removeItem(BREAK_KEY);
      localStorage.removeItem(ACCUM_KEY);

      setSeconds(0);
      setOnBreak(false);

      setTickFlag((x) => x + 1);
      setCheckoutOpen(false); // ⭐ Close popup after success
    } catch (err: any) {
      setError(err?.response?.data?.message ?? "Unable to check out");
    } finally {
      setBusy(false);
    }
  }

  async function submitHoliday() {
    if (!holidayName || !holidayDate) return;
    try {
      setHolidayLoading(true);
      await api.post(API_ROUTES.HOLIDAY.HOLIDAY, {
        name: holidayName,
        date: holidayDate,
      });
      setHolidayName("");
      setHolidayDate("");
      setShowHolidayForm(false);
    } finally {
      setHolidayLoading(false);
    }
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Actions</CardTitle>
      </CardHeader>

      <CardContent className="space-y-3">
        {role === "HR" || role === "ADMIN" ? (
          <>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => router.push("/dashboard/employee")}>
                <Users className="h-4 w-4" />
                Manage Employees
              </Button>

              <Button variant="outline" onClick={() => setShowHolidayForm((v) => !v)}>
                <CalendarPlus className="h-4 w-4" />
                {showHolidayForm ? "Cancel Holiday" : "Add Holiday"}
              </Button>

              <Button variant="outline" onClick={() => router.push("/dashboard/leave")}>
                <FileText className="h-4 w-4" />
                View Leaves
              </Button>
            </div>

            {showHolidayForm && (
              <div className="rounded-lg border p-4 space-y-4 bg-muted/30">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <Input placeholder="Holiday name" value={holidayName} onChange={(e) => setHolidayName(e.target.value)} />
                  <Input type="date" value={holidayDate} onChange={(e) => setHolidayDate(e.target.value)} />
                </div>

                <div className="flex gap-2">
                  <Button onClick={submitHoliday} disabled={holidayLoading}>
                    {holidayLoading ? "Saving..." : "Submit"}
                  </Button>

                  <Button variant="ghost" onClick={() => setShowHolidayForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            )}
          </>
        ) : (
          <>
            <div className="flex flex-wrap items-center gap-3">
              <Button disabled={busy} onClick={doCheckin} className="gap-2">
                <LogIn className="h-4 w-4" />
                Check In
              </Button>

              {!onBreak ? (
                <Button onClick={startBreak} variant="outline">
                  Start Break
                </Button>
              ) : (
                <Button onClick={resumeWork} variant="outline">
                  Resume Work
                </Button>
              )}

              <Button disabled={busy} onClick={() => setCheckoutOpen(true)} variant="destructive" className="gap-2">
                <LogOut className="h-4 w-4" />
                Check Out
              </Button>

              <Button variant="outline" onClick={() => router.push("/dashboard/leave")}>
                <FileText className="h-4 w-4" />
                Apply Leave
              </Button>
            </div>

            <div className="rounded-lg border bg-muted/40 px-6 py-2 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Clock className="h-5 w-5 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  {!onBreak ? (
                    <span> Working Time</span>
                  ) : (
                    <span>
                      Working Time <span className="text-red-700"> - Currently On Break </span>
                    </span>
                  )}
                </span>
              </div>

              <span className="font-mono text-2xl font-semibold tracking-widest">
                {formatTime(seconds)}
              </span>
            </div>

            {error && (
              <div className="rounded-md border border-destructive/30 bg-destructive/10 px-4 py-2 text-sm text-destructive">
                {error}
              </div>
            )}
          </>
        )}
      </CardContent>

      <ConfirmDialog
        open={checkoutOpen}
        onOpenChange={setCheckoutOpen}
        title="Confirm Checkout?"
        description="Your work duration will be recorded."
        confirmText="Checkout"
        cancelText="Cancel"
        onConfirm={doCheckout}
      />
    </Card>
  );
}
