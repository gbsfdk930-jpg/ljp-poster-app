import Link from "next/link";
import Header from "../components/Header";

export default function Dashboard() {
  return (
    <>
      <Header />

      <main className="min-h-screen bg-gray-100 flex items-center justify-center">

        <div className="bg-white p-10 rounded-3xl shadow-xl w-[500px] text-center">

          <h1 className="text-4xl font-bold text-red-600 mb-4">
            LJP Punjab Dashboard
          </h1>

          <p className="text-gray-600 mb-8">
            Welcome to LJP Punjab Poster Maker
          </p>

          <div className="space-y-4">

            <Link
              href="/create-poster"
              className="block bg-red-600 text-white p-4 rounded-xl font-bold rounded-xl hover:bg-red-700"
            >
              🖼 Create Poster
            </Link>

            <Link
              href="/templates"
              className="block bg-blue-600 text-white p-4 rounded-xl font-bold hover:bg-blue-700"
            >
              🎨 Poster Templates
            </Link>

            <Link
              href="/admin"
              className="block bg-green-600 text-white p-4 rounded-xl font-bold hover:bg-green-700"
            >
              ⚙ Admin Panel
            </Link>

          </div>

        </div>

      </main>
    </>
  );
}