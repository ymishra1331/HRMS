"use client";
import React from "react";

export default function ProfileCard({ user }: { user: any }) {
  return (
    <div className="bg-white rounded-lg shadow p-4 mb-6">
      <h3 className="text-sm text-gray-500 mb-2">Profile</h3>
      <div className="flex items-center gap-3">
        {user?.employee?.profileUrl ? (
          <img
            src={user.employee.profileUrl}
            alt="avatar"
            className="w-12 h-12 rounded-full object-cover"
          />
        ) : (
          <div className="w-12 h-12 rounded-full bg-gray-200 flex items-center justify-center text-gray-600">
            {(user?.firstName?.[0] ?? "U").toUpperCase()}
          </div>
        )}
        <div>
          <div className="font-medium">
            {user?.firstName} {user?.lastName}
          </div>
          <div className="text-sm text-gray-500">{user?.email}</div>
          <div className="text-xs text-gray-400 mt-1">
            {user?.employee?.designation ?? "-"}
          </div>
        </div>
      </div>
    </div>
  );
}
