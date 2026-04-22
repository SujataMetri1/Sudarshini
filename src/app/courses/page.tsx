"use client";
import React, { useEffect, useState } from "react";

interface Course {
  id: string;
  name: string;
  description?: string;
  organizationId: string;
}

interface Organization {
  id: string;
  name: string;
}

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState<Course | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [organizationId, setOrganizationId] = useState("");

  // 🔹 Fetch courses + organizations
  useEffect(() => {
    async function fetchData() {
      try {
        const [coursesRes, orgRes] = await Promise.all([
          fetch("http://localhost:5271/api/Courses"),
          fetch("http://localhost:5271/api/Organizations"),
        ]);
        const coursesData = await coursesRes.json();
        const orgData = await orgRes.json();
        setCourses(coursesData);
        setOrganizations(orgData);
      } catch (error) {
        console.error("Error fetching courses:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🔹 Create course
  async function handleCreate() {
    const res = await fetch("http://localhost:5271/api/Courses", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description, organizationId }),
    });

    if (res.ok) {
      const newCourse = await res.json();
      setCourses([...courses, newCourse]);
      resetForm();
    }
  }

  // 🔹 Update course
  async function handleUpdate() {
    if (!editingCourse) return;

    const res = await fetch(`http://localhost:5271/api/Courses/${editingCourse.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingCourse.id,
        name,
        description,
        organizationId,
      }),
    });

    if (res.ok) {
      const updated = await res.json();
      setCourses(courses.map((c) => (c.id === updated.id ? updated : c)));
      resetForm();
    }
  }

  // 🔹 Delete course
  async function handleDelete(id: string) {
    const res = await fetch(`http://localhost:5271/api/Courses/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setCourses(courses.filter((c) => c.id !== id));
    }
  }

  // 🔹 Reset form state
  function resetForm() {
    setIsModalOpen(false);
    setEditingCourse(null);
    setName("");
    setDescription("");
    setOrganizationId("");
  }

  // 🔹 Handle edit click
  function handleEdit(course: Course) {
    setEditingCourse(course);
    setName(course.name);
    setDescription(course.description || "");
    setOrganizationId(course.organizationId);
    setIsModalOpen(true);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Courses</h1>

      <button
        onClick={() => setIsModalOpen(true)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
      >
        + Create Course
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg shadow-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">ID</th>
                <th className="px-4 py-2 text-left">Name</th>
                <th className="px-4 py-2 text-left">Description</th>
                <th className="px-4 py-2 text-left">Organization</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {courses.map((course) => (
                <tr key={course.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{course.id}</td>
                  <td className="px-4 py-2 font-medium">{course.name}</td>
                  <td className="px-4 py-2">{course.description || "-"}</td>
                  <td className="px-4 py-2">
                    {organizations.find((o) => o.id === course.organizationId)?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(course)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(course.id)}
                      className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* 🔹 Modal for Create/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-40 z-50">
          <div className="bg-white rounded-lg shadow-lg w-full max-w-md p-6">
            <h2 className="text-xl font-bold mb-4">
              {editingCourse ? "Edit Course" : "Create Course"}
            </h2>
            <input
              type="text"
              placeholder="Course Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <textarea
              placeholder="Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <select
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            >
              <option value="">Select Organization</option>
              {organizations.map((org) => (
                <option key={org.id} value={org.id}>
                  {org.name}
                </option>
              ))}
            </select>
            <button
              onClick={editingCourse ? handleUpdate : handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
            >
              {editingCourse ? "Update" : "Save"}
            </button>
            <button
              onClick={resetForm}
              className="mt-2 w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-semibold py-2 px-4 rounded"
            >
              Cancel
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
