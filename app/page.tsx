import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen bg-gray-100 flex items-center justify-center p-6">
      <div className="bg-white rounded-3xl shadow-2xl p-10 w-full max-w-xl text-center">

        <h1 className="text-4xl font-bold text-red-600">
          Multi-Party Poster Maker
        </h1>

        <p className="mt-3 text-gray-600 text-lg">
          Create Professional Political, Festival & Community Posters
        </p>

        <div className="mt-8 space-y-4">

          <Link
            href="/login"
            className="block w-full bg-red-600 text-white py-3 rounded-xl hover:bg-red-700 transition"
          >
            Login
          </Link>

          <Link
            href="/create-poster"
            className="block w-full bg-blue-600 text-white py-3 rounded-xl hover:bg-blue-700 transition"
          >
            Create Poster
          </Link>

          <Link
            href="/templates"
            className="block w-full bg-green-600 text-white py-3 rounded-xl hover:bg-green-700 transition"
          >
            Templates
          </Link>

          <Link
            href="/festival"
            className="block w-full bg-orange-500 text-white py-3 rounded-xl hover:bg-orange-600 transition"
          >
            Festival Posters
          </Link>

          <Link
            href="/admin"
            className="block w-full bg-gray-800 text-white py-3 rounded-xl hover:bg-black transition"
          >
            Admin Panel
          </Link>

        </div>

      </div>
    </main>
  );
}