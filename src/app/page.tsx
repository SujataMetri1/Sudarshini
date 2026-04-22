"use client";
import Link from "next/link";

export default function HomePage() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-gray-50">
      <h1 className="text-4xl font-bold mb-4">Welcome to My LMS</h1>
      <p className="text-lg text-gray-600 mb-6">
        A modern platform for managing courses, mentors, and students.
      </p>

      <div className="flex gap-4">
        <Link
          href="/login"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Login
        </Link>
        <Link
          href="/dashboard"
          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
        >
          Go to Dashboard
        </Link>
      </div>
    </div>
  );
}
