"use client";

import { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { api } from "@/lib/api-client";

type Props = {
  open: boolean;
  onClose: () => void;
  attendance: any;
  onSuccess?: () => void;
};

export function EditAttendanceDialog({
  open,
  onClose,
  attendance,
  onSuccess,
}: Props) {
  const [form, setForm] = useState({
    status: attendance.status,
    checkInAt: attendance.checkInAt.slice(0, 16),
    checkOutAt: attendance.checkOutAt
      ? attendance.checkOutAt.slice(0, 16)
      : "",
  });

  const [saving, setSaving] = useState(false);

  async function handleSave() {
    try {
      setSaving(true);

      await api.patch(`/attendance/${attendance.id}`, {
        status: form.status,
        checkInAt: form.checkInAt,
        checkOutAt: form.checkOutAt || null,
      });

      onClose();
      onSuccess?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Edit Attendance</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          
          {/* STATUS DROPDOWN */}
          <select
            className="w-full border rounded-md px-3 py-2"
            value={form.status}
            onChange={(e) =>
              setForm({ ...form, status: e.target.value })
            }
          >
            <option value="PRESENT">PRESENT</option>
            <option value="ABSENT">ABSENT</option>
            <option value="ON_LEAVE">ON_LEAVE</option>
            <option value="P_NOT_CLOSED">P_NOT_CLOSED</option>
          </select>

          <Input
            type="datetime-local"
            value={form.checkInAt}
            onChange={(e) =>
              setForm({ ...form, checkInAt: e.target.value })
            }
          />

          <Input
            type="datetime-local"
            value={form.checkOutAt}
            onChange={(e) =>
              setForm({ ...form, checkOutAt: e.target.value })
            }
          />
        </div>

        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button onClick={handleSave} disabled={saving}>
            {saving ? "Saving..." : "Save"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
