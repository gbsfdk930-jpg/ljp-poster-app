"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";

type Leader = {
  id: number;
  name: string;
  position: string;
  photo: string;
};

export default function AdminPage() {
  const [logo, setLogo] = useState("/assets/logo/ljp-logo.png");

  const [leaders, setLeaders] = useState<Leader[]>([]);

  const [leaderName, setLeaderName] = useState("");
  const [leaderPosition, setLeaderPosition] = useState("");
  const [leaderPhoto, setLeaderPhoto] = useState("");

  useEffect(() => {
    const savedLeaders = localStorage.getItem("leaders");

    if (savedLeaders) {
      try {
        setLeaders(JSON.parse(savedLeaders));
      } catch {
        setLeaders([]);
      }
    }
  }, []);

  function handleLogo(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (file) {
      setLogo(URL.createObjectURL(file));
    }
  }

  function handleLeaderPhoto(
    e: React.ChangeEvent<HTMLInputElement>
  ) {
    const file = e.target.files?.[0];

    if (!file) return;

    const reader = new FileReader();

    reader.onload = () => {
      setLeaderPhoto(reader.result as string);
    };

    reader.readAsDataURL(file);
  }

  function saveLeader() {
    if (!leaderName.trim()) {
      alert("Please enter leader name.");
      return;
    }

    if (!leaderPosition.trim()) {
      alert("Please enter leader position.");
      return;
    }

    if (!leaderPhoto) {
      alert("Please select leader photo.");
      return;
    }

    const newLeader: Leader = {
      id: Date.now(),
      name: leaderName.trim(),
      position: leaderPosition.trim(),
      photo: leaderPhoto,
    };

    const updatedLeaders = [
      ...leaders,
      newLeader,
    ];

    setLeaders(updatedLeaders);

    localStorage.setItem(
      "leaders",
      JSON.stringify(updatedLeaders)
    );

    setLeaderName("");
    setLeaderPosition("");
    setLeaderPhoto("");

    alert("Leader saved successfully!");
  }

  function deleteLeader(id: number) {
    const updatedLeaders = leaders.filter(
      (leader) => leader.id !== id
    );

    setLeaders(updatedLeaders);

    localStorage.setItem(
      "leaders",
      JSON.stringify(updatedLeaders)
    );
  }

  return (
    <div className="flex min-h-screen bg-gray-100">

      <Sidebar />

      <main className="flex-1 p-8">

        <h1 className="text-4xl font-bold text-red-600 mb-8">
          Multi-Party Admin Panel
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">

          {/* LOGO MANAGER */}

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-2xl font-bold mb-4">
              🏷 Logo Manager
            </h2>

            <div className="flex justify-center mb-4">

              <Image
                src={logo}
                alt="Logo"
                width={120}
                height={120}
                className="rounded-full border object-contain"
              />

            </div>

            <input
              type="file"
              accept="image/*"
              onChange={handleLogo}
              className="w-full"
            />

          </div>


          {/* LEADER MANAGER */}

          <div className="bg-white rounded-2xl shadow-lg p-6 md:col-span-2">

            <h2 className="text-2xl font-bold mb-5">
              👥 Leader Management
            </h2>

            <div className="grid md:grid-cols-2 gap-4">

              <input
                type="text"
                placeholder="Leader Name"
                value={leaderName}
                onChange={(e) =>
                  setLeaderName(e.target.value)
                }
                className="border p-3 rounded-lg w-full"
              />

              <input
                type="text"
                placeholder="Position e.g. President"
                value={leaderPosition}
                onChange={(e) =>
                  setLeaderPosition(e.target.value)
                }
                className="border p-3 rounded-lg w-full"
              />

            </div>

            <div className="mt-4">

              <label className="block font-semibold mb-2">
                Leader Photo
              </label>

              <input
                type="file"
                accept="image/*"
                onChange={handleLeaderPhoto}
                className="w-full border p-2 rounded-lg"
              />

            </div>

            {leaderPhoto && (
              <div className="flex justify-center mt-5">

                <img
                  src={leaderPhoto}
                  alt="Leader Preview"
                  className="w-28 h-28 object-cover rounded-full border-4 border-red-500"
                />

              </div>
            )}

            <button
              type="button"
              onClick={saveLeader}
              className="w-full mt-5 bg-red-600 hover:bg-red-700 text-white py-3 rounded-xl font-bold transition"
            >
              💾 Save Leader
            </button>


            {/* SAVED LEADERS */}

            <div className="mt-8">

              <h3 className="text-xl font-bold mb-4">
                Saved Leaders
              </h3>

              {leaders.length === 0 ? (

                <p className="text-gray-500">
                  No leaders added yet.
                </p>

              ) : (

                <div className="space-y-3">

                  {leaders.map((leader) => (

                    <div
                      key={leader.id}
                      className="flex items-center justify-between border rounded-xl p-3"
                    >

                      <div className="flex items-center gap-3">

                        <img
                          src={leader.photo}
                          alt={leader.name}
                          className="w-14 h-14 object-cover rounded-full"
                        />

                        <div>

                          <p className="font-bold">
                            {leader.name}
                          </p>

                          <p className="text-sm text-gray-600">
                            {leader.position}
                          </p>

                        </div>

                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          deleteLeader(leader.id)
                        }
                        className="bg-red-100 text-red-600 px-3 py-2 rounded-lg hover:bg-red-200"
                      >
                        🗑 Delete
                      </button>

                    </div>

                  ))}

                </div>

              )}

            </div>

          </div>


          {/* TEMPLATES */}

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-2xl font-bold">
              🖼 Templates
            </h2>

            <p className="text-gray-600 mt-2">
              Manage all poster templates.
            </p>

          </div>


          {/* BACKGROUNDS */}

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-2xl font-bold">
              🎨 Backgrounds
            </h2>

            <p className="text-gray-600 mt-2">
              Manage poster backgrounds.
            </p>

          </div>


          {/* STATISTICS */}

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-2xl font-bold">
              📊 Statistics
            </h2>

            <p className="text-gray-600 mt-2">
              Total Leaders:{" "}
              <strong>{leaders.length}</strong>
            </p>

            <p className="text-gray-600 mt-1">
              Templates and users can be added later.
            </p>

          </div>


          {/* SETTINGS */}

          <div className="bg-white rounded-2xl shadow-lg p-6">

            <h2 className="text-2xl font-bold">
              ⚙ Settings
            </h2>

            <p className="text-gray-600 mt-2">
              Configure application settings.
            </p>

          </div>

        </div>

      </main>

    </div>
  );
}