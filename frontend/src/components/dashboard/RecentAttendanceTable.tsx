import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

type Attendance = {
  id: string;
  checkInAt: string;
  checkOutAt: string | null;
  status: string;
  durationMin?: number;
  employee?: {
    user: {
      firstName: string;
      lastName: string | null;
    };
  };
};

export default function RecentAttendanceTable({
  data,
  showEmployee,
}: {
  data: Attendance[];
  showEmployee: boolean;
}) {
  const getDuration = (durationMin?: number) => {
    if (durationMin == null) return "-";

    const hours = Math.floor(durationMin / 60);
    const minutes = durationMin % 60;

    return `${hours}h ${minutes}m`;
  };

  return (
    <Card>
      <CardHeader className="pb-3">
        <CardTitle className="text-sm font-medium">Recent Attendance</CardTitle>
      </CardHeader>

      <CardContent className="p-0">
        {data.length === 0 ? (
          <div className="p-4 text-sm text-muted-foreground">
            No attendance records found.
          </div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow>
                {[
                  showEmployee && <TableHead key="emp">Employee</TableHead>,
                  <TableHead key="date">Date</TableHead>,
                  <TableHead key="in">Check In</TableHead>,
                  <TableHead key="out">Check Out</TableHead>,
                  <TableHead key="dur">Work Duration</TableHead>,
                  <TableHead key="status">Status</TableHead>,
                ].filter(Boolean)}
              </TableRow>
            </TableHeader>

            <TableBody>
              {data.map((a) => (
                <TableRow key={a.id}>
                  {[
                    showEmployee && (
                      <TableCell key="emp">
                        {a.employee
                          ? `${a.employee.user.firstName} ${
                              a.employee.user.lastName ?? ""
                            }`
                          : "-"}
                      </TableCell>
                    ),
                    <TableCell key="date">
                      {new Date(a.checkInAt).toLocaleDateString()}
                    </TableCell>,
                    <TableCell key="in">
                      {new Date(a.checkInAt).toLocaleTimeString()}
                    </TableCell>,
                    <TableCell key="out">
                      {a.checkOutAt
                        ? new Date(a.checkOutAt).toLocaleTimeString()
                        : "-"}
                    </TableCell>,
                    <TableCell key="dur">
                      {getDuration(a.durationMin)}
                    </TableCell>,
                    <TableCell key="status">
                      <Badge variant="outline">{a.status}</Badge>
                    </TableCell>,
                  ].filter(Boolean)}
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
