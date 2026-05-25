"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  orderBy,
  query,
} from "firebase/firestore";

export default function AdminPage() {
  const [reports, setReports] = useState<any[]>([]);

  const fetchReports = async () => {
    const q = query(collection(db, "reports"), orderBy("createdAt", "desc"));
    const snap = await getDocs(q);

    setReports(
      snap.docs.map((d) => ({
        id: d.id,
        ...d.data(),
      }))
    );
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const deleteReport = async (id: string) => {
    await deleteDoc(doc(db, "reports", id));
    setReports((prev) => prev.filter((r) => r.id !== id));
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Admin Panel 🛠</h1>

      <div className="space-y-3">
        {reports.map((r) => (
          <div
            key={r.id}
            className="border p-4 rounded flex justify-between items-center"
          >
            <div>
              <h2 className="font-bold">{r.title}</h2>
              <p className="text-sm text-gray-600">{r.description}</p>
            </div>

            <button
              onClick={() => deleteReport(r.id)}
              className="bg-red-600 text-white px-3 py-1 rounded"
            >
              Delete 🗑️
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}