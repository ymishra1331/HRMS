"use client";

import { useEffect, useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";

export function ReviewLeaveDialog({
  open,
  onClose,
  leave,
  role,
}: {
  open: boolean;
  onClose: () => void;
  leave: any;
  role: "EMPLOYEE" | "HR" | "ADMIN";
}) {
  const [rejectReason, setRejectReason] = useState("");
  const [quota, setQuota] = useState<any>(null);

  useEffect(() => {
    if (!leave?.employeeId) return;
    if (role === "EMPLOYEE") return;

    const year = new Date().getFullYear();

    api
      .get(`/leaves/${leave.employeeId}/summary?year=${year}`)
      .then((r) => setQuota(r.data))
      .catch(() => setQuota(null));
  }, [leave?.employeeId, role]);

  async function approve() {
    await api.patch(`/leaves/${leave.id}/approve`);
    onClose();
  }

  async function reject() {
    await api.patch(`/leaves/${leave.id}/reject`, {
      reason: rejectReason,
    });
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="space-y-4">
        <DialogHeader>
          <DialogTitle>Leave Review</DialogTitle>
        </DialogHeader>

        <p>
          <b>Status:</b> {leave.status}
        </p>
        <p>
          <b>Type:</b> {leave.type}
        </p>
        <p>
          <b>Duration:</b> {leave.days} days
        </p>

        {leave.status === "REJECTED" && (
          <p className="text-red-600">
            <b>Rejected Reason:</b> {leave.reason}
          </p>
        )}

        {}
        {quota && (
          <div className="border rounded p-3 text-sm space-y-1">
            <b>Leave Quota Used</b>

            <p>Casual: {quota.CASUAL}</p>
            <p>Sick: {quota.SICK}</p>
            <p>Earned: {quota.EARNED}</p>
            <p>Unpaid: {quota.UNPAID}</p>
          </div>
        )}

        {}
        {role !== "EMPLOYEE" && leave.status === "PENDING" && (
          <>
            <Textarea
              placeholder="Reason to reject (required)"
              value={rejectReason}
              onChange={(e) => setRejectReason(e.target.value)}
            />

            <div className="flex gap-2">
              <Button onClick={approve}>Approve</Button>
              <Button
                variant="destructive"
                disabled={!rejectReason}
                onClick={reject}
              >
                Reject
              </Button>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}
