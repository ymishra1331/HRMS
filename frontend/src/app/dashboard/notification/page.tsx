"use client";

import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/Button";

import { NotificationForm } from "@/components/dashboard/notifications/NotificationForm";
import { NotificationCard } from "@/components/dashboard/notifications/NotificationCard";

export default function NotificationPage() {
  const { user, role, loading } = useAuth();

  const canManage = role === "ADMIN" || role === "HR";

  const [notifications, setNotifications] = useState<any[]>([]);
  const [formOpen, setFormOpen] = useState(false);
  const [edit, setEdit] = useState<any>(null);

  async function load() {
    const res = await api.get("/notifications");
    setNotifications(res.data);
  }

  useEffect(() => {
    if (!loading) load();
  }, [loading]);

  async function handleCreate(data: any) {
    await api.post("/notifications", {
      ...data,
      createdBy: user?.userId,
    });

    setFormOpen(false);
    load();
  }

  async function handleUpdate(data: any) {
    if (!edit) return;

    await api.patch(`/notifications/${edit.id}`, data);
    setEdit(null);
    load();
  }

  async function handleDelete(id: string) {
    await api.delete(`/notifications/${id}`);
    load();
  }

  if (loading) return <p className="p-6">Loading...</p>;
  if (!user) return <p className="p-6">Not authenticated</p>;

  return (
    <div className="space-y-6">
      {}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-semibold">Notifications</h1>
          <p className="text-sm text-muted-foreground">
            Stay updated with important updates
          </p>
        </div>

        {canManage && (
          <Button onClick={() => setFormOpen(true)}>Create Notification</Button>
        )}
      </div>

      {}
      <div className="space-y-4">
        {notifications.length === 0 ? (
          <p className="text-muted-foreground">No notifications yet.</p>
        ) : (
          notifications.map((n) => (
            <NotificationCard
              key={n.id}
              notification={n}
              canManage={canManage}
              onEdit={() => setEdit(n)}
              onDelete={() => handleDelete(n.id)}
            />
          ))
        )}
      </div>

      {}
      <NotificationForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        mode="create"
        onSubmit={handleCreate}
      />

      {}
      {edit && (
        <NotificationForm
          open={!!edit}
          onClose={() => setEdit(null)}
          mode="edit"
          notification={edit}
          onSubmit={handleUpdate}
        />
      )}
    </div>
  );
}
