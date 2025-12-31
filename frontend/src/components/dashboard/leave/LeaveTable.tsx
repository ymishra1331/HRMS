"use client";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default function LeaveTable({
  data,
  onRowClick,
}: {
  data: any[];
  onRowClick: (leave: any) => void;
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Type</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>From</TableHead>
          <TableHead>To</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {data.map((l) => (
          <TableRow
            key={l.id}
            onClick={() => onRowClick(l)}
            className="cursor-pointer hover:bg-muted"
          >
            <TableCell>{l.type}</TableCell>
            <TableCell>{l.status}</TableCell>
            <TableCell>{new Date(l.startDate).toDateString()}</TableCell>
            <TableCell>{new Date(l.endDate).toDateString()}</TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
