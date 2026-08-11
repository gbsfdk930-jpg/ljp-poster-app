"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";

type Leader = {
  id: number;
  name: string;
  position: string;
  photo: string;
};

type Party = {
  id: string;
  name: string;
  color: string;
  logo: string;
  fallback: string;
};

type PosterType = {
  id: string;
  name: string;
  icon: string;
  heading: string;
};

type Occasion = {
  id: string;
  name: string;
  icon: string;
  heading: string;
};

const parties: Party[] = [
  {
    id: "ljp",
    name: "LJP",
    color: "#dc2626",
    logo: "/assets/party-logos/ljp.png",
    fallback: "🚁",
  },
  {
    id: "bjp",
    name: "BJP",
    color: "#f97316",
    logo: "/assets/party-logos/bjp.png",
    fallback: "🪷",
  },
  {
    id: "congress",
    name: "Congress",
    color: "#2563eb",
    logo: "/assets/party-logos/congress.png",
    fallback: "✋",
  },
  {
    id: "aap",
    name: "AAP",
    color: "#7c3aed",
    logo: "/assets/party-logos/aap.png",
    fallback: "🧹",
  },
  {
    id: "sad",
    name: "Shiromani Akali Dal",
    color: "#008000",
    logo: "/assets/party-logos/sad.png",
    fallback: "⚖️",
  },
  {
    id: "other",
    name: "Other Party",
    color: "#374151",
    logo: "",
    fallback: "🏛️",
  },
];

const posterTypes: PosterType[] = [
  {
    id: "rally",
    name: "Rally / Meeting",
    icon: "📢",
    heading: "RALLY & MEETING",
  },
  {
    id: "birthday",
    name: "Birthday / शुभकामनाएँ",
    icon: "🎂",
    heading: "HAPPY BIRTHDAY",
  },
  {
    id: "election",
    name: "Election Campaign",
    icon: "🗳️",
    heading: "ELECTION CAMPAIGN",
  },
  {
    id: "general",
    name: "General Party Poster",
    icon: "🏛️",
    heading: "जनसेवा • जनहित • संगठन",
  },
  {
    id: "join",
    name: "Join Party / Membership",
    icon: "🤝",
    heading: "JOIN OUR PARTY",
  },
  {
    id: "festival",
    name: "Festival / त्योहार",
    icon: "🪔",
    heading: "हार्दिक शुभकामनाएँ",
  },
  {
    id: "guru",
    name: "Guru Jayanti / Gurpurab",
    icon: "🙏",
    heading: "ਗੁਰਪੁਰਬ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "shaheedi",
    name: "Shaheedi Diwas",
    icon: "🕊️",
    heading: "ਸ਼ਹੀਦੀ ਦਿਹਾੜੇ 'ਤੇ ਕੋਟਿ ਕੋਟਿ ਪ੍ਰਣਾਮ",
  },
  {
    id: "national",
    name: "National Days",
    icon: "🇮🇳",
    heading: "देशवासियों को हार्दिक शुभकामनाएँ",
  },
  {
    id: "special",
    name: "Special Occasion",
    icon: "🎉",
    heading: "हार्दिक शुभकामनाएँ",
  },
];

