"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { db } from "@/lib/firebase";
import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy,
} from "firebase/firestore";

type ReportStatus = "Pending" | "Verified" | "Resolved";

type Report = {
  id: string;
  school: string;
  district: string;
  classroom: string;
  description: string;
  status: ReportStatus;
  createdAt: string;
  photos: string[];
};

export default function SafeBenchTN() {
  const [form, setForm] = useState({
    schoolName: "",
    district: "",
    classroom: "",
    description: "",
    photos: [] as File[],
  });

  const [selectedDistrict, setSelectedDistrict] = useState("");
  const [reports, setReports] = useState<Report[]>([]);

  const districts = [
    "Chennai",
    "Salem",
    "Madurai",
    "Coimbatore",
    "Tiruchirappalli",
    "Villupuram",
    "Cuddalore",
    "Tirunelveli",
    "Others",
  ];

  const totalReports = reports.length;

  const districtsCovered = useMemo(() => {
    return new Set(reports.map((r) => r.district)).size;
  }, [reports]);

  const verifiedReports = reports.filter(
    (r) => r.status === "Verified"
  ).length;

  const pendingReports = reports.filter(
    (r) => r.status === "Pending"
  ).length;
  
  useEffect(() => {
  const fetchReports = async () => {
    try {
      const q = query(
        collection(db, "reports"),
        orderBy("createdAt", "desc")
      );

      const querySnapshot = await getDocs(q);

      const fetchedReports: Report[] = querySnapshot.docs.map((doc) => ({
        id: doc.id,
        ...doc.data(),
      })) as Report[];

      setReports(fetchedReports);
    } catch (error) {
      console.error("Error fetching reports:", error);
    }
  };

  fetchReports();
}, []);

  const filteredReports =
    selectedDistrict === ""
      ? reports
      : reports.filter((r) => r.district === selectedDistrict);

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;

    if (files) {
      setForm({
        ...form,
        photos: Array.from(files),
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (!form.schoolName.trim() || !form.district.trim()) {
        alert("Please enter school name and district.");
        return;
      }

      const uploadedImageUrls: string[] = [];

      for (const photo of form.photos) {
        const formData = new FormData();

        formData.append("file", photo);
        formData.append("upload_preset", "safebench_uploads");

        const response = await fetch(
          "https://api.cloudinary.com/v1_1/dodpylk8u/image/upload",
          {
            method: "POST",
            body: formData,
          }
        );

        const data = await response.json();

        uploadedImageUrls.push(data.secure_url);
      }

      await addDoc(collection(db, "reports"), {
        school: form.schoolName,
        district: form.district,
        classroom: form.classroom,
        description: form.description,
        photos: uploadedImageUrls,
        status: "Pending",
        createdAt: new Date().toISOString(),
      });

setForm({
  schoolName: "",
  district: "",
  classroom: "",
  description: "",
  photos: [],
});

alert("Report submitted successfully.");

window.location.reload();
    } catch (error) {
      console.error(error);
      alert("Error submitting report.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 text-gray-900">
      {/* Hero Section */}
      <section className="bg-white shadow-sm border-b">
        <div className="max-w-6xl mx-auto px-6 py-16 text-center">
          <h1 className="text-5xl font-bold tracking-tight mb-4">
            SafeBench TN
          </h1>

          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            A student-led awareness initiative to document damaged classroom
            benches and desks in government schools across Tamil Nadu.
          </p>

          <div className="mt-8 flex flex-wrap gap-4 justify-center">
            <a
              href="#report-section"
              className="px-6 py-3 rounded-2xl bg-black text-white font-medium shadow-md hover:scale-105 transition inline-block"
            >
              Report a Classroom
            </a>

            <Link
              href="/reports"
              className="px-6 py-3 rounded-2xl border bg-white font-medium shadow-sm hover:bg-gray-50 transition inline-block"
            >
              View Reports
            </Link>
          </div>
        </div>
      </section>

      {/* Mission Section */}
      <section className="max-w-6xl mx-auto px-6 py-14">
        <div className="grid md:grid-cols-2 gap-8">
          <div className="bg-white rounded-3xl p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-4">
              Our Mission
            </h2>

            <p className="text-gray-600 leading-7">
              This project aims to respectfully document classroom
              furniture conditions in schools across Tamil Nadu and
              encourage safer, cleaner, and more comfortable learning
              environments for students.
            </p>
          </div>

          <div className="bg-white rounded-3xl p-8 shadow-sm">
            <h2 className="text-2xl font-semibold mb-4">
              Important Note
            </h2>

            <p className="text-gray-600 leading-7">
              This platform is not intended to insult schools,
              teachers, or government institutions. The purpose is
              only to raise awareness and support constructive
              improvement through verified reports.
            </p>
          </div>
        </div>
      </section>

      {/* Dashboard Stats */}
      <section className="max-w-6xl mx-auto px-6 py-10">
        <div className="bg-white rounded-3xl p-6 shadow-sm border">
          <h3 className="text-xl font-semibold mb-4 text-center">
            Dashboard Stats
          </h3>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gray-50 p-4 rounded-xl text-center">
              <span className="block text-3xl font-bold">
                {totalReports}
              </span>

              <span className="text-sm text-gray-600">
                Total Reports
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-center">
              <span className="block text-3xl font-bold">
                {districtsCovered}
              </span>

              <span className="text-sm text-gray-600">
                Districts Covered
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-center">
              <span className="block text-3xl font-bold">
                {verifiedReports}
              </span>

              <span className="text-sm text-gray-600">
                Verified Reports
              </span>
            </div>

            <div className="bg-gray-50 p-4 rounded-xl text-center">
              <span className="block text-3xl font-bold">
                {pendingReports}
              </span>

              <span className="text-sm text-gray-600">
                Pending Reports
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Reporting Form */}
      <section
        id="report-section"
        className="max-w-4xl mx-auto px-6 pb-16"
      >
        <div className="bg-white rounded-3xl p-8 shadow-sm">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Submit a Report
          </h2>

          <form onSubmit={handleSubmit} className="grid gap-5">
            <input
              type="text"
              name="schoolName"
              placeholder="School Name"
              value={form.schoolName}
              onChange={handleInputChange}
              className="border rounded-2xl px-4 py-3 w-full"
            />

            <input
              type="text"
              name="district"
              placeholder="District"
              value={form.district}
              onChange={handleInputChange}
              className="border rounded-2xl px-4 py-3 w-full"
            />

            <input
              type="text"
              name="classroom"
              placeholder="Classroom / Standard (Optional)"
              value={form.classroom}
              onChange={handleInputChange}
              className="border rounded-2xl px-4 py-3 w-full"
            />

            <textarea
              name="description"
              placeholder="Describe the issue respectfully..."
              rows={5}
              value={form.description}
              onChange={handleInputChange}
              className="border rounded-2xl px-4 py-3 w-full"
            />

            <div className="border-2 border-dashed rounded-2xl p-6 text-center text-gray-500 hover:bg-gray-50 transition">
              <input
                type="file"
                accept="image/*"
                multiple
                className="hidden"
                id="photo-upload"
                onChange={handleFileChange}
              />

              <label
                htmlFor="photo-upload"
                className="block cursor-pointer"
              >
                📸 Upload Classroom Photos
              </label>

              {form.photos.length > 0 && (
                <p className="text-xs text-gray-500 mt-2">
                  Selected {form.photos.length} image(s)
                </p>
              )}
            </div>

            <button
              type="submit"
              className="bg-black text-white py-3 rounded-2xl font-medium hover:scale-[1.02] transition w-full"
            >
              Submit Report
            </button>
          </form>
        </div>
      </section>

      {/* District Filter */}
      <section className="max-w-6xl mx-auto px-6 py-6">
        <div className="flex flex-wrap gap-4 items-center justify-center">
          <label className="text-sm text-gray-600">
            Filter by district:
          </label>

          <select
            value={selectedDistrict}
            onChange={(e) =>
              setSelectedDistrict(e.target.value)
            }
            className="border rounded-xl px-3 py-1 text-sm"
          >
            <option value="">All districts</option>

            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Latest Reports */}
      <section className="bg-white border-t">
        <div className="max-w-6xl mx-auto px-6 py-14">
          <h2 className="text-3xl font-bold mb-10 text-center">
            Latest Reports
          </h2>

          {filteredReports.length === 0 ? (
            <p className="text-center text-gray-500">
              No reports submitted yet.
            </p>
          ) : (
            <div className="grid md:grid-cols-3 gap-6">
              {filteredReports.slice(0, 3).map((report) => (
                <div
                  key={report.id}
                  className="rounded-3xl border bg-gray-50 overflow-hidden shadow-sm hover:shadow-md transition"
                >
                <img
                  src={report.photos?.[0]}
                    alt="Classroom"
                      className="h-48 w-full object-cover"
/>

                  <div className="p-5">
                    <div className="flex justify-between items-start gap-2 mb-1">
                      <h3 className="font-semibold text-lg truncate">
                        {report.school}
                      </h3>

                      <span className="text-xs px-2 py-1 rounded-full font-medium bg-yellow-100 text-yellow-800">
                        {report.status}
                      </span>
                    </div>

                    <p className="text-sm text-gray-600 leading-6">
                      {report.description}
                    </p>

                    <p className="text-xs text-gray-500 mt-2">
                      {report.district} •{" "}
                      {new Date(
                        report.createdAt
                      ).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Safety & Policy Section */}
      <section className="max-w-6xl mx-auto px-6 pb-16">
        <div className="bg-white rounded-3xl p-8 shadow-sm border">
          <h2 className="text-3xl font-bold mb-8 text-center">
            Safety, Privacy and Platform Policy
          </h2>

          <div className="grid gap-8 text-gray-700 leading-7">
            <div>
              <h3 className="text-xl font-semibold mb-2">Privacy Notice</h3>
              <p>
                Please avoid uploading images containing identifiable student
                faces, ID cards, phone numbers, or personal information.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Verification Statement
              </h3>
              <p>
                Submitted reports may be reviewed before being publicly
                displayed in order to reduce spam, misinformation, or
                misleading submissions.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Anti-Harassment Statement
              </h3>
              <p>
                The purpose of this platform is awareness and improvement only.
                Harassment, defamation, abuse, or targeting of individuals is
                strictly prohibited.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">Disclaimer</h3>
              <p>
                This is an independent student-led awareness initiative and is
                not officially affiliated with the Government of Tamil Nadu or
                any educational institution.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Purpose of Collected Reports
              </h3>
              <p>
                The reports and classroom infrastructure evidence collected
                through this platform are intended to respectfully raise
                awareness and support communication with relevant educational
                and government authorities regarding classroom furniture
                conditions in schools across Tamil Nadu.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Submission Clarification
              </h3>
              <p>
                Submission of a report on this platform does not guarantee
                official government action. The purpose of this initiative is
                documentation, awareness, and constructive representation of
                student concerns.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Cooperation Statement
              </h3>
              <p>
                SafeBench TN supports respectful cooperation between students,
                schools, communities, and authorities to improve classroom
                infrastructure across Tamil Nadu.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">No False Reports</h3>
              <p>
                False, misleading, edited, or intentionally harmful submissions
                are strictly prohibited and may be removed from the platform.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                User Responsibility Statement
              </h3>
              <p>
                Users are responsible for ensuring that submitted content is
                accurate, respectful, and does not violate privacy or safety
                guidelines.
              </p>
            </div>

            <div>
              <h3 className="text-xl font-semibold mb-2">
                Evidence and Submission Policy
              </h3>
              <p>
                Uploaded photos and reports are submitted voluntarily by users
                for awareness and documentation purposes. Reports may be
                reviewed before public display. Users are requested to upload
                only genuine classroom infrastructure images and avoid sharing
                personal or sensitive information.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="text-center py-8 text-sm text-gray-500">
        SafeBench TN • Student-led awareness initiative for better classroom
        infrastructure.
      </footer>
    </div>
  );
}