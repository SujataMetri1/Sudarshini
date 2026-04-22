"use client";
import React, { useEffect, useState } from "react";

interface User {
  id: string;
  name: string;
  email: string;
  roleId: string;
  organizationId: string;
}

interface Role {
  id: string;
  name: string;
}

interface Organization {
  id: string;
  name: string;
}

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [roles, setRoles] = useState<Role[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [roleId, setRoleId] = useState("");
  const [organizationId, setOrganizationId] = useState("");

  // 🔹 Fetch users + roles + organizations
  useEffect(() => {
    async function fetchData() {
      try {
        const [usersRes, rolesRes, orgRes] = await Promise.all([
          fetch("http://localhost:5271/api/Users"),
          fetch("http://localhost:5271/api/Roles"),
          fetch("http://localhost:5271/api/Organizations"),
        ]);
        setUsers(await usersRes.json());
        setRoles(await rolesRes.json());
        setOrganizations(await orgRes.json());
      } catch (error) {
        console.error("Error fetching users:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🔹 Create user
  async function handleCreate() {
    const res = await fetch("http://localhost:5271/api/Users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, roleId, organizationId }),
    });

    if (res.ok) {
      const newUser = await res.json();
      setUsers([...users, newUser]);
      resetForm();
    }
  }

  // 🔹 Update user
  async function handleUpdate() {
    if (!editingUser) return;

    const res = await fetch(`http://localhost:5271/api/Users/${editingUser.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingUser.id,
        name,
        email,
        roleId,
        organizationId,
      }),
    });

    if (res.ok) {
      const updated = await res.json();
      setUsers(users.map((u) => (u.id === updated.id ? updated : u)));
      resetForm();
    }
  }

  // 🔹 Delete user
  async function handleDelete(id: string) {
    const res = await fetch(`http://localhost:5271/api/Users/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setUsers(users.filter((u) => u.id !== id));
    }
  }

  // 🔹 Reset form
  function resetForm() {
    setIsModalOpen(false);
    setEditingUser(null);
    setName("");
    setEmail("");
    setRoleId("");
    setOrganizationId("");
  }

  // 🔹 Handle edit
  function handleEdit(user: User) {
    setEditingUser(user);
    setName(user.name);
    setEmail(user.email);
    setRoleId(user.roleId);
    setOrganizationId(user.organizationId);
    setIsModalOpen(true);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Users</h1>

      <button
        onClick={() => setIsModalOpen(true)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
      >
        + Create User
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
                <th className="px-4 py-2 text-left">Email</th>
                <th className="px-4 py-2 text-left">Role</th>
                <th className="px-4 py-2 text-left">Organization</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user) => (
                <tr key={user.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">{user.id}</td>
                  <td className="px-4 py-2 font-medium">{user.name}</td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">
                    {roles.find((r) => r.id === user.roleId)?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-2">
                    {organizations.find((o) => o.id === user.organizationId)?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(user)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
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
              {editingUser ? "Edit User" : "Create User"}
            </h2>
            <input
              type="text"
              placeholder="User Name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <select
              value={roleId}
              onChange={(e) => setRoleId(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            >
              <option value="">Select Role</option>
              {roles.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
            <select
              value={organizationId}
              onChange={(e) => setOrganizationId(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            >
              <option value="">Select Organization</option>
              {organizations.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.name}
                </option>
              ))}
            </select>
            <button
              onClick={editingUser ? handleUpdate : handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
            >
              {editingUser ? "Update" : "Save"}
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
