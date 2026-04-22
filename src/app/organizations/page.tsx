"use client";
import React, { useEffect, useState } from "react";

interface Organization {
  id: string;
  name: string;
  description?: string;
}

export default function OrganizationsPage() {
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingOrg, setEditingOrg] = useState<Organization | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");

  // 🔹 Fetch organizations
  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("http://localhost:5271/api/Organizations");
        const data = await res.json();
        setOrganizations(data);
      } catch (error) {
        console.error("Error fetching organizations:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🔹 Create organization
  async function handleCreate() {
    const res = await fetch("http://localhost:5271/api/Organizations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, description }),
    });

    if (res.ok) {
      const newOrg = await res.json();
      setOrganizations([...organizations, newOrg]);
      resetForm();
    }
  }

  // 🔹 Update organization
  async function handleUpdate() {
    if (!editingOrg) return;

    const res = await fetch(`http://localhost:5271/api/Organizations/${editingOrg.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ id: editingOrg.id, name, description }),
    });

    if (res.ok) {
      const updated = await res.json();
      setOrganizations(
        organizations.map((o) => (o.id === updated.id ? updated : o))
      );
      resetForm();
    }
  }

  // 🔹 Delete organization
  async function handleDelete(id: string) {
    const res = await fetch(`http://localhost:5271/api/Organizations/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setOrganizations(organizations.filter((o) => o.id !== id));
    }
  }

  // 🔹 Reset form state
  function resetForm() {
    setIsModalOpen(false);
    setEditingOrg(null);
    setName("");
    setDescription("");
  }

  // 🔹 Handle edit click
  function handleEdit(org: Organization) {
    setEditingOrg(org);
    setName(org.name);
    setDescription(org.description || "");
    setIsModalOpen(true);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Organizations</h1>

      <button
        onClick={() => setIsModalOpen(true)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
      >
        + Create Organization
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
              {organizations.map((org) => (
                <tr key={org.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{org.id}</td>
                  <td className="px-4 py-2 font-medium">{org.name}</td>
                  <td className="px-4 py-2">{org.description || "-"}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(org)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(org.id)}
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
              {editingOrg ? "Edit Organization" : "Create Organization"}
            </h2>
            <input
              type="text"
              placeholder="Organization Name"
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
              onClick={editingOrg ? handleUpdate : handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
            >
              {editingOrg ? "Update" : "Save"}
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
