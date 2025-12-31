"use client";

import { useState, DragEvent, useRef } from "react";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/Button";

export function DocumentDropzone({
  employeeId,
  onUploaded,
}: {
  employeeId: string;
  onUploaded: () => void;
}) {
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  async function handleUpload(file: File) {
    const form = new FormData();
    form.append("file", file);
    form.append("fileType", file.type);

    setUploading(true);
    try {
      await api.post(`/employees/${employeeId}/documents`, form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      onUploaded();
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e: DragEvent<HTMLDivElement>) {
    e.preventDefault();
    setDragOver(false);

    const file = e.dataTransfer.files?.[0];
    if (file) handleUpload(file);
  }

  return (
    <div className="space-y-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDragOver(true);
        }}
        onDragLeave={() => setDragOver(false)}
        onDrop={onDrop}
        className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer ${
          dragOver ? "border-primary bg-primary/5" : "border-muted"
        }`}
        onClick={() => fileInputRef.current?.click()}
      >
        <p className="font-medium">Drag & drop a file here</p>
        <p className="text-sm text-muted-foreground">
          or click to choose a file
        </p>

        {/* Hidden file input */}
        <input
          ref={fileInputRef}
          type="file"
          className="hidden"
          onChange={(e) => {
            const file = e.target.files?.[0];
            if (file) handleUpload(file);
          }}
        />

        <Button
          className="mt-4"
          disabled={uploading}
          variant="outline"
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            fileInputRef.current?.click();
          }}
        >
          {uploading ? "Uploading..." : "Select File"}
        </Button>
      </div>
    </div>
  );
}
