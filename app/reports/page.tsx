"use client";

import { useEffect, useState } from "react";
import { db } from "@/lib/firebase";
import {
  collection,
  getDocs,
  orderBy,
  query,
} from "firebase/firestore";

type Report = {
  id: string;
  title?: string;
  description?: string;
  school?: string;
  className?: string;
  section?: string;
  classroom?: string;
  district?: string;
  location?: string;
  photos?: string[];
};

export default function ReportsPage() {
  const [reports, setReports] = useState<Report[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  const fetchReports = async () => {
    try {
      const q = query(
        collection(db, "reports"),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const data = snapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[];

      setReports(data);
    } catch (err) {
      console.log(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-5xl mx-auto">

        <h1 className="text-3xl font-bold mb-6">
          📢 View Reports
        </h1>

        {loading ? (
          <p>Loading reports...</p>
        ) : reports.length === 0 ? (
          <div className="bg-white p-6 rounded-xl shadow">
            No reports found
          </div>
        ) : (
          <div className="space-y-4">

            {reports.map((r) => (
              <div
                key={r.id}
                className="bg-white border rounded-xl p-4 shadow-sm flex gap-4 items-start hover:shadow-md transition"
              >

                {/* IMAGE */}
                {r.photos &&
                  Array.isArray(r.photos) &&
                  r.photos.length > 0 && (
                    <img
                      src={r.photos[0]}
                      alt="Report"
                      onClick={() =>
                        setSelectedImage(r.photos?.[0] || null)
                      }
                      className="w-28 h-28 object-cover rounded-lg cursor-pointer flex-shrink-0"
                    />
                  )}

                {/* DETAILS */}
                <div className="flex-1 min-w-0">

                  {/* TITLE */}
                  <h2 className="text-lg font-bold text-gray-900 truncate">
                    {r.title || "No Title"}
                  </h2>

                  {/* DESCRIPTION */}
                  <p className="text-sm text-gray-700 mt-1 line-clamp-2">
                    {r.description || "No description"}
                  </p>

                  {/* DETAILS GRID */}
                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 mt-3 text-xs text-gray-600">

                    {r.school && (
                      <p>
                        🏫 <span className="font-medium">School:</span> {r.school}
                      </p>
                    )}

                    {r.className && (
                      <p>
                        📘 <span className="font-medium">Class:</span> {r.className}
                      </p>
                    )}

                    {r.section && (
                      <p>
                        👥 <span className="font-medium">Section:</span> {r.section}
                      </p>
                    )}

                    {r.classroom && (
                      <p>
                        🪑 <span className="font-medium">Classroom:</span> {r.classroom}
                      </p>
                    )}

                    {r.district && (
                      <p>
                        🌍 <span className="font-medium">District:</span> {r.district}
                      </p>
                    )}

                    {r.location && (
                      <p>
                        📍 <span className="font-medium">Location:</span> {r.location}
                      </p>
                    )}

                  </div>
                </div>
              </div>
            ))}

          </div>
        )}
      </div>

      {/* IMAGE PREVIEW */}
      {selectedImage && (
        <div
          onClick={() => setSelectedImage(null)}
          className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4"
        >
          <img
            src={selectedImage}
            alt="Preview"
            className="max-w-full max-h-[90vh] rounded-xl"
          />
        </div>
      )}
    </div>
  );
}