const occasions: Occasion[] = [
  {
    id: "diwali",
    name: "Diwali",
    icon: "🪔",
    heading: "ਦੀਵਾਲੀ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "lohri",
    name: "Lohri",
    icon: "🔥",
    heading: "ਲੋਹੜੀ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "baisakhi",
    name: "Baisakhi",
    icon: "🌾",
    heading: "ਵਿਸਾਖੀ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "gurpurab",
    name: "Gurpurab",
    icon: "🙏",
    heading: "ਗੁਰਪੁਰਬ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-nanak",
    name: "Guru Nanak Dev Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-angad",
    name: "Guru Angad Dev Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਅੰਗਦ ਦੇਵ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-amardas",
    name: "Guru Amar Das Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਅਮਰ ਦਾਸ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-ramdas",
    name: "Guru Ram Das Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਰਾਮ ਦਾਸ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-arjan",
    name: "Guru Arjan Dev Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-hargobind",
    name: "Guru Hargobind Sahib Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਹਰਿਗੋਬਿੰਦ ਸਾਹਿਬ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-har-rai",
    name: "Guru Har Rai Sahib Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਹਰਿ ਰਾਇ ਸਾਹਿਬ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-har-krishan",
    name: "Guru Har Krishan Sahib Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਹਰਿ ਕ੍ਰਿਸ਼ਨ ਸਾਹਿਬ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-tegh-bahadur",
    name: "Guru Tegh Bahadur Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-gobind-singh",
    name: "Guru Gobind Singh Ji Gurpurab",
    icon: "🙏",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-granth-sahib",
    name: "Guru Granth Sahib Ji Prakash Gurpurab",
    icon: "🪯",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਗ੍ਰੰਥ ਸਾਹਿਬ ਜੀ ਦੇ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ ਦੀਆਂ ਵਧਾਈਆਂ",
  },
  {
    id: "guru-arjan-shaheedi",
    name: "Guru Arjan Dev Ji Shaheedi",
    icon: "🕊️",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਦੇ ਸ਼ਹੀਦੀ ਦਿਹਾੜੇ 'ਤੇ ਕੋਟਿ ਕੋਟਿ ਪ੍ਰਣਾਮ",
  },
  {
    id: "guru-tegh-shaheedi",
    name: "Guru Tegh Bahadur Ji Shaheedi",
    icon: "🕊️",
    heading:
      "ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਜੀ ਦੇ ਸ਼ਹੀਦੀ ਦਿਹਾੜੇ 'ਤੇ ਕੋਟਿ ਕੋਟਿ ਪ੍ਰਣਾਮ",
  },
  {
    id: "sahibzade-shaheedi",
    name: "Sahibzade Shaheedi",
    icon: "🕊️",
    heading:
      "ਸਾਹਿਬਜ਼ਾਦਿਆਂ ਦੀ ਸ਼ਹਾਦਤ ਨੂੰ ਕੋਟਿ ਕੋਟਿ ਪ੍ਰਣਾਮ",
  },
  {
    id: "independence",
    name: "Independence Day",
    icon: "🇮🇳",
    heading:
      "ਸੁਤੰਤਰਤਾ ਦਿਵਸ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "republic",
    name: "Republic Day",
    icon: "🇮🇳",
    heading:
      "ਗਣਤੰਤਰ ਦਿਵਸ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "birthday",
    name: "Birthday",
    icon: "🎂",
    heading:
      "ਜਨਮਦਿਨ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "joining",
    name: "Party Joining",
    icon: "🤝",
    heading:
      "ਪਾਰਟੀ ਪਰਿਵਾਰ ਵਿੱਚ ਤੁਹਾਡਾ ਸਵਾਗਤ ਹੈ",
  },
  {
    id: "new-year",
    name: "New Year",
    icon: "🎉",
    heading:
      "ਨਵੇਂ ਸਾਲ ਦੀਆਂ ਲੱਖ ਲੱਖ ਵਧਾਈਆਂ",
  },
  {
    id: "special",
    name: "Special Occasion",
    icon: "✨",
    heading:
      "ਹਾਰਦਿਕ ਸ਼ੁਭਕਾਮਨਾਵਾਂ",
  },
];

