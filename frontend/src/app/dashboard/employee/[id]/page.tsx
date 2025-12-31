"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/Button";
import { EmployeeForm } from "@/components/dashboard/employees/EmployeeForm";

import { DocumentDropzone } from "@/components/dashboard/documents/DocumentDropzone";
import { DocumentList } from "@/components/dashboard/documents/DocumentList";

type Employee = {
  id: string;
  employeeId: string;
  designation?: string;
  department?: string;
  joiningDate?: string;
  phone?: string;
  location?: string;
  profileUrl?: string;
  user: {
    id: string;
    firstName: string;
    lastName?: string;
    email: string;
  };
};

export default function EmployeeProfilePage() {
  const params = useParams();
  const router = useRouter();
  const { user, role, loading } = useAuth();

  const employeeIdParam = params?.id as string;

  const [employee, setEmployee] = useState<Employee | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [fetching, setFetching] = useState(true);

  const canManage = role === "ADMIN" || role === "HR";

  async function loadEmployee() {
    const res = await api.get(`/employees/${employeeIdParam}`);

    if (role === "EMPLOYEE" && res.data.user.id !== user?.userId) {
      router.replace("/dashboard");
      return;
    }

    setEmployee(res.data);
  }

  useEffect(() => {
    if (loading) return;
    loadEmployee().finally(() => setFetching(false));
  }, [employeeIdParam, role, user, loading]);

  if (loading || fetching) return <p>Loading…</p>;
  if (!employee) return <p>Employee not found</p>;

  const initials =
    employee.user.firstName[0]?.toUpperCase() +
    (employee.user.lastName?.[0]?.toUpperCase() ?? "");

  async function handleUpdate(data: any) {
    if (!employee) return;

    await api.patch(`/employees/${employee.id}`, data);
    await loadEmployee();
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {}
      <Card>
        <CardHeader className="flex flex-col items-center gap-4">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-2xl font-semibold">
              {initials}
            </AvatarFallback>
          </Avatar>

          <div className="text-center">
            <h1 className="text-2xl font-semibold">
              {employee.user.firstName} {employee.user.lastName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {employee.designation || "—"}
            </p>
          </div>

          {(canManage || role === "EMPLOYEE") && (
            <Button variant="outline" onClick={() => setEditOpen(true)}>
              Edit Profile
            </Button>
          )}
        </CardHeader>

        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <Info label="Employee ID" value={employee.employeeId} />
          <Info label="Email" value={employee.user.email} />
          <Info label="Department" value={employee.department} />
          <Info label="Designation" value={employee.designation} />
          <Info
            label="Joining Date"
            value={
              employee.joiningDate
                ? new Date(employee.joiningDate).toDateString()
                : "—"
            }
          />
          <Info label="Phone" value={employee.phone} />
          <Info label="Location" value={employee.location} />
        </CardContent>
      </Card>

      {}

      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Documents</h2>
        </CardHeader>

        <CardContent className="space-y-6">
 
          <DocumentList employeeId={employee.id} />         

          {(canManage || role === "EMPLOYEE") && (
            <DocumentDropzone employeeId={employee.id} onUploaded={loadEmployee}/>
          )}

        </CardContent>
      </Card>

      {}
      <EmployeeForm
        open={editOpen}
        onClose={() => setEditOpen(false)}
        mode="edit"
        employee={employee}
        role={role!}
        onSubmit={handleUpdate}
      />
    </div>
  );
}

function Info({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "—"}</p>
    </div>
  );
}
