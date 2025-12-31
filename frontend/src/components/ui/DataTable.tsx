"use client";
import React from "react";

type Column<T> = {
  header: string;
  cell: (row: T) => React.ReactNode;
  className?: string;
};

type DataTableProps<T> = {
  data: T[];
  columns: Column<T>[];
  emptyText?: string;
};

export default function DataTable<T>({
  data,
  columns,
  emptyText = "No data found",
}: DataTableProps<T>) {
  return (
    <div className="bg-white rounded-lg shadow p-4">
      <table className="w-full border-collapse">
        <thead>
          <tr className="border-b text-left text-sm text-gray-600">
            {columns.map((col, idx) => (
              <th key={idx} className="py-2 px-3">
                {col.header}
              </th>
            ))}
          </tr>
        </thead>

        <tbody>
          {data.length === 0 ? (
            <tr>
              <td
                colSpan={columns.length}
                className="py-6 text-center text-sm text-gray-400"
              >
                {emptyText}
              </td>
            </tr>
          ) : (
            data.map((row, rowIdx) => (
              <tr
                key={rowIdx}
                className="border-b last:border-b-0 hover:bg-gray-50"
              >
                {columns.map((col, colIdx) => (
                  <td
                    key={colIdx}
                    className={`py-2 px-3 text-sm text-gray-700 ${col.className ?? ""}`}
                  >
                    {col.cell(row)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