export default function CreatePoster() {
  const [leaders, setLeaders] = useState<Leader[]>([]);
  const [selectedLeader, setSelectedLeader] =
    useState<Leader | null>(null);

  const [selectedParty, setSelectedParty] =
    useState<Party>(parties[0]);

  const [selectedPosterType, setSelectedPosterType] =
    useState<PosterType>(posterTypes[0]);

  const [selectedOccasion, setSelectedOccasion] =
    useState<Occasion>(occasions[0]);

  const [eventTitle, setEventTitle] = useState("");
  const [date, setDate] = useState("");
  const [location, setLocation] = useState("");
  const [slogan, setSlogan] = useState("");

  const posterRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem("leaders");

    if (saved) {
      try {
        setLeaders(JSON.parse(saved));
      } catch {
        setLeaders([]);
      }
    }
  }, []);

  function handleLeader(
    e: React.ChangeEvent<HTMLSelectElement>
  ) {
    const id = Number(e.target.value);

    const leader = leaders.find(
      (item) => item.id === id
    );

    setSelectedLeader(leader || null);
  }

  function handlePosterType(type: PosterType) {
    setSelectedPosterType(type);

    const occasionMap: Record<string, string> = {
      festival: "diwali",
      guru: "gurpurab",
      shaheedi: "guru-arjan-shaheedi",
      birthday: "birthday",
      join: "joining",
      national: "independence",
    };

    const occasionId = occasionMap[type.id];

    if (occasionId) {
      const occasion = occasions.find(
        (item) => item.id === occasionId
      );

      if (occasion) {
        setSelectedOccasion(occasion);
      }
    }
  }

  async function downloadPoster() {
    if (!posterRef.current) return;

    try {
      const dataUrl = await toPng(
        posterRef.current,
        {
          cacheBust: true,
          pixelRatio: 2,
        }
      );

      const link = document.createElement("a");

      link.download =
        `${selectedParty.name}-${selectedOccasion.name}-Poster.png`;

      link.href = dataUrl;
      link.click();
    } catch (error) {
      console.error(
        "Poster download failed:",
        error
      );

      alert(
        "Poster download failed. Please try again."
      );
    }
  }

  const automaticHeading =
    eventTitle ||
    selectedOccasion.heading ||
    selectedPosterType.heading;

  return (
    <main className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-6xl mx-auto">

        <h1 className="text-4xl font-bold text-center text-red-700 mb-2">
          Multi-Party Poster Maker
        </h1>

        <p className="text-center text-gray-600 mb-8">
          Create Professional Political, Festival & Community Posters
        </p>

        <div className="grid md:grid-cols-2 gap-8">

          {/* LEFT PANEL */}
          <div className="bg-white p-6 rounded-3xl shadow-xl">

            {/* PARTY */}
            <h2 className="text-2xl font-bold mb-5">
              Select Party
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-7">
              {parties.map((party) => (
                <button
                  key={party.id}
                  type="button"
                  onClick={() =>
                    setSelectedParty(party)
                  }
                  className={`p-4 rounded-xl border-2 transition ${
                    selectedParty.id === party.id
                      ? "border-black shadow-lg scale-[1.02]"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                  style={{
                    backgroundColor:
                      selectedParty.id === party.id
                        ? `${party.color}20`
                        : "white",
                  }}
                >
                  <div className="h-14 flex items-center justify-center mb-2">

                    {party.logo ? (
                      <img
                        src={party.logo}
                        alt={party.name}
                        className="h-12 w-12 object-contain"
                        onError={(e) => {
                          e.currentTarget.style.display =
                            "none";

                          const fallback =
                            e.currentTarget
                              .nextElementSibling;

                          if (fallback) {
                            fallback.classList.remove(
                              "hidden"
                            );
                          }
                        }}
                      />
                    ) : null}

                    <span
                      className={
                        party.logo
                          ? "hidden text-4xl"
                          : "text-4xl"
                      }
                    >
                      {party.fallback}
                    </span>
                  </div>

                  <div
                    className="font-bold text-sm"
                    style={{
                      color: party.color,
                    }}
                  >
                    {party.name}
                  </div>
                </button>
              ))}
            </div>

            {/* POSTER TYPE */}
            <h2 className="text-2xl font-bold mb-5">
              Select Poster Type
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-7">
              {posterTypes.map((type) => (
                <button
                  key={type.id}
                  type="button"
                  onClick={() =>
                    handlePosterType(type)
                  }
                  className={`p-3 rounded-xl border-2 text-left transition ${
                    selectedPosterType.id === type.id
                      ? "border-black shadow-lg"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <div className="text-2xl mb-1">
                    {type.icon}
                  </div>

                  <div className="font-bold text-sm">
                    {type.name}
                  </div>
                </button>
              ))}
            </div>

            {/* OCCASION */}
            <h2 className="text-2xl font-bold mb-5">
              Select Occasion
            </h2>

            <div className="grid grid-cols-2 gap-3 mb-7">
              {occasions.map((occasion) => (
                <button
                  key={occasion.id}
                  type="button"
                  onClick={() =>
                    setSelectedOccasion(occasion)
                  }
                  className={`p-3 rounded-xl border-2 text-left transition ${
                    selectedOccasion.id === occasion.id
                      ? "border-black shadow-lg"
                      : "border-gray-200 hover:border-gray-400"
                  }`}
                >
                  <div className="text-2xl mb-1">
                    {occasion.icon}
                  </div>

                  <div className="font-bold text-sm">
                    {occasion.name}
                  </div>
                </button>
              ))}
            </div>

            {/* DETAILS */}
            <h2 className="text-2xl font-bold mb-5">
              Poster Details
            </h2>

            <select
              onChange={handleLeader}
              defaultValue=""
              className="w-full border p-3 rounded-lg mb-3"
            >
              <option value="" disabled>
                Select Leader
              </option>

              {leaders.map((leader) => (
                <option
                  key={leader.id}
                  value={leader.id}
                >
                  {leader.name} - {leader.position}
                </option>
              ))}
            </select>

            <input
              type="text"
              placeholder="Custom Event / Occasion Title"
              value={eventTitle}
              onChange={(e) =>
                setEventTitle(e.target.value)
              }
              className="w-full border p-3 rounded-lg mb-3"
            />

            <input
              type="text"
              placeholder="Slogan / Message"
              value={slogan}
              onChange={(e) =>
                setSlogan(e.target.value)
              }
              className="w-full border p-3 rounded-lg mb-3"
            />

            <input
              type="text"
              placeholder="Date"
              value={date}
              onChange={(e) =>
                setDate(e.target.value)
              }
              className="w-full border p-3 rounded-lg mb-3"
            />

            <input
              type="text"
              placeholder="Location"
              value={location}
              onChange={(e) =>
                setLocation(e.target.value)
              }
              className="w-full border p-3 rounded-lg mb-5"
            />

            <button
              type="button"
              onClick={downloadPoster}
              className="w-full bg-red-600 hover:bg-red-700 text-white p-3 rounded-xl font-bold transition"
            >
              Download Poster
            </button>
          </div>

          {/* RIGHT POSTER */}
          <div className="flex justify-center">
            <div
              ref={posterRef}
              className="w-full max-w-[450px] aspect-[4/5] bg-white shadow-2xl rounded-2xl overflow-hidden flex flex-col"
            >

              {/* PARTY HEADER */}
              <div
                className="p-6 text-white text-center"
                style={{
                  backgroundColor:
                    selectedParty.color,
                }}
              >
                <div className="h-20 flex items-center justify-center mb-2">

                  {selectedParty.logo ? (
                    <img
                      src={selectedParty.logo}
                      alt={selectedParty.name}
                      className="h-20 w-20 object-contain"
                      onError={(e) => {
                        e.currentTarget.style.display =
                          "none";

                        const fallback =
                          e.currentTarget
                            .nextElementSibling;

                        if (fallback) {
                          fallback.classList.remove(
                            "hidden"
                          );
                        }
                      }}
                    />
                  ) : null}

                  <span
                    className={
                      selectedParty.logo
                        ? "hidden text-5xl"
                        : "text-5xl"
                    }
                  >
                    {selectedParty.fallback}
                  </span>
                </div>

                <h2 className="text-2xl font-bold">
                  {selectedParty.name}
                </h2>

                <p className="text-sm mt-1">
                  Political Campaign
                </p>
              </div>

              {/* OCCASION */}
              <div
                className="mx-5 mt-5 rounded-xl p-4 text-center"
                style={{
                  backgroundColor:
                    `${selectedParty.color}15`,
                  border:
                    `2px solid ${selectedParty.color}`,
                }}
              >
                <div
                  className="text-xs font-bold tracking-widest uppercase"
                  style={{
                    color:
                      selectedParty.color,
                  }}
                >
                  {selectedOccasion.icon}{" "}
                  {selectedOccasion.name}
                </div>

                <h1
                  className="text-2xl font-extrabold mt-2"
                  style={{
                    color:
                      selectedParty.color,
                  }}
                >
                  {automaticHeading}
                </h1>
              </div>

              {/* LEADER PHOTO */}
              {selectedLeader && (
                <div className="flex justify-center mt-5">
                  <img
                    src={selectedLeader.photo}
                    alt={selectedLeader.name}
                    className="w-36 h-36 object-cover rounded-full border-4 shadow-lg"
                    style={{
                      borderColor:
                        selectedParty.color,
                    }}
                  />
                </div>
              )}

              {/* CONTENT */}
              <div className="p-6 text-center flex-1">

                {selectedLeader && (
                  <>
                    <h2 className="text-2xl font-bold">
                      {selectedLeader.name}
                    </h2>

                    <p className="text-gray-600">
                      {selectedLeader.position}
                    </p>
                  </>
                )}

                {slogan && (
                  <div
                    className="mt-5 rounded-xl p-4"
                    style={{
                      backgroundColor:
                        `${selectedParty.color}10`,
                    }}
                  >
                    <p className="text-xl font-bold">
                      {slogan}
                    </p>
                  </div>
                )}

                {(date || location) && (
                  <div className="mt-5 text-gray-700">
                    {date && (
                      <p>
                        📅 <strong>{date}</strong>
                      </p>
                    )}

                    {location && (
                      <p className="mt-2">
                        📍 <strong>{location}</strong>
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* FOOTER */}
              <div
                className="p-4 text-white text-center font-bold"
                style={{
                  backgroundColor:
                    selectedParty.color,
                }}
              >
                {selectedPosterType.name}
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}