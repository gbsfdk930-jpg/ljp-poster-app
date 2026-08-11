import Link from "next/link";

export default function Sidebar() {
  return (
    <aside className="w-64 min-h-screen bg-red-700 text-white p-6">

      <h2 className="text-2xl font-bold mb-8">
        LJP Menu
      </h2>

      <nav className="space-y-3">

        <Link
          href="/dashboard"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          📊 Dashboard
        </Link>

        <Link
          href="/create-poster"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          🎨 Create Poster
        </Link>

        <Link
          href="/templates"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          📂 Templates
        </Link>

        <Link
          href="/leaders"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          👥 Leaders
        </Link>

        <Link
          href="/backgrounds"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          🖼️ Backgrounds
        </Link>

        <Link
          href="/settings"
          className="block bg-red-600 hover:bg-red-500 px-4 py-3 rounded-lg"
        >
          ⚙️ Settings
        </Link>

      </nav>

    </aside>
  );
}