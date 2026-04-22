"use client";
import React from "react";

interface SidebarProps {
  roleId: string;
}

export default function Sidebar({ roleId }: SidebarProps) {
  return (
    <nav className="p-4 bg-gray-100 h-full">
      <a href="/dashboard" className="block mb-2">Dashboard</a>

      {roleId === "Admin" && (
        <>
          <a href="/organizations" className="block mb-2">Organizations</a>
          <a href="/courses" className="block mb-2">Courses</a>
          <a href="/coursepricing" className="block mb-2">Course Pricing</a>
          <a href="/users" className="block mb-2">Users</a>
        </>
      )}

      {roleId === "Mentor" && (
        <a href="/courses" className="block mb-2">My Courses</a>
      )}

      {roleId === "Student" && (
        <a href="/enrollments" className="block mb-2">My Enrollments</a>
      )}
    </nav>
  );
}
