"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

import { Button } from "@/components/ui/Button";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Card, CardContent, CardHeader } from "@/components/ui/card";

import { EmployeeForm } from "@/components/dashboard/employees/EmployeeForm";
import { DocumentDropzone } from "@/components/dashboard/documents/DocumentDropzone";
import { DocumentList } from "@/components/dashboard/documents/DocumentList";

export default function EmployeeMePage() {
  const router = useRouter();
  const { user, role, loading } = useAuth();

  const [employee, setEmployee] = useState<any>(null);
  const [editOpen, setEditOpen] = useState(false);

  useEffect(() => {
    if (loading) return;

    if (!user) {
      router.replace("/dashboard");
      return;
    }

    if (role !== "EMPLOYEE") {
      router.replace("/dashboard/employee");
    }
  }, [loading, user, role, router]);

  async function loadProfile() {
    const res = await api.get("/employees/me");
    setEmployee(res.data);
  }

  useEffect(() => {
    if (!loading && role === "EMPLOYEE") {
      loadProfile();
    }
  }, [loading, role]);

  async function handleUpdate(data: any) {
    if (!employee) return;
    await api.patch(`/employees/${employee.id}`, data);
    await loadProfile();
  }

  if (loading || !employee) {
    return <div className="p-6">Loading profile...</div>;
  }

  const initial = employee.user.firstName?.charAt(0)?.toUpperCase() ?? "?";

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {}
      <Card>
        <CardContent className="flex flex-col items-center text-center p-6 space-y-4">
          <Avatar className="h-24 w-24">
            <AvatarFallback className="text-3xl font-semibold">
              {initial}
            </AvatarFallback>
          </Avatar>

          <div>
            <h1 className="text-2xl font-semibold">
              {employee.user.firstName} {employee.user.lastName}
            </h1>
            <p className="text-sm text-muted-foreground">
              {employee.designation || "Employee"}
            </p>
          </div>

          <Button variant="outline" onClick={() => setEditOpen(true)}>
            Edit Profile
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6 p-6 text-sm">
          <Detail label="Email" value={employee.user.email} />
          <Detail label="Employee ID" value={employee.employeeId} />
          <Detail label="Department" value={employee.department} />
          <Detail label="Designation" value={employee.designation} />
          <Detail label="Phone" value={employee.phone} />
          <Detail label="Location" value={employee.location} />
          <Detail
            label="Joining Date"
            value={
              employee.joiningDate
                ? new Date(employee.joiningDate).toLocaleDateString()
                : "-"
            }
          />
        </CardContent>
      </Card>

      
      <Card>
        <CardHeader>
          <h2 className="text-lg font-semibold">Documents</h2>
        </CardHeader>

        <CardContent className="space-y-6">
          
          <DocumentList employeeId={employee.id} />
          <DocumentDropzone employeeId={employee.id} onUploaded={loadProfile} />

        </CardContent>
      </Card>

     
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

function Detail({ label, value }: { label: string; value?: string }) {
  return (
    <div>
      <p className="text-muted-foreground">{label}</p>
      <p className="font-medium">{value || "-"}</p>
    </div>
  );
}
