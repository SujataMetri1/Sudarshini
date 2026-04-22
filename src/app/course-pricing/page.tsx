"use client";
import React, { useEffect, useState } from "react";

interface CoursePricing {
  id: string;
  organizationId: string;
  courseId: string;
  pricingModel: string;
  priceAmount: number;
  nClassesValue?: number;
  effectiveFrom: string;
  effectiveTo?: string | null;
  isCurrent: boolean;
}

interface Course {
  id: string;
  name: string;
}

interface Organization {
  id: string;
  name: string;
}

export default function CoursePricingPage() {
  const [pricing, setPricing] = useState<CoursePricing[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [organizations, setOrganizations] = useState<Organization[]>([]);
  const [loading, setLoading] = useState(true);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPricing, setEditingPricing] = useState<CoursePricing | null>(null);

  const [courseId, setCourseId] = useState("");
  const [organizationId, setOrganizationId] = useState("");
  const [pricingModel, setPricingModel] = useState("per_course");
  const [priceAmount, setPriceAmount] = useState(0);
  const [nClassesValue, setNClassesValue] = useState<number | undefined>(undefined);

  // 🔹 Fetch pricing + courses + organizations
  useEffect(() => {
    async function fetchData() {
      try {
        const [pricingRes, coursesRes, orgRes] = await Promise.all([
          fetch("http://localhost:5271/api/CoursePricing"),
          fetch("http://localhost:5271/api/Courses"),
          fetch("http://localhost:5271/api/Organizations"),
        ]);
        setPricing(await pricingRes.json());
        setCourses(await coursesRes.json());
        setOrganizations(await orgRes.json());
      } catch (error) {
        console.error("Error fetching course pricing:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // 🔹 Create pricing
  async function handleCreate() {
    const res = await fetch("http://localhost:5271/api/CoursePricing", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        organizationId,
        courseId,
        pricingModel,
        priceAmount,
        nClassesValue,
        effectiveFrom: new Date().toISOString(),
        effectiveTo: null,
        isCurrent: true,
      }),
    });

    if (res.ok) {
      const newPricing = await res.json();
      setPricing([...pricing, newPricing]);
      resetForm();
    }
  }

  // 🔹 Update pricing
  async function handleUpdate() {
    if (!editingPricing) return;

    const res = await fetch(`http://localhost:5271/api/CoursePricing/${editingPricing.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        id: editingPricing.id,
        organizationId,
        courseId,
        pricingModel,
        priceAmount,
        nClassesValue,
        effectiveFrom: editingPricing.effectiveFrom,
        effectiveTo: editingPricing.effectiveTo,
        isCurrent: true,
      }),
    });

    if (res.ok) {
      const updated = await res.json();
      setPricing(pricing.map((p) => (p.id === updated.id ? updated : p)));
      resetForm();
    }
  }

  // 🔹 Delete pricing
  async function handleDelete(id: string) {
    const res = await fetch(`http://localhost:5271/api/CoursePricing/${id}`, {
      method: "DELETE",
    });

    if (res.ok) {
      setPricing(pricing.filter((p) => p.id !== id));
    }
  }

  // 🔹 Reset form
  function resetForm() {
    setIsModalOpen(false);
    setEditingPricing(null);
    setCourseId("");
    setOrganizationId("");
    setPricingModel("per_course");
    setPriceAmount(0);
    setNClassesValue(undefined);
  }

  // 🔹 Handle edit
  function handleEdit(p: CoursePricing) {
    setEditingPricing(p);
    setCourseId(p.courseId);
    setOrganizationId(p.organizationId);
    setPricingModel(p.pricingModel);
    setPriceAmount(p.priceAmount);
    setNClassesValue(p.nClassesValue);
    setIsModalOpen(true);
  }

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Course Pricing</h1>

      <button
        onClick={() => setIsModalOpen(true)}
        className="mb-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
      >
        + Add Pricing
      </button>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full border border-gray-200 rounded-lg shadow-sm">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2 text-left">Course</th>
                <th className="px-4 py-2 text-left">Organization</th>
                <th className="px-4 py-2 text-left">Model</th>
                <th className="px-4 py-2 text-left">Price</th>
                <th className="px-4 py-2 text-left">Classes</th>
                <th className="px-4 py-2 text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {pricing.map((p) => (
                <tr key={p.id} className="border-t hover:bg-gray-50">
                  <td className="px-4 py-2">
                    {courses.find((c) => c.id === p.courseId)?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-2">
                    {organizations.find((o) => o.id === p.organizationId)?.name || "Unknown"}
                  </td>
                  <td className="px-4 py-2">{p.pricingModel}</td>
                  <td className="px-4 py-2">{p.priceAmount}</td>
                  <td className="px-4 py-2">{p.nClassesValue || "-"}</td>
                  <td className="px-4 py-2 flex gap-2">
                    <button
                      onClick={() => handleEdit(p)}
                      className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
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
              {editingPricing ? "Edit Pricing" : "Add Pricing"}
            </h2>
            <select
              value={courseId}
              onChange={(e) => setCourseId(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            >
              <option value="">Select Course</option>
              {courses.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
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
            <select
              value={pricingModel}
              onChange={(e) => setPricingModel(e.target.value)}
              className="w-full border rounded px-3 py-2 mb-3"
            >
              <option value="per_course">Per Course</option>
              <option value="per_month">Per Month</option>
              <option value="per_class">Per Class</option>
            </select>
            <input
              type="number"
              placeholder="Price Amount"
              value={priceAmount}
              onChange={(e) => setPriceAmount(Number(e.target.value))}
              className="w-full border rounded px-3 py-2 mb-3"
            />
            <input
              type="number"
              placeholder="Number of Classes"
              value={nClassesValue || ""}
              onChange={(e) => setNClassesValue(Number(e.target.value))}
              className="w-full border rounded px-3 py-2 mb-3"
            />
                        <button
              onClick={editingPricing ? handleUpdate : handleCreate}
              className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2 px-4 rounded"
            >
              {editingPricing ? "Update" : "Save"}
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

