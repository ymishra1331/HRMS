"use client";

import { useEffect, useState } from "react";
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
  holiday: any | null;
  onSuccess?: () => void;
};

export function HolidayDialog({ open, onClose, holiday, onSuccess }: Props) {
  const isEdit = !!holiday;

  const [form, setForm] = useState({
    name: "",
    date: "",
  });

  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (holiday) {
      setForm({
        name: holiday.name,
        date: holiday.date.slice(0, 10),
      });
    } else {
      setForm({ name: "", date: "" });
    }
  }, [holiday]);

  async function handleSave() {
    try {
      setSaving(true);

      if (isEdit) {
        await api.patch(`/holidays/${holiday.id}`, form);
      } else {
        await api.post("/holidays", form);
      }

      onClose();
      onSuccess?.();
    } finally {
      setSaving(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{isEdit ? "Edit Holiday" : "Add Holiday"}</DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          <Input
            placeholder="Holiday name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
          />

          <Input
            type="date"
            value={form.date}
            onChange={(e) => setForm({ ...form, date: e.target.value })}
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
