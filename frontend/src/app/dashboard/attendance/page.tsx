"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
  TableCaption,
} from "@/components/ui/table";

import { EditAttendanceDialog } from "@/components/dashboard/attandance/EditAttendanceDialog";
import { cn } from "@/lib/utils";

type Attendance = {
  id: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
  durationMin?: number;
  employee?: {
    user: {
      firstName: string;
      lastName: string;
      email: string;
    };
    employeeId: string;
    department: string;
  };
};

export default function AttendancePage() {
  const { role } = useAuth();
  const canManage = role === "ADMIN" || role === "HR";

  const [attendance, setAttendance] = useState<Attendance[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [selected, setSelected] = useState<Attendance | null>(null);
  const [editOpen, setEditOpen] = useState(false);

  const PAGE_SIZE = 5;

  async function loadAttendance() {
    const res = canManage
      ? await api.get("/attendance")
      : await api.get("/attendance/me");

    setAttendance(res.data);
  }

  useEffect(() => {
    loadAttendance();
  }, [canManage]);

  const filtered = useMemo(() => {
    return attendance.filter((a) => {
      const name = a.employee
        ? `${a.employee.user.firstName} ${a.employee.user.lastName}`.toLowerCase()
        : "";
      return (
        name.includes(search.toLowerCase()) ||
        a.status.toLowerCase().includes(search.toLowerCase())
      );
    });
  }, [attendance, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const formatDuration = (min?: number) => {
    if (min == null) return "-";
    const h = Math.floor(min / 60);
    const m = min % 60;
    return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
  };

  return (
    <div className="space-y-6">
      {}
      <div className="rounded-xl border bg-background p-6 shadow-sm space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Attendance
            </h1>
            <p className="text-sm text-muted-foreground">
              Daily attendance records and status
            </p>
          </div>
        </div>

        {}
        <div className="flex items-center justify-between">
          <Input
            placeholder="Search by employee or status"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="max-w-sm"
          />
        </div>

        {}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableCaption className="caption-bottom">
              Attendance Records
            </TableCaption>

            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="font-semibold">Employee</TableHead>
                <TableHead className="font-semibold">Status</TableHead>
                <TableHead className="font-semibold">Check In</TableHead>
                <TableHead className="font-semibold">Check Out</TableHead>
                <TableHead className="font-semibold">Work Duration</TableHead>
                {canManage && (
                  <TableHead className="font-semibold text-right">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 6 : 5}
                    className="text-center py-10 text-muted-foreground"
                  >
                    No attendance found
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((a) => (
                  <TableRow
                    key={a.id}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <TableCell className="font-medium">
                      {a.employee
                        ? `${a.employee.user.firstName} ${a.employee.user.lastName}`
                        : "-"}
                    </TableCell>

                    {}
                    <TableCell>
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium",
                          a.status === "PRESENT" &&
                            "bg-green-100 text-green-700",
                          a.status === "ABSENT" && "bg-red-100 text-red-700",
                          a.status === "ON_LEAVE" &&
                            "bg-yellow-100 text-yellow-700",
                        )}
                      >
                        {a.status}
                      </span>
                    </TableCell>

                    <TableCell>
                      {new Date(a.checkInAt).toLocaleString()}
                    </TableCell>

                    <TableCell>
                      {a.checkOutAt
                        ? new Date(a.checkOutAt).toLocaleString()
                        : "-"}
                    </TableCell>

                    <TableCell>
                      {formatDuration(a.durationMin)}
                    </TableCell>

                    {canManage && (
                      <TableCell className="text-right">
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-8 px-3"
                          onClick={() => {
                            setSelected(a);
                            setEditOpen(true);
                          }}
                        >
                          Edit
                        </Button>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {}
        <div className="flex items-center justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            disabled={page === 1}
            onClick={() => setPage((p) => p - 1)}
          >
            Previous
          </Button>

          <span className="text-sm text-muted-foreground">
            Page {page} of {totalPages}
          </span>

          <Button
            variant="outline"
            disabled={page === totalPages}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {}
      {selected && (
        <EditAttendanceDialog
          open={editOpen}
          onClose={() => setEditOpen(false)}
          attendance={selected}
        />
      )}
    </div>
  );
}
