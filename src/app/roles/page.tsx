"use client";
import React, { useEffect, useState } from "react";

interface Role {
  id: string;
  name: string;
  description?: string;
}

export default function RolesPage() {
  const [roles, setRoles] = useState<Role[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRole, setEditingRole] = useState<Role | null>(null);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // 🔹 Fetch roles
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("http://localhost:5271/api/Roles");
        setRoles(await res.json());
      } catch (error) {
        console.error("Error fetching roles:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🔹 Create role
  async function handleCreate() {
    const res = await fetch("http://localhost:5271/api/Roles", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });

    if (res.ok) {
      const newRole = await res.json();
      setRoles([...roles, newRole]);
      resetForm();
    }
  }

  // 🔹 Update role
  async function handleUpdate() {
    if (!editingRole) return;

    const res = await fetch(`http://localhost:5271/api/Roles/${editingRole.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingRole.id, name, description }),
    });

    if (res.ok) {
      const updated = await res.json();
      setRoles(roles.map((r) => (r.id === updated.id ? updated : r)));
      resetForm();
    }
  }

  // 🔹 Delete role
  async function handleDelete(id: string) {
    const res = await fetch(`http://localhost:5271/api/Roles/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setRoles(roles.filter((r) => r.id !== id));
    }
  }

  // 🔹 Reset form
  function resetForm() {
    setIsModalOpen(false);
    setEditingRole(null);
    setName("");
    setDescription("");
  }

  // 🔹 Handle edit
  function handleEdit(role: Role) {
    setEditingRole(role);
    setName(role.name);
    setDescription(role.description || "");
    setIsModalOpen(true);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Roles</h1>

      <button
        onClick={() => setIsModalOpen(true)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
      >
        + Create Role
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
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {roles.map((role) => (
                <tr key={role.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{role.id}</td>
                  <td className="px-4 py-2 font-medium">{role.name}</td>
                  <td className="px-4 py-2">{role.description || "-"}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(role)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(role.id)}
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
              {editingRole ? "Edit Role" : "Create Role"}
            </h2>
            <input
              type="text"
              placeholder="Role Name"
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
            <button
              onClick={editingRole ? handleUpdate : handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
            >
              {editingRole ? "Update" : "Save"}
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
