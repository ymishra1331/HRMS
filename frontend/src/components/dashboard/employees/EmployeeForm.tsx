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
import { Role } from "@/context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{6,}$/;

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

const URL_REGEX =
  /^(https?:\/\/)?([\w\-])+\.{1}([a-zA-Z]{2,63})([\/\w\-._~:?#[\]@!$&'()*+,;=]*)?$/;

type Props = {
  open: boolean;
  onClose: () => void;
  mode: "create" | "edit";
  employee?: any;
  role: Role;
  onSubmit: (data: any) => Promise<void>;
  onDelete?: (id: string) => Promise<void>;
};

const initialForm = {
  firstName: "",
  lastName: "",
  email: "",
  password: "",
  confirmPassword: "",
  employeeId: "",
  designation: "",
  department: "",
  joiningDate: "",
  phone: "",
  location: "",
  profileUrl: "",
};

export function EmployeeForm({
  open,
  onClose,
  mode,
  employee,
  role,
  onSubmit,
  onDelete,
}: Props) {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  function resetForm() {
    setForm(initialForm);
    setErrors({});
    setTouched({});
    setShowPassword(false);
    setShowConfirmPassword(false);
  }

  useEffect(() => {
    if (!open) {
      resetForm();
    }
  }, [open]);

  useEffect(() => {
    if (open && mode === "edit" && employee) {
      setForm({
        firstName: employee.user.firstName,
        lastName: employee.user.lastName ?? "",
        email: employee.user.email,
        password: "",
        confirmPassword: "",
        employeeId: employee.employeeId,
        designation: employee.designation ?? "",
        department: employee.department ?? "",
        joiningDate: employee.joiningDate?.split("T")[0] ?? "",
        phone: employee.phone ?? "",
        location: employee.location ?? "",
        profileUrl: employee.profileUrl ?? "",
      });
    }
  }, [open, mode, employee]);

  function validate(values = form) {
    const e: Record<string, string> = {};

    if (!values.firstName.trim()) e.firstName = "First name is required";

    if (!EMAIL_REGEX.test(values.email)) e.email = "Invalid email address";

    if (!values.employeeId.trim()) e.employeeId = "Employee ID is required";

    if (values.profileUrl && !URL_REGEX.test(values.profileUrl))
      e.profileUrl = "Invalid URL";

    if (mode === "create" || values.password) {
      if (!PASSWORD_REGEX.test(values.password))
        e.password = "Min 6 chars, 1 upper, 1 lower, 1 number & 1 special char";

      if (values.password !== values.confirmPassword)
        e.confirmPassword = "Passwords do not match";
    }

    return e;
  }

  function handleChange(field: string, value: string) {
    const updated = { ...form, [field]: value };
    setForm(updated);
    setErrors(validate(updated));
  }

  function isFormValid() {
    return Object.keys(validate()).length === 0;
  }

  async function handleSubmit() {
    const validationErrors = validate();
    setErrors(validationErrors);
    setTouched(Object.keys(form).reduce((a, k) => ({ ...a, [k]: true }), {}));

    if (Object.keys(validationErrors).length > 0) return;

    const payload: any = { ...form };

    if (!payload.password) {
      delete payload.password;
      delete payload.confirmPassword;
    }

    await onSubmit(payload);
    onClose();
  }

  async function handleDelete() {
    if (!employee || !onDelete) return;
    await onDelete(employee.id);
    onClose();
  }

  function fieldError(name: string) {
    return touched[name] && errors[name];
  }

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "create" ? "Add Employee" : "Edit Employee"}
          </DialogTitle>
        </DialogHeader>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Input
              placeholder="First Name *"
              value={form.firstName}
              onBlur={() => setTouched({ ...touched, firstName: true })}
              onChange={(e) => handleChange("firstName", e.target.value)}
            />
            {fieldError("firstName") && (
              <p className="text-sm text-red-500">{errors.firstName}</p>
            )}
          </div>

          <Input
            placeholder="Last Name"
            value={form.lastName}
            onChange={(e) => handleChange("lastName", e.target.value)}
          />

          <div>
            <Input
              placeholder="Email *"
              value={form.email}
              onBlur={() => setTouched({ ...touched, email: true })}
              onChange={(e) => handleChange("email", e.target.value)}
            />
            {fieldError("email") && (
              <p className="text-sm text-red-500">{errors.email}</p>
            )}
          </div>

          <div>
            <Input
              placeholder="Employee ID *"
              value={form.employeeId}
              onBlur={() => setTouched({ ...touched, employeeId: true })}
              onChange={(e) => handleChange("employeeId", e.target.value)}
            />
            {fieldError("employeeId") && (
              <p className="text-sm text-red-500">{errors.employeeId}</p>
            )}
          </div>

          <Input
            placeholder="Designation"
            value={form.designation}
            onChange={(e) => handleChange("designation", e.target.value)}
          />

          <Input
            placeholder="Department"
            value={form.department}
            onChange={(e) => handleChange("department", e.target.value)}
          />

          <Input
            type="date"
            value={form.joiningDate}
            onChange={(e) => handleChange("joiningDate", e.target.value)}
          />

          <div>
            <Input
              placeholder="Phone (India)"
              value={form.phone}
              onBlur={() => setTouched({ ...touched, phone: true })}
              onChange={(e) => handleChange("phone", e.target.value)}
            />
            {fieldError("phone") && (
              <p className="text-sm text-red-500">{errors.phone}</p>
            )}
          </div>

          <Input
            placeholder="Location"
            value={form.location}
            onChange={(e) => handleChange("location", e.target.value)}
          />

          <div>
            <Input
              placeholder="Profile URL"
              value={form.profileUrl}
              onBlur={() => setTouched({ ...touched, profileUrl: true })}
              onChange={(e) => handleChange("profileUrl", e.target.value)}
            />
            {fieldError("profileUrl") && (
              <p className="text-sm text-red-500">{errors.profileUrl}</p>
            )}
          </div>

          <div className="relative">
            <Input
              type={showPassword ? "text" : "password"}
              placeholder={
                mode === "edit" ? "New Password (optional)" : "Password *"
              }
              value={form.password}
              onChange={(e) => handleChange("password", e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-2.5"
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {errors.password && (
              <p className="text-sm text-red-500">{errors.password}</p>
            )}
          </div>

          <div className="relative">
            <Input
              type={showConfirmPassword ? "text" : "password"}
              placeholder="Confirm Password"
              value={form.confirmPassword}
              onChange={(e) => handleChange("confirmPassword", e.target.value)}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute right-3 top-2.5"
            >
              {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
            {errors.confirmPassword && (
              <p className="text-sm text-red-500">{errors.confirmPassword}</p>
            )}
          </div>
        </div>

        <div className="flex justify-between pt-6">
          {mode === "edit" && (role === "ADMIN" || role === "HR") && (
            <Button variant="destructive" onClick={handleDelete}>
              Delete Employee
            </Button>
          )}

          <div className="flex gap-2 ml-auto">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit} disabled={!isFormValid()}>
              {mode === "create" ? "Create" : "Update"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
