"use client";

import { useEffect, useState, useMemo } from "react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

import LeaveTable from "@/components/dashboard/leave/LeaveTable";
import { LeaveForm } from "@/components/dashboard/leave/LeaveForm";
import { ReviewLeaveDialog } from "@/components/dashboard/leave/ReviewLeaveDialog";

export default function LeavePage() {
  const { role } = useAuth();
  const isEmployee = role === "EMPLOYEE";

  const [leaves, setLeaves] = useState<any[]>([]);
  const [selected, setSelected] = useState<any>(null);
  const [formOpen, setFormOpen] = useState(false);

  
  const [page, setPage] = useState(1);
  const pageSize = 15;

  async function load() {
    const res = isEmployee
      ? await api.get("/leaves/me")
      : await api.get("/leaves");

    setLeaves(res.data);
    setPage(1);
  }

  useEffect(() => {
    load();
  }, [role]);

  async function apply(data: any) {
    await api.post("/leaves", data);
    load();
  }

  const totalPages = Math.ceil(leaves.length / pageSize);

  const paginatedData = useMemo(() => {
    const start = (page - 1) * pageSize;
    return leaves.slice(start, start + pageSize);
  }, [leaves, page]);

  return (
    <div className="space-y-6">

      <div className="rounded-xl border bg-background p-6 shadow-sm space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">
              Leaves
            </h1>
            <p className="text-sm text-muted-foreground">
              Manage leave requests and approvals
            </p>
          </div>

          {isEmployee && (
            <Button onClick={() => setFormOpen(true)}>
              Apply Leave
            </Button>
          )}
        </div>

        <div className="rounded-lg border overflow-hidden">
          <LeaveTable
            data={paginatedData}
            onRowClick={setSelected}
          />
        </div>

        <div className="flex justify-end pt-3">

          <div className="flex items-center gap-3">

            <Button
              variant="outline"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>

            <span className="text-sm">
              Page {page} of {totalPages || 1}
            </span>

            <Button
              variant="outline"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>

          </div>
        </div>
      </div>

      <LeaveForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSubmit={apply}
      />

      {selected && (
        <ReviewLeaveDialog
          open={!!selected}
          onClose={() => {
            setSelected(null);
            load();
          }}
          leave={selected}
          role={role!}
        />
      )}
    </div>
  );
}
