"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/Button";

export function NotificationCard({
  notification,
  canManage,
  onEdit,
  onDelete,
}: {
  notification: any;
  canManage: boolean;
  onEdit: () => void;
  onDelete: () => void;
}) {
  return (
    <Card className="shadow-sm">
      <CardContent className="p-6 space-y-2">
        <div className="flex justify-between">
          <h2 className="font-semibold text-lg">{notification.title}</h2>

          {canManage && (
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={onEdit}>
                Edit
              </Button>
              <Button variant="destructive" size="sm" onClick={onDelete}>
                Delete
              </Button>
            </div>
          )}
        </div>

        <p className="text-sm">{notification.message}</p>

        <p className="text-xs text-muted-foreground">
          {new Date(notification.createdAt).toLocaleString()}
        </p>
      </CardContent>
    </Card>
  );
}
