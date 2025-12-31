"use client";
import React from "react";

type Props = {
  title: string;
  value: string | number;
  subtitle?: string;
  onClick?: () => void;
};

export default function StatCard({ title, value, subtitle, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className="p-4 bg-white rounded-lg shadow  hover:shadow-md transition cursor-default"
      role="button"
    >
      <div className="text-sm text-gray-500 mb-1">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
      {subtitle && <div className="text-xs text-gray-400 mt-2">{subtitle}</div>}
    </div>
  );
}
