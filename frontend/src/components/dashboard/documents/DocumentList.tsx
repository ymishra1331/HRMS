"use client";

import Link from "next/link";
import { api } from "@/lib/api-client";
import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";

export function DocumentList({ employeeId }: { employeeId: string }) {
  const [docs, setDocs] = useState<any[]>([]);

  async function loadDocs() {
    const res = await api.get(`/employees/${employeeId}/documents`);
    setDocs(res.data);
  }

  useEffect(() => {
    loadDocs();
  }, [employeeId]);

  return (
    <Card>
      <CardContent className="p-6 space-y-3">
        <h3 className="font-semibold text-lg">Uploaded Documents</h3>

        {docs.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No documents uploaded yet.
          </p>
        ) : (
          docs.map((d) => (
            <div key={d.id} className="text-sm">
              <Link
                href={d.fileUrl}
                target="_blank"
                className="text-primary underline"
              >
                {d.fileUrl.split("/").pop()}
              </Link>
              <div className="text-muted-foreground text-xs">
                {new Date(d.uploadedAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </CardContent>
    </Card>
  );
}
