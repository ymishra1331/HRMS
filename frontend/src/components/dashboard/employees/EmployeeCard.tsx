"use client";

import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

export function EmployeeCard({
  open,
  onClose,
  employee,
}: {
  open: boolean;
  onClose: () => void;
  employee: any;
}) {
  if (!employee) return null;

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Employee Details</DialogTitle>
        </DialogHeader>

        <div className="space-y-2 text-sm">
          <p>
            <b>Name:</b> {employee.user.firstName} {employee.user.lastName}
          </p>
          <p>
            <b>Email:</b> {employee.user.email}
          </p>
          <p>
            <b>ID:</b> {employee.employeeId}
          </p>
          <p>
            <b>Department:</b> {employee.department}
          </p>
          <p>
            <b>Phone:</b> {employee.phone}
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}
