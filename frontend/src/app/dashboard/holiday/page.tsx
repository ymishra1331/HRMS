"use client";

import { useEffect, useMemo, useState } from "react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";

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

import { HolidayDialog } from "@/components/dashboard/holiday/HolidayDialog";

type Holiday = {
  id: string;
  name: string;
  date: string;
};

export default function HolidayPage() {
  const { role } = useAuth();
  const canManage = role === "ADMIN" || role === "HR";

  const [holidays, setHolidays] = useState<Holiday[]>([]);
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [selected, setSelected] = useState<Holiday | null>(null);

  const PAGE_SIZE = 5;

  async function loadHolidays() {
    const res = await api.get("/holidays");
    setHolidays(res.data);
  }

  useEffect(() => {
    loadHolidays();
  }, []);

  const filtered = useMemo(() => {
    return holidays.filter((h) =>
      h.name.toLowerCase().includes(search.toLowerCase()),
    );
  }, [holidays, search]);

  const totalPages = Math.ceil(filtered.length / PAGE_SIZE) || 1;

  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  async function handleDelete(id: string) {
    await api.delete(`/holidays/${id}`);
    loadHolidays();
  }

  return (
    <div className="space-y-6">
      <div className="rounded-xl border bg-background p-6 shadow-sm space-y-6">
        {}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight">Holidays</h1>
            <p className="text-sm text-muted-foreground">
              Company holiday calendar
            </p>
          </div>

          {canManage && (
            <Button
              onClick={() => {
                setSelected(null);
                setDialogOpen(true);
              }}
            >
              Add Holiday
            </Button>
          )}
        </div>

        {}
        <div className="flex items-center justify-between">
          <Input
            placeholder="Search holidays"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="max-w-sm"
          />
        </div>

        {}
        <div className="rounded-lg border overflow-hidden">
          <Table>
            <TableCaption>Holiday List</TableCaption>

            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="font-semibold">Name</TableHead>
                <TableHead className="font-semibold">Date</TableHead>
                {canManage && (
                  <TableHead className="font-semibold text-right">
                    Actions
                  </TableHead>
                )}
              </TableRow>
            </TableHeader>

            <TableBody>
              {paginated.length === 0 ? (
                <TableRow>
                  <TableCell
                    colSpan={canManage ? 3 : 2}
                    className="text-center py-10 text-muted-foreground"
                  >
                    No holidays found
                  </TableCell>
                </TableRow>
              ) : (
                paginated.map((h) => (
                  <TableRow
                    key={h.id}
                    className="hover:bg-muted/40 transition-colors"
                  >
                    <TableCell className="font-medium">{h.name}</TableCell>

                    <TableCell>{new Date(h.date).toDateString()}</TableCell>

                    {canManage && (
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setSelected(h);
                              setDialogOpen(true);
                            }}
                          >
                            Edit
                          </Button>

                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => handleDelete(h.id)}
                          >
                            Delete
                          </Button>
                        </div>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>

        {}
        <div className="flex items-center justify-end gap-2 pt-4 border-t">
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
      <HolidayDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        holiday={selected}
        onSuccess={loadHolidays}
      />
    </div>
  );
}
