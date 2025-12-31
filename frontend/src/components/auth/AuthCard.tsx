"use client";
import { ReactNode } from "react";

export function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  return (
    <div className="w-full max-w-md rounded-xl bg-white p-6 shadow-md">
      <h1 className="text-2xl font-semibold text-center mb-1">{title}</h1>
      {subtitle && (
        <p className="text-sm text-gray-500 mb-4 text-center">{subtitle}</p>
      )}
      {children}
    </div>
  );
}
