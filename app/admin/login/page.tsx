"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLogin() {
  const [password, setPassword] = useState("");
  const router = useRouter();

  const handleLogin = () => {
    // simple password check (you can change this)
    if (password === "Keikei@321") {
      localStorage.setItem("adminAuth", "true");
      router.push("/admin");
    } else {
      alert("Wrong password da 😅");
    }
  };

  return (
    <div className="h-screen flex items-center justify-center bg-gray-100">
      <div className="p-6 border rounded-lg shadow bg-white w-80">
        <h1 className="text-xl font-bold mb-4">Admin Login 🔐</h1>

        <input
          type="password"
          placeholder="Enter password"
          className="w-full border p-2 rounded mb-3"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          onClick={handleLogin}
          className="w-full bg-black text-white p-2 rounded"
        >
          Login
        </button>
      </div>
    </div>
  );
}