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
import { Textarea } from "@/components/ui/textarea";

export function LeaveForm({
  open,
  onClose,
  initial,
  onSubmit,
}: {
  open: boolean;
  onClose: () => void;
  initial?: any;
  onSubmit: (data: any) => Promise<void>;
}) {
  const [form, setForm] = useState(
    initial || {
      type: "CASUAL",
      startDate: "",
      endDate: "",
      days: 1,
      reason: "",
    },
  );

  async function submit() {
    await onSubmit(form);
    onClose();
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Apply Leave</DialogTitle>
        </DialogHeader>

        <select
          className="border rounded px-3 py-2"
          value={form.type}
          onChange={(e) => setForm({ ...form, type: e.target.value })}
        >
          <option>CASUAL</option>
          <option>SICK</option>
          <option>EARNED</option>
          <option>UNPAID</option>
        </select>

        <Input
          type="date"
          value={form.startDate}
          onChange={(e) => setForm({ ...form, startDate: e.target.value })}
        />

        <Input
          type="date"
          value={form.endDate}
          onChange={(e) => setForm({ ...form, endDate: e.target.value })}
        />

        <Input
          type="number"
          placeholder="Days"
          value={form.days}
          onChange={(e) => setForm({ ...form, days: Number(e.target.value) })}
        />

        <Textarea
          placeholder="Reason for leave"
          value={form.reason}
          onChange={(e) => setForm({ ...form, reason: e.target.value })}
        />

        <Button onClick={submit}>Submit</Button>
      </DialogContent>
    </Dialog>
  );
}
