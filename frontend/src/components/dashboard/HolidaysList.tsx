"use client";

import { useRouter } from "next/navigation";
import { Card, CardHeader, CardTitle, CardContent } from "@/components/ui/card";
import { CalendarDays } from "lucide-react";

type Holiday = {
  name: string;
  date: string;
};

export default function HolidaysCard({ holidays }: { holidays: Holiday[] }) {
  const router = useRouter();

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const upcoming = holidays
    .filter((h) => {
      const d = new Date(h.date);
      d.setHours(0, 0, 0, 0);
      return d >= today;
    })
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    .slice(0, 5);

  return (
    <Card
      onClick={() => router.push("/dashboard/holiday")}
      className="cursor-pointer hover:bg-muted/50 transition"
    >
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-base">Upcoming Holidays</CardTitle>
        <CalendarDays className="h-4 w-4 text-muted-foreground" />
      </CardHeader>

      <CardContent>
        {upcoming.length === 0 ? (
          <p className="text-sm text-muted-foreground">No upcoming holidays</p>
        ) : (
          <ul className="space-y-3">
            {upcoming.slice(0, 2).map((h) => (
              <li key={h.date} className="flex justify-between text-sm">
                <span className="font-medium">{h.name}</span>
                <span className="text-muted-foreground">
                  {new Date(h.date).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "short",
                  })}
                </span>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
