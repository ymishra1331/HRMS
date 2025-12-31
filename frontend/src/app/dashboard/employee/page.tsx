"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api-client";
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
import { EmployeeForm } from "@/components/dashboard/employees/EmployeeForm";
import { EmployeeCard } from "@/components/dashboard/employees/EmployeeCard";
import { useAuth } from "@/context/AuthContext";

export default function EmployeesPage() {
  const router = useRouter();
  const { role } = useAuth();
  const canManage = role === "ADMIN" || role === "HR";

  const [employees, setEmployees] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<any>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [formMode, setFormMode] = useState<"create" | "edit">("create");
  const [cardOpen, setCardOpen] = useState(false);

  const [page, setPage] = useState(1);
  const PAGE_SIZE = 5;

  async function loadEmployees() {
    const res = await api.get("/employees");
    setEmployees(res.data);
  }

  useEffect(() => {
    loadEmployees();
  }, []);

  async function handleCreate(data: any) {
    await api.post("/employees", data);
    loadEmployees();
  }

  async function handleUpdate(data: any) {
    await api.patch(`/employees/${selected.id}`, data);
    loadEmployees();
  }

  async function handleDelete(id: string) {
    await api.delete(`/employees/${id}`);
    loadEmployees();
  }

  const filtered = useMemo(() => {
    return employees.filter((e) =>
      `${e.user.firstName} ${e.user.lastName}`
        .toLowerCase()
        .includes(search.toLowerCase()),
    );
  }, [employees, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-background p-6 shadow-sm space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Employees</h1>
            <p className="text-sm text-muted-foreground">Employee directory</p>
          </div>

          {canManage && (
            <Button
              onClick={() => {
                setFormMode("create");
                setSelected(null);
                setFormOpen(true);
              }}
            >
              Add Employee
            </Button>
          )}
        </div>

        {}
        <Input
          placeholder="Search employees"
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="max-w-sm"
        />

        {}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableCaption>Employee List</TableCaption>

            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Employee ID</TableHead>
                <TableHead>Email</TableHead>
                <TableHead>Department</TableHead>
                {canManage && (
                  <TableHead className="text-right">Actions</TableHead>
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 5 : 4}
                    className="text-center py-10 text-muted-foreground"
                  >
                    No employees found
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((emp) => (
                  <TableRow
                    key={emp.id}
                    className="cursor-pointer hover:bg-muted/40 transition-colors"
                    onClick={() => {
                      if (canManage) {
                        router.push(`/dashboard/employee/${emp.id}`);
                      } else {
                        setSelected(emp);
                        setCardOpen(true);
                      }
                    }}
                  >
                    <TableCell className="font-medium">
                      {emp.user.firstName} {emp.user.lastName}
                    </TableCell>
                    <TableCell>{emp.employeeId}</TableCell>
                    <TableCell>{emp.user.email}</TableCell>
                    <TableCell>{emp.department}</TableCell>

                    {canManage && (
                      <TableCell
                        className="text-right"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setSelected(emp);
                            setFormMode("edit");
                            setFormOpen(true);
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
        <div className="flex justify-end gap-2 pt-4 border-t">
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
      <EmployeeForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        mode={formMode}
        employee={selected}
        role={role!}
        onSubmit={formMode === "create" ? handleCreate : handleUpdate}
        onDelete={handleDelete}
      />

      {}
      <EmployeeCard
        open={cardOpen}
        onClose={() => setCardOpen(false)}
        employee={selected}
      />
    </div>
  );
}
