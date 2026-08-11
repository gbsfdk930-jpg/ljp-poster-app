import Link from "next/link";
import Image from "next/image";

export default function Header() {
  return (
    <header className="bg-red-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto flex items-center justify-between px-6 py-4">

        {/* Left Side */}
        <div className="flex items-center gap-4">

          <Image
            src="/assets/logo/ljp-logo.png"
            alt="LJP Logo"
            width={60}
            height={60}
            className="rounded-full bg-white p-1"
          />

          <div>
            <h1 className="text-2xl font-bold">
              LJP Punjab Poster Maker Pro
            </h1>

            <p className="text-sm text-red-100">
              Lok Janshakti Party (Ram Vilas)
            </p>
          </div>

        </div>

        {/* Right Side */}
        <nav className="flex gap-3">

          <Link
            href="/dashboard"
            className="bg-white text-red-700 px-4 py-2 rounded-lg font-semibold hover:bg-red-100"
          >
            Dashboard
          </Link>

          <Link
            href="/templates"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-blue-700"
          >
            Templates
          </Link>

          <Link
            href="/create-poster"
            className="bg-yellow-400 text-black px-4 py-2 rounded-lg font-semibold hover:bg-yellow-300"
          >
            Create Poster
          </Link>

          <Link
            href="/admin"
            className="bg-green-600 text-white px-4 py-2 rounded-lg font-semibold hover:bg-green-700"
          >
            Admin
          </Link>

        </nav>

      </div>
    </header>
  );
}