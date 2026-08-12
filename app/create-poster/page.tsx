"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";

type LanguageId = "en" | "pa" | "hi";

type Leader = {
  id: number;
  name: string;
  position: string;
  photo: string;
  stateId: string;
  partyId: string;
};

type Party = {
  id: string;
  name: string;
  color: string;
  logo: string;
  fallback: string;
};

type StateItem = {
  id: string;
  name: string;
};

type Template = {
  id: string;
  name: string;
  description: string;
};

const parties: Party[] = [
  {
    id: "bjp",
    name: "Bharatiya Janata Party",
    color: "#f97316",
    logo: "/assets/party-logos/bjp-logo.png",
    fallback: "BJP",
  },
  {
    id: "ljp",
    name: "Lok Janshakti Party",
    color: "#16a34a",
    logo: "/assets/party-logos/ljp.png",
    fallback: "LJP",
  },
  {
    id: "congress",
    name: "Indian National Congress",
    color: "#2563eb",
    logo: "/assets/party-logos/congress.png",
    fallback: "INC",
  },
  {
    id: "aap",
    name: "Aam Aadmi Party",
    color: "#0ea5e9",
    logo: "/assets/party-logos/aap.png",
    fallback: "AAP",
  },
  {
    id: "sad",
    name: "Shiromani Akali Dal",
    color: "#eab308",
    logo: "/assets/party-logos/sad.png",
    fallback: "SAD",
  },
];

const statePartyMap: Record<string, string[]> = {
  punjab: ["bjp", "ljp", "congress", "aap", "sad"],
  haryana: ["bjp", "congress", "aap", "ljp"],
  himachal: ["bjp", "congress", "aap", "ljp"],
  delhi: ["bjp", "congress", "aap", "ljp"],
  rajasthan: ["bjp", "congress", "aap", "ljp"],
  "uttar-pradesh": ["bjp", "congress", "aap", "ljp"],
  uttarakhand: ["bjp", "congress", "aap", "ljp"],
  "jammu-kashmir": ["bjp", "congress", "aap", "ljp"],
  ladakh: ["bjp", "congress", "aap", "ljp"],
  chandigarh: ["bjp", "congress", "aap", "ljp"],
  maharashtra: ["bjp", "congress", "aap", "ljp"],
  gujarat: ["bjp", "congress", "aap", "ljp"],
  "madhya-pradesh": ["bjp", "congress", "aap", "ljp"],
  bihar: ["bjp", "congress", "aap", "ljp"],
  jharkhand: ["bjp", "congress", "aap", "ljp"],
  "west-bengal": ["bjp", "congress", "aap", "ljp"],
  odisha: ["bjp", "congress", "aap", "ljp"],
  chhattisgarh: ["bjp", "congress", "aap", "ljp"],
  goa: ["bjp", "congress", "aap", "ljp"],
  karnataka: ["bjp", "congress", "aap", "ljp"],
  kerala: ["bjp", "congress", "aap", "ljp"],
  "tamil-nadu": ["bjp", "congress", "aap", "ljp"],
  telangana: ["bjp", "congress", "aap", "ljp"],
  "andhra-pradesh": ["bjp", "congress", "aap", "ljp"],
  assam: ["bjp", "congress", "aap", "ljp"],
  "arunachal-pradesh": ["bjp", "congress", "aap", "ljp"],
  manipur: ["bjp", "congress", "aap", "ljp"],
  meghalaya: ["bjp", "congress", "aap", "ljp"],
  mizoram: ["bjp", "congress", "aap", "ljp"],
  nagaland: ["bjp", "congress", "aap", "ljp"],
  sikkim: ["bjp", "congress", "aap", "ljp"],
  tripura: ["bjp", "congress", "aap", "ljp"],
  puducherry: ["bjp", "congress", "aap", "ljp"],
  andaman: ["bjp", "congress", "aap", "ljp"],
  "dadra-nagar-haveli": ["bjp", "congress", "aap", "ljp"],
  lakshadweep: ["bjp", "congress", "aap", "ljp"],
};

const states: StateItem[] = [
  { id: "punjab", name: "Punjab" },
  { id: "haryana", name: "Haryana" },
  { id: "himachal", name: "Himachal Pradesh" },
  { id: "delhi", name: "Delhi" },
  { id: "rajasthan", name: "Rajasthan" },
  { id: "uttar-pradesh", name: "Uttar Pradesh" },
  { id: "uttarakhand", name: "Uttarakhand" },
  { id: "jammu-kashmir", name: "Jammu & Kashmir" },
  { id: "ladakh", name: "Ladakh" },
  { id: "chandigarh", name: "Chandigarh" },
  { id: "maharashtra", name: "Maharashtra" },
  { id: "gujarat", name: "Gujarat" },
  { id: "madhya-pradesh", name: "Madhya Pradesh" },
  { id: "bihar", name: "Bihar" },
  { id: "jharkhand", name: "Jharkhand" },
  { id: "west-bengal", name: "West Bengal" },
  { id: "odisha", name: "Odisha" },
  { id: "chhattisgarh", name: "Chhattisgarh" },
  { id: "goa", name: "Goa" },
  { id: "karnataka", name: "Karnataka" },
  { id: "kerala", name: "Kerala" },
  { id: "tamil-nadu", name: "Tamil Nadu" },
  { id: "telangana", name: "Telangana" },
  { id: "andhra-pradesh", name: "Andhra Pradesh" },
  { id: "assam", name: "Assam" },
  { id: "arunachal-pradesh", name: "Arunachal Pradesh" },
  { id: "manipur", name: "Manipur" },
  { id: "meghalaya", name: "Meghalaya" },
  { id: "mizoram", name: "Mizoram" },
  { id: "nagaland", name: "Nagaland" },
  { id: "sikkim", name: "Sikkim" },
  { id: "tripura", name: "Tripura" },
  { id: "puducherry", name: "Puducherry" },
  { id: "andaman", name: "Andaman & Nicobar Islands" },
  {
    id: "dadra-nagar-haveli",
    name: "Dadra & Nagar Haveli and Daman & Diu",
  },
  { id: "lakshadweep", name: "Lakshadweep" },
];

const stateTranslations: Record<
  string,
  Record<LanguageId, string>
> = {
  punjab: {
    en: "Punjab",
    pa: "ਪੰਜਾਬ",
    hi: "पंजाब",
  },
  haryana: {
    en: "Haryana",
    pa: "ਹਰਿਆਣਾ",
    hi: "हरियाणा",
  },
  himachal: {
    en: "Himachal Pradesh",
    pa: "ਹਿਮਾਚਲ ਪ੍ਰਦੇਸ਼",
    hi: "हिमाचल प्रदेश",
  },
  delhi: {
    en: "Delhi",
    pa: "ਦਿੱਲੀ",
    hi: "दिल्ली",
  },
  rajasthan: {
    en: "Rajasthan",
    pa: "ਰਾਜਸਥਾਨ",
    hi: "राजस्थान",
  },
  "uttar-pradesh": {
    en: "Uttar Pradesh",
    pa: "ਉੱਤਰ ਪ੍ਰਦੇਸ਼",
    hi: "उत्तर प्रदेश",
  },
  uttarakhand: {
    en: "Uttarakhand",
    pa: "ਉੱਤਰਾਖੰਡ",
    hi: "उत्तराखंड",
  },
  "jammu-kashmir": {
    en: "Jammu & Kashmir",
    pa: "ਜੰਮੂ ਅਤੇ ਕਸ਼ਮੀਰ",
    hi: "जम्मू और कश्मीर",
  },
  ladakh: {
    en: "Ladakh",
    pa: "ਲੱਦਾਖ",
    hi: "लद्दाख",
  },
  chandigarh: {
    en: "Chandigarh",
    pa: "ਚੰਡੀਗੜ੍ਹ",
    hi: "चंडीगढ़",
  },
  maharashtra: {
    en: "Maharashtra",
    pa: "ਮਹਾਰਾਸ਼ਟਰ",
    hi: "महाराष्ट्र",
  },
  gujarat: {
    en: "Gujarat",
    pa: "ਗੁਜਰਾਤ",
    hi: "गुजरात",
  },
  "madhya-pradesh": {
    en: "Madhya Pradesh",
    pa: "ਮੱਧ ਪ੍ਰਦੇਸ਼",
    hi: "मध्य प्रदेश",
  },
  bihar: {
    en: "Bihar",
    pa: "ਬਿਹਾਰ",
    hi: "बिहार",
  },
  jharkhand: {
    en: "Jharkhand",
    pa: "ਝਾਰਖੰਡ",
    hi: "झारखंड",
  },
  "west-bengal": {
    en: "West Bengal",
    pa: "ਪੱਛਮੀ ਬੰਗਾਲ",
    hi: "पश्चिम बंगाल",
  },
  odisha: {
    en: "Odisha",
    pa: "ਓਡੀਸ਼ਾ",
    hi: "ओडिशा",
  },
  chhattisgarh: {
    en: "Chhattisgarh",
    pa: "ਛੱਤੀਸਗੜ੍ਹ",
    hi: "छत्तीसगढ़",
  },
  goa: {
    en: "Goa",
    pa: "ਗੋਆ",
    hi: "गोवा",
  },
  karnataka: {
    en: "Karnataka",
    pa: "ਕਰਨਾਟਕ",
    hi: "कर्नाटक",
  },
  kerala: {
    en: "Kerala",
    pa: "ਕੇਰਲ",
    hi: "केरल",
  },
  "tamil-nadu": {
    en: "Tamil Nadu",
    pa: "ਤਾਮਿਲ ਨਾਡੂ",
    hi: "तमिलनाडु",
  },
  telangana: {
    en: "Telangana",
    pa: "ਤੇਲੰਗਾਨਾ",
    hi: "तेलंगाना",
  },
  "andhra-pradesh": {
    en: "Andhra Pradesh",
    pa: "ਆਂਧਰਾ ਪ੍ਰਦੇਸ਼",
    hi: "आंध्र प्रदेश",
  },
  assam: {
    en: "Assam",
    pa: "ਅਸਾਮ",
    hi: "असम",
  },
  "arunachal-pradesh": {
    en: "Arunachal Pradesh",
    pa: "ਅਰੁਣਾਚਲ ਪ੍ਰਦੇਸ਼",
    hi: "अरुणाचल प्रदेश",
  },
  manipur: {
    en: "Manipur",
    pa: "ਮਣੀਪੁਰ",
    hi: "मणिपुर",
  },
  meghalaya: {
    en: "Meghalaya",
    pa: "ਮੇਘਾਲਿਆ",
    hi: "मेघालय",
  },
  mizoram: {
    en: "Mizoram",
    pa: "ਮਿਜ਼ੋਰਮ",
    hi: "मिज़ोरम",
  },
  nagaland: {
    en: "Nagaland",
    pa: "ਨਾਗਾਲੈਂਡ",
    hi: "नागालैंड",
  },
  sikkim: {
    en: "Sikkim",
    pa: "ਸਿੱਕਮ",
    hi: "सिक्किम",
  },
  tripura: {
    en: "Tripura",
    pa: "ਤ੍ਰਿਪੁਰਾ",
    hi: "त्रिपुरा",
  },
  puducherry: {
    en: "Puducherry",
    pa: "ਪੁਡੂਚੇਰੀ",
    hi: "पुडुचेरी",
  },
  andaman: {
    en: "Andaman & Nicobar Islands",
    pa: "ਅੰਡੇਮਾਨ ਅਤੇ ਨਿਕੋਬਾਰ ਟਾਪੂ",
    hi: "अंडमान और निकोबार द्वीप समूह",
  },
  "dadra-nagar-haveli": {
    en: "Dadra & Nagar Haveli and Daman & Diu",
    pa: "ਦਾਦਰਾ ਅਤੇ ਨਗਰ ਹਵੇਲੀ ਅਤੇ ਦਮਨ ਅਤੇ ਦੀਵ",
    hi: "दादरा और नगर हवेली और दमन और दीव",
  },
  lakshadweep: {
    en: "Lakshadweep",
    pa: "ਲਕਸ਼ਦੀਪ",
    hi: "लक्षद्वीप",
  },
};

const templates: Template[] = [
  {
    id: "red-campaign",
    name: "Red Campaign",
    description: "Bold campaign design",
  },
  {
    id: "professional",
    name: "Professional White",
    description: "Clean premium design",
  },
  {
    id: "meeting",
    name: "Meeting Poster",
    description: "Meeting / event design",
  },
  {
    id: "social",
    name: "Modern Social",
    description: "WhatsApp / social design",
  },
];

const languages = [
  { id: "en" as LanguageId, name: "English" },
  { id: "pa" as LanguageId, name: "ਪੰਜਾਬੀ" },
  { id: "hi" as LanguageId, name: "हिन्दी" },
];

const translations = {
  en: {
    appTitle: "India Political Poster Studio",
    createPoster: "Create Professional Poster",
    languageState: "Language & State",
    language: "Language",
    state: "State / UT",
    selected: "Selected",
    selectParty: "1. Select Party",
    chooseDesign: "2. Choose Design",
    posterDetails: "3. Poster Details",
    posterTitle: "Poster Title",
    leaderName: "Leader Name",
    position: "Position",
    slogan: "Slogan",
    uploadPhoto: "Upload Leader Photo",
    saveLeader: "+ Save Leader",
    selectLeader: "Select Leader",
    savedLeaders: "Saved Leaders",
    noLeaders: "No leader saved for this State + Party yet.",
    delete: "Delete",
    posterPreview: "Poster Preview",
    download: "Download PNG",
    officialCampaign: "Official Campaign",
    specialMessage: "Special Message",
    publicMeeting: "Public Meeting",
    chiefSpeaker: "Chief Speaker",
    officialPoster: "Official Poster",
    leaderPhoto: "Leader Photo",
    leader: "Leader",
    yourTitle: "YOUR TITLE",
    posterTitleDefault: "Poster Title",
    publicMeetingDefault: "PUBLIC MEETING",
    yourStory: "YOUR STORY",
    yourSlogan: "Your slogan goes here",
    stateLeader: "State Leader",
    saveSuccess: "Leader saved successfully.",
    enterName: "Please enter leader name.",
    imageError: "Please select an image file.",
    downloadError: "Poster download failed. Please try again.",
  },

  pa: {
    appTitle: "ਇੰਡੀਆ ਪੋਲੀਟੀਕਲ ਪੋਸਟਰ ਸਟੂਡੀਓ",
    createPoster: "ਪ੍ਰੋਫੈਸ਼ਨਲ ਪੋਸਟਰ ਬਣਾਓ",
    languageState: "ਭਾਸ਼ਾ ਅਤੇ ਰਾਜ",
    language: "ਭਾਸ਼ਾ",
    state: "ਰਾਜ / ਕੇਂਦਰ ਸ਼ਾਸਿਤ ਪ੍ਰਦੇਸ਼",
    selected: "ਚੁਣਿਆ ਗਿਆ",
    selectParty: "1. ਪਾਰਟੀ ਚੁਣੋ",
    chooseDesign: "2. ਡਿਜ਼ਾਈਨ ਚੁਣੋ",
    posterDetails: "3. ਪੋਸਟਰ ਵੇਰਵੇ",
    posterTitle: "ਪੋਸਟਰ ਦਾ ਸਿਰਲੇਖ",
    leaderName: "ਆਗੂ ਦਾ ਨਾਮ",
    position: "ਅਹੁਦਾ",
    slogan: "ਨਾਅਰਾ",
    uploadPhoto: "ਆਗੂ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ",
    saveLeader: "+ ਆਗੂ ਸੇਵ ਕਰੋ",
    selectLeader: "ਆਗੂ ਚੁਣੋ",
    savedLeaders: "ਸੇਵ ਕੀਤੇ ਆਗੂ",
    noLeaders: "ਇਸ ਰਾਜ ਅਤੇ ਪਾਰਟੀ ਲਈ ਹਾਲੇ ਕੋਈ ਆਗੂ ਸੇਵ ਨਹੀਂ ਹੈ।",
    delete: "ਮਿਟਾਓ",
    posterPreview: "ਪੋਸਟਰ ਪ੍ਰੀਵਿਊ",
    download: "PNG ਡਾਊਨਲੋਡ ਕਰੋ",
    officialCampaign: "ਅਧਿਕਾਰਤ ਮੁਹਿੰਮ",
    specialMessage: "ਖਾਸ ਸੰਦੇਸ਼",
    publicMeeting: "ਜਨਤਕ ਮੀਟਿੰਗ",
    chiefSpeaker: "ਮੁੱਖ ਬੁਲਾਰਾ",
    officialPoster: "ਅਧਿਕਾਰਤ ਪੋਸਟਰ",
    leaderPhoto: "ਆਗੂ ਦੀ ਫੋਟੋ",
    leader: "ਆਗੂ",
    yourTitle: "ਤੁਹਾਡਾ ਸਿਰਲੇਖ",
    posterTitleDefault: "ਪੋਸਟਰ ਸਿਰਲੇਖ",
    publicMeetingDefault: "ਜਨਤਕ ਮੀਟਿੰਗ",
    yourStory: "ਤੁਹਾਡੀ ਗੱਲ",
    yourSlogan: "ਤੁਹਾਡਾ ਨਾਅਰਾ ਇੱਥੇ",
    stateLeader: "ਸੂਬਾ ਆਗੂ",
    saveSuccess: "ਆਗੂ ਸਫਲਤਾਪੂਰਵਕ ਸੇਵ ਹੋ ਗਿਆ।",
    enterName: "ਕਿਰਪਾ ਕਰਕੇ ਆਗੂ ਦਾ ਨਾਮ ਲਿਖੋ।",
    imageError: "ਕਿਰਪਾ ਕਰਕੇ ਤਸਵੀਰ ਚੁਣੋ।",
    downloadError: "ਪੋਸਟਰ ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
  },

  hi: {
    appTitle: "इंडिया पॉलिटिकल पोस्टर स्टूडियो",
    createPoster: "प्रोफेशनल पोस्टर बनाएं",
    languageState: "भाषा और राज्य",
    language: "भाषा",
    state: "राज्य / केंद्र शासित प्रदेश",
    selected: "चयनित",
    selectParty: "1. पार्टी चुनें",
    chooseDesign: "2. डिज़ाइन चुनें",
    posterDetails: "3. पोस्टर विवरण",
    posterTitle: "पोस्टर शीर्षक",
    leaderName: "नेता का नाम",
    position: "पद",
    slogan: "नारा",
    uploadPhoto: "नेता की फोटो अपलोड करें",
    saveLeader: "+ नेता सेव करें",
    selectLeader: "नेता चुनें",
    savedLeaders: "सेव किए गए नेता",
    noLeaders: "इस राज्य और पार्टी के लिए अभी कोई नेता सेव नहीं है।",
    delete: "हटाएं",
    posterPreview: "पोस्टर प्रीव्यू",
    download: "PNG डाउनलोड करें",
    officialCampaign: "आधिकारिक अभियान",
    specialMessage: "विशेष संदेश",
    publicMeeting: "जनसभा",
    chiefSpeaker: "मुख्य वक्ता",
    officialPoster: "आधिकारिक पोस्टर",
    leaderPhoto: "नेता की फोटो",
    leader: "नेता",
    yourTitle: "आपका शीर्षक",
    posterTitleDefault: "पोस्टर शीर्षक",
    publicMeetingDefault: "जनसभा",
    yourStory: "आपकी बात",
    yourSlogan: "आपका नारा यहां",
    stateLeader: "राज्य नेता",
    saveSuccess: "नेता सफलतापूर्वक सेव हो गया।",
    enterName: "कृपया नेता का नाम लिखें।",
    imageError: "कृपया एक फोटो चुनें।",
    downloadError: "पोस्टर डाउनलोड नहीं हो सका। कृपया दोबारा कोशिश करें।",
  },
};

type Translation = (typeof translations)["en"];

type PosterProps = {
  party: Party;
  state: string;
  title: string;
  name: string;
  position: string;
  slogan: string;
  photo: string;
  t: Translation;
};

export default function CreatePosterPage() {
  const posterRef = useRef<HTMLDivElement | null>(null);

  const [selectedPartyId, setSelectedPartyId] = useState("ljp");
  const [selectedTemplate, setSelectedTemplate] =
    useState("red-campaign");
  const [selectedStateId, setSelectedStateId] =
    useState("punjab");
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageId>("pa");

  const [selectedLeaderId, setSelectedLeaderId] =
    useState("");

  const [title, setTitle] =
    useState("Punjab Di Awaaz");

  const [name, setName] = useState("");

  const [position, setPosition] =
    useState("State Leader");

  const [slogan, setSlogan] =
    useState("Seva • Sangharsh • Samarpan");

  const [photo, setPhoto] = useState("");

  const [leaders, setLeaders] =
    useState<Leader[]>([]);

  const [downloading, setDownloading] =
    useState(false);

  const t = translations[selectedLanguage];

  const availablePartyIds =
    statePartyMap[selectedStateId] || [
      "bjp",
      "congress",
      "aap",
      "ljp",
    ];

  const availableParties = parties.filter((party) =>
    availablePartyIds.includes(party.id)
  );

  const selectedParty =
    availableParties.find(
      (party) => party.id === selectedPartyId
    ) ||
    availableParties[0] ||
    parties[0];

  const selectedState =
    states.find(
      (state) => state.id === selectedStateId
    ) || states[0];

  const localizedStateName =
    stateTranslations[selectedState.id]?.[
      selectedLanguage
    ] || selectedState.name;

  const selectedTemplateData =
    templates.find(
      (template) => template.id === selectedTemplate
    ) || templates[0];

  const accent = selectedParty.color;

  const filteredLeaders = leaders.filter(
    (leader) =>
      leader.stateId === selectedStateId &&
      leader.partyId === selectedParty.id
  );

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem("ljp-leaders");

      if (!saved) {
        setLeaders([]);
        return;
      }

      const parsed = JSON.parse(saved);

      if (Array.isArray(parsed)) {
        setLeaders(parsed);
      }
    } catch {
      setLeaders([]);
    }
  }, []);

  useEffect(() => {
    setPosition((current) => {
      if (
        current === "State Leader" ||
        current === "राज्य नेता" ||
        current === "ਸੂਬਾ ਆਗੂ"
      ) {
        return t.stateLeader;
      }

      return current;
    });
  }, [selectedLanguage, t.stateLeader]);

  const handleStateChange = (stateId: string) => {
    setSelectedStateId(stateId);

    const partyIds =
      statePartyMap[stateId] || [
        "bjp",
        "congress",
        "aap",
        "ljp",
      ];

    if (!partyIds.includes(selectedPartyId)) {
      setSelectedPartyId(partyIds[0]);
    }

    setSelectedLeaderId("");
    setName("");
    setPosition(t.stateLeader);
    setPhoto("");
  };

  const handlePartyChange = (partyId: string) => {
    setSelectedPartyId(partyId);
    setSelectedLeaderId("");
    setName("");
    setPosition(t.stateLeader);
    setPhoto("");
  };

  const handleLeaderChange = (leaderId: string) => {
    setSelectedLeaderId(leaderId);

    if (!leaderId) {
      setName("");
      setPosition(t.stateLeader);
      setPhoto("");
      return;
    }

    const leader = filteredLeaders.find(
      (item) => String(item.id) === leaderId
    );

    if (!leader) return;

    setName(leader.name);
    setPosition(leader.position);
    setPhoto(leader.photo || "");
  };

  const saveLeader = () => {
    if (!name.trim()) {
      alert(t.enterName);
      return;
    }

    const newLeader: Leader = {
      id: Date.now(),
      name: name.trim(),
      position:
        position.trim() || t.stateLeader,
      photo,
      stateId: selectedStateId,
      partyId: selectedParty.id,
    };

    const updated = [...leaders, newLeader];

    setLeaders(updated);

    localStorage.setItem(
      "ljp-leaders",
      JSON.stringify(updated)
    );

    setSelectedLeaderId(
      String(newLeader.id)
    );

    alert(t.saveSuccess);
  };

  const deleteLeader = (leaderId: number) => {
    const updated = leaders.filter(
      (leader) => leader.id !== leaderId
    );

    setLeaders(updated);

    localStorage.setItem(
      "ljp-leaders",
      JSON.stringify(updated)
    );

    if (
      selectedLeaderId ===
      String(leaderId)
    ) {
      setSelectedLeaderId("");
      setName("");
      setPosition(t.stateLeader);
      setPhoto("");
    }
  };

  const handlePhoto = (
    file: File | undefined
  ) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert(t.imageError);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (
        typeof reader.result ===
        "string"
      ) {
        setPhoto(reader.result);
      }
    };

    reader.readAsDataURL(file);
  };

  /*
   * Converts local/public images into
   * data URLs so html-to-image can embed them.
   */
  const imageToDataUrl = async (
    src: string
  ): Promise<string> => {
    if (!src) return src;

    if (src.startsWith("data:")) {
      return src;
    }

    try {
      const response = await fetch(src, {
        cache: "no-store",
      });

      if (!response.ok) {
        return src;
      }

      const blob = await response.blob();

      return await new Promise<string>(
        (resolve) => {
          const reader =
            new FileReader();

          reader.onloadend = () => {
            resolve(
              typeof reader.result ===
                "string"
                ? reader.result
                : src
            );
          };

          reader.onerror = () =>
            resolve(src);

          reader.readAsDataURL(blob);
        }
      );
    } catch {
      return src;
    }
  };

  const prepareImagesForDownload =
    async (element: HTMLElement) => {
      const images = Array.from(
        element.querySelectorAll("img")
      );

      await Promise.all(
        images.map(async (img) => {
          const originalSrc =
            img.getAttribute("src");

          if (!originalSrc) return;

          const dataUrl =
            await imageToDataUrl(
              originalSrc
            );

          if (
            dataUrl &&
            dataUrl.startsWith("data:")
          ) {
            img.setAttribute(
              "src",
              dataUrl
            );
          }

          img.setAttribute(
            "crossorigin",
            "anonymous"
          );

          img.removeAttribute(
            "srcset"
          );
        })
      );
    };

  const waitForImages = async (
    element: HTMLElement
  ) => {
    const images = Array.from(
      element.querySelectorAll("img")
    );

    await Promise.all(
      images.map(
        (img) =>
          new Promise<void>(
            (resolve) => {
              if (
                img.complete &&
                img.naturalWidth > 0
              ) {
                resolve();
                return;
              }

              const done = () => {
                img.removeEventListener(
                  "load",
                  done
                );

                img.removeEventListener(
                  "error",
                  done
                );

                resolve();
              };

              img.addEventListener(
                "load",
                done
              );

              img.addEventListener(
                "error",
                done
              );

              setTimeout(
                done,
                3000
              );
            }
          )
      )
    );
  };

  const downloadPoster = async () => {
    if (
      !posterRef.current ||
      downloading
    ) {
      return;
    }

    let clone:
      | HTMLDivElement
      | null = null;

    try {
      setDownloading(true);

      const original =
        posterRef.current;

      clone =
        original.cloneNode(
          true
        ) as HTMLDivElement;

      clone.style.width = "1080px";
      clone.style.height = "1350px";
      clone.style.maxWidth = "none";
      clone.style.minWidth = "1080px";
      clone.style.aspectRatio =
        "1080 / 1350";
      clone.style.position = "fixed";
      clone.style.left = "-10000px";
      clone.style.top = "0";
      clone.style.margin = "0";
      clone.style.transform = "none";
      clone.style.zIndex = "-9999";

      document.body.appendChild(
        clone
      );

      await prepareImagesForDownload(
        clone
      );

      await waitForImages(
        clone
      );

      await new Promise<void>(
        (resolve) => {
          requestAnimationFrame(() => {
            requestAnimationFrame(() => {
              resolve();
            });
          });
        }
      );

      const dataUrl =
        await toPng(clone, {
          cacheBust: false,
          pixelRatio: 1,
          backgroundColor:
            "#ffffff",
          width: 1080,
          height: 1350,

          style: {
            width: "1080px",
            height: "1350px",
            maxWidth: "none",
            minWidth: "1080px",
            transform: "none",
            margin: "0",
          },

          filter: (node) => {
            if (
              node instanceof
              HTMLElement
            ) {
              return !node.dataset
                .downloadIgnore;
            }

            return true;
          },
        });

      if (clone.parentNode) {
        clone.parentNode.removeChild(
          clone
        );
      }

      clone = null;

      if (
        !dataUrl ||
        dataUrl.length < 100
      ) {
        throw new Error(
          "PNG generation failed."
        );
      }

      const safeState =
        selectedState.name
          .replace(
            /[^a-z0-9]+/gi,
            "-"
          )
          .replace(
            /^-|-$/g,
            ""
          );

      const safeParty =
        selectedParty.fallback.replace(
          /[^a-z0-9]+/gi,
          "-"
        );

      const filename =
        `${safeState}-${safeParty}-${selectedTemplate}-1080x1350.png`;

      const link =
        document.createElement(
          "a"
        );

      link.download =
        filename;

      link.href = dataUrl;

      document.body.appendChild(
        link
      );

      link.click();

      link.remove();
    } catch (error) {
      if (
        clone &&
        clone.parentNode
      ) {
        clone.parentNode.removeChild(
          clone
        );
      }

      console.error(
        "Poster download failed:",
        error
      );

      alert(
        t.downloadError
      );
    } finally {
      setDownloading(false);
    }
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <div
          className="mb-6 rounded-3xl p-6 text-white shadow-xl"
          style={{
            background:
              `linear-gradient(135deg, ${accent}, #111827)`,
          }}
        >
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">

            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">
                {t.appTitle}
              </p>

              <h1 className="mt-1 text-2xl font-black md:text-3xl">
                {t.createPoster}
              </h1>

              <p className="mt-2 text-sm opacity-90">
                {localizedStateName} •{" "}
                {selectedParty.name}
              </p>
            </div>

            <div className="rounded-2xl bg-white/15 px-5 py-3 backdrop-blur">
              <div className="text-xs uppercase tracking-wider opacity-70">
                {t.selected}
              </div>

              <div className="font-black">
                {localizedStateName}
              </div>

              <div className="text-sm">
                {selectedParty.fallback}
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[380px_1fr]">

          {/* LEFT */}
          <section className="space-y-5">

            {/* LANGUAGE / STATE */}
            <div className="rounded-3xl bg-white p-5 shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                🌐 {t.languageState}
              </h2>

              <div className="space-y-4">

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    {t.language}
                  </label>

                  <select
                    value={selectedLanguage}
                    onChange={(e) =>
                      setSelectedLanguage(
                        e.target
                          .value as LanguageId
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 font-semibold outline-none"
                  >
                    {languages.map(
                      (language) => (
                        <option
                          key={language.id}
                          value={language.id}
                        >
                          {language.name}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-bold">
                    {t.state}
                  </label>

                  <select
                    value={
                      selectedStateId
                    }
                    onChange={(e) =>
                      handleStateChange(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 font-semibold outline-none"
                  >
                    {states.map(
                      (state) => (
                        <option
                          key={state.id}
                          value={state.id}
                        >
                          {
                            stateTranslations[
                              state.id
                            ]?.[
                              selectedLanguage
                            ] ||
                            state.name
                          }
                        </option>
                      )
                    )}
                  </select>
                </div>

              </div>
            </div>

            {/* PARTY */}
            <div className="rounded-3xl bg-white p-5 shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.selectParty}
              </h2>

              <div className="grid gap-2">
                {availableParties.map(
                  (party) => {
                    const active =
                      selectedPartyId ===
                      party.id;

                    return (
                      <button
                        key={party.id}
                        type="button"
                        onClick={() =>
                          handlePartyChange(
                            party.id
                          )
                        }
                        className="flex items-center gap-3 rounded-2xl border-2 p-3 text-left"
                        style={{
                          borderColor:
                            active
                              ? party.color
                              : "#e5e7eb",
                          background:
                            active
                              ? `${party.color}12`
                              : "white",
                        }}
                      >

                        <div
                          className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl text-xs font-black text-white"
                          style={{
                            background:
                              party.color,
                          }}
                        >
                          <PartyLogo
                            party={party}
                            className="h-full w-full rounded-xl"
                          />
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-bold">
                            {party.name}
                          </div>

                          <div
                            className="text-xs font-bold"
                            style={{
                              color:
                                party.color,
                            }}
                          >
                            {party.fallback}
                          </div>
                        </div>

                        {active && (
                          <div
                            className="h-3 w-3 rounded-full"
                            style={{
                              background:
                                party.color,
                            }}
                          />
                        )}

                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* LEADER */}
            <div className="rounded-3xl bg-white p-5 shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                👤 {t.selectLeader}
              </h2>

              {filteredLeaders.length >
              0 ? (
                <select
                  value={
                    selectedLeaderId
                  }
                  onChange={(e) =>
                    handleLeaderChange(
                      e.target.value
                    )
                  }
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 font-semibold outline-none"
                >
                  <option value="">
                    -- {t.selectLeader} --
                  </option>

                  {filteredLeaders.map(
                    (leader) => (
                      <option
                        key={leader.id}
                        value={String(
                          leader.id
                        )}
                      >
                        {leader.name} —{" "}
                        {
                          leader.position
                        }
                      </option>
                    )
                  )}
                </select>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">
                  {t.noLeaders}
                </div>
              )}
            </div>

            {/* DESIGN */}
            <div className="rounded-3xl bg-white p-5 shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.chooseDesign}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {templates.map(
                  (template) => {
                    const active =
                      selectedTemplate ===
                      template.id;

                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() =>
                          setSelectedTemplate(
                            template.id
                          )
                        }
                        className="rounded-2xl border-2 p-3 text-left"
                        style={{
                          borderColor:
                            active
                              ? accent
                              : "#e5e7eb",
                          background:
                            active
                              ? `${accent}10`
                              : "white",
                        }}
                      >
                        <div className="text-sm font-black">
                          {
                            template.name
                          }
                        </div>

                        <div className="mt-1 text-xs text-slate-500">
                          {
                            template.description
                          }
                        </div>
                      </button>
                    );
                  }
                )}
              </div>
            </div>

            {/* DETAILS */}
            <div className="rounded-3xl bg-white p-5 shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.posterDetails}
              </h2>

              <div className="space-y-4">

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.posterTitle}
                  </label>

                  <input
                    value={title}
                    onChange={(e) =>
                      setTitle(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.leaderName}
                  </label>

                  <input
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.position}
                  </label>

                  <input
                    value={position}
                    onChange={(e) =>
                      setPosition(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.slogan}
                  </label>

                  <textarea
                    value={slogan}
                    onChange={(e) =>
                      setSlogan(
                        e.target.value
                      )
                    }
                    className="min-h-[70px] w-full rounded-xl border border-slate-200 px-4 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.uploadPhoto}
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e) =>
                      handlePhoto(
                        e.target.files?.[0]
                      )
                    }
                    className="w-full rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3 text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={saveLeader}
                  className="w-full rounded-xl px-4 py-3 font-black text-white shadow-lg"
                  style={{
                    background: accent,
                  }}
                >
                  {t.saveLeader}
                </button>

              </div>
            </div>

            {/* SAVED LEADERS */}
            {filteredLeaders.length >
              0 && (
              <div className="rounded-3xl bg-white p-5 shadow-lg">
                <h2 className="mb-4 text-lg font-black">
                  {t.savedLeaders}
                </h2>

                <div className="space-y-2">
                  {filteredLeaders.map(
                    (leader) => (
                      <div
                        key={leader.id}
                        className="flex items-center gap-3 rounded-2xl border border-slate-200 p-3"
                      >
                        <div className="h-10 w-10 shrink-0 overflow-hidden rounded-full bg-slate-100">
                          {leader.photo ? (
                            <img
                              src={
                                leader.photo
                              }
                              alt=""
                              className="h-full w-full object-cover"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-xs font-black">
                              {leader.name
                                .slice(
                                  0,
                                  2
                                )
                                .toUpperCase()}
                            </div>
                          )}
                        </div>

                        <button
                          type="button"
                          onClick={() =>
                            handleLeaderChange(
                              String(
                                leader.id
                              )
                            )
                          }
                          className="min-w-0 flex-1 text-left"
                        >
                          <div className="truncate font-bold">
                            {
                              leader.name
                            }
                          </div>

                          <div className="truncate text-xs text-slate-500">
                            {
                              leader.position
                            }
                          </div>
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            deleteLeader(
                              leader.id
                            )
                          }
                          className="rounded-lg px-2 py-1 text-xs font-bold text-red-500"
                        >
                          {t.delete}
                        </button>
                      </div>
                    )
                  )}
                </div>
              </div>
            )}

          </section>

          {/* PREVIEW */}
          <section className="rounded-3xl bg-slate-200 p-4 shadow-inner md:p-8">

            <div className="mb-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

              <div>
                <h2 className="text-xl font-black">
                  {t.posterPreview}
                </h2>

                <p className="text-sm text-slate-500">
                  1080 × 1350 •{" "}
                  {
                    selectedTemplateData.name
                  }
                </p>
              </div>

              <button
                type="button"
                onClick={
                  downloadPoster
                }
                disabled={
                  downloading
                }
                data-download-ignore="true"
                className="rounded-xl px-5 py-3 font-black text-white shadow-lg disabled:cursor-not-allowed disabled:opacity-60"
                style={{
                  background: accent,
                }}
              >
                {downloading
                  ? "Preparing..."
                  : t.download}
              </button>

            </div>

            <div className="mx-auto w-full max-w-[620px]">

              <div
                ref={posterRef}
                className="relative mx-auto overflow-hidden bg-white shadow-2xl"
                style={{
                  width: "100%",
                  aspectRatio:
                    "1080 / 1350",
                  containerType:
                    "inline-size",
                }}
              >

                {selectedTemplate ===
                  "red-campaign" && (
                  <RedCampaignPoster
                    party={selectedParty}
                    state={
                      localizedStateName
                    }
                    title={title}
                    name={name}
                    position={position}
                    slogan={slogan}
                    photo={photo}
                    t={t}
                  />
                )}

                {selectedTemplate ===
                  "professional" && (
                  <ProfessionalPoster
                    party={selectedParty}
                    state={
                      localizedStateName
                    }
                    title={title}
                    name={name}
                    position={position}
                    slogan={slogan}
                    photo={photo}
                    t={t}
                  />
                )}

                {selectedTemplate ===
                  "meeting" && (
                  <MeetingPoster
                    party={selectedParty}
                    state={
                      localizedStateName
                    }
                    title={title}
                    name={name}
                    position={position}
                    slogan={slogan}
                    photo={photo}
                    t={t}
                  />
                )}

                {selectedTemplate ===
                  "social" && (
                  <SocialPoster
                    party={selectedParty}
                    state={
                      localizedStateName
                    }
                    title={title}
                    name={name}
                    position={position}
                    slogan={slogan}
                    photo={photo}
                    t={t}
                  />
                )}

              </div>
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}

/* =========================================================
   PARTY LOGO
========================================================= */

function PartyLogo({
  party,
  className = "",
}: {
  party: Party;
  className?: string;
}) {
  const [logoFailed, setLogoFailed] =
    useState(false);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
    >
      {!logoFailed ? (
        <img
          src={party.logo}
          alt={party.fallback}
          className="h-full w-full object-contain"
          crossOrigin="anonymous"
          onError={() =>
            setLogoFailed(true)
          }
        />
      ) : (
        <span
          className="font-black"
          style={{
            color: party.color,
            fontSize: "2.2cqw",
          }}
        >
          {party.fallback}
        </span>
      )}
    </div>
  );
}

/* =========================================================
   LEADER PHOTO
========================================================= */

function LeaderPhoto({
  photo,
  name,
  className,
  t,
}: {
  photo: string;
  name: string;
  className: string;
  t: Translation;
}) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name || t.leader}
        crossOrigin="anonymous"
        className={className}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-slate-200 text-center font-bold text-slate-500`}
      style={{
        fontSize: "2.2cqw",
      }}
    >
      {t.leaderPhoto}
    </div>
  );
}

/* =========================================================
   RED CAMPAIGN
========================================================= */

function RedCampaignPoster({
  party,
  state,
  title,
  name,
  position,
  slogan,
  photo,
  t,
}: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          `linear-gradient(145deg, ${party.color} 0%, ${party.color} 45%, #111827 45%, #111827 100%)`,
      }}
    >

      <div className="flex h-[18%] shrink-0 items-center justify-between px-[6%]">

        <div className="min-w-0">
          <div className="text-[1.45cqw] font-bold uppercase tracking-[0.15em] text-white/80">
            {t.officialCampaign}
          </div>

          <div className="mt-1 truncate text-[2.6cqw] font-black text-white">
            {party.name}
          </div>

          <div className="text-[1.5cqw] font-bold text-white/80">
            {state}
          </div>
        </div>

        <PartyLogo
          party={party}
          className="h-[8cqw] w-[8cqw] max-h-[72px] max-w-[72px]"
        />

      </div>

      <div className="h-[18%] shrink-0 px-[6%] pt-[1%]">
        <div className="line-clamp-2 max-w-[88%] text-[4.1cqw] font-black uppercase leading-[0.95] text-white">
          {title || t.yourTitle}
        </div>

        <div className="mt-[2%] h-[3px] w-[14%] rounded-full bg-white" />
      </div>

      <div className="relative flex h-[43%] shrink-0 items-end justify-center">

        <div className="absolute bottom-0 h-[88%] w-[48%] rounded-t-[45%] bg-white/10" />

        <LeaderPhoto
          photo={photo}
          name={name}
          t={t}
          className="relative z-10 h-[88%] w-[46%] rounded-t-[45%] object-cover object-top"
        />

      </div>

      <div className="relative z-20 h-[21%] shrink-0 bg-white px-[6%] py-[3%]">

        <div
          className="line-clamp-1 text-[3.4cqw] font-black uppercase leading-none"
          style={{
            color: party.color,
          }}
        >
          {name || t.leaderName}
        </div>

        <div className="mt-1 line-clamp-1 text-[1.45cqw] font-bold uppercase tracking-wider text-slate-700">
          {position || t.leader}
        </div>

        <div className="mt-[2%] line-clamp-2 text-[1.55cqw] font-semibold leading-tight text-slate-600">
          {slogan || t.yourSlogan}
        </div>

        <div
          className="mt-[1.5%] text-[1.25cqw] font-black uppercase tracking-widest"
          style={{
            color: party.color,
          }}
        >
          {state}
        </div>

      </div>
    </div>
  );
}

/* =========================================================
   PROFESSIONAL
========================================================= */

function ProfessionalPoster({
  party,
  state,
  title,
  name,
  position,
  slogan,
  photo,
  t,
}: PosterProps) {
  return (
    <div className="absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-white">

      <div
        className="h-[2%] shrink-0"
        style={{
          background: party.color,
        }}
      />

      <div className="flex h-[16%] shrink-0 items-center justify-between px-[7%]">

        <div className="min-w-0">
          <div
            className="text-[1.45cqw] font-black uppercase tracking-[0.2em]"
            style={{
              color: party.color,
            }}
          >
            {party.fallback}
          </div>

          <div className="mt-1 truncate text-[2.5cqw] font-black text-slate-900">
            {party.name}
          </div>

          <div className="text-[1.45cqw] font-bold text-slate-500">
            {state}
          </div>
        </div>

        <PartyLogo
          party={party}
          className="h-[8.5cqw] w-[8.5cqw] max-h-[78px] max-w-[78px]"
        />

      </div>

      <div className="h-[19%] shrink-0 px-[7%]">

        <div className="text-[1.45cqw] font-bold uppercase tracking-[0.15em] text-slate-400">
          {t.specialMessage}
        </div>

        <div className="mt-[1%] line-clamp-2 text-[4.1cqw] font-black leading-[0.95] text-slate-900">
          {title ||
            t.posterTitleDefault}
        </div>

        <div
          className="mt-[3%] h-[3px] w-[13%]"
          style={{
            background: party.color,
          }}
        />

      </div>

      <div className="flex h-[42%] shrink-0 items-end justify-center">

        <div
          className="h-[88%] w-[47%] overflow-hidden rounded-t-[40%] border-[5px] border-slate-50 shadow-2xl"
          style={{
            boxShadow:
              `0 20px 50px ${party.color}30`,
          }}
        >
          <LeaderPhoto
            photo={photo}
            name={name}
            t={t}
            className="h-full w-full object-cover object-top"
          />
        </div>

      </div>

      <div
        className="h-[21%] shrink-0 border-t-4 px-[7%] py-[3%]"
        style={{
          borderColor: party.color,
        }}
      >

        <div className="line-clamp-1 text-[3.3cqw] font-black text-slate-900">
          {name || t.leaderName}
        </div>

        <div
          className="mt-1 line-clamp-1 text-[1.45cqw] font-black uppercase tracking-widest"
          style={{
            color: party.color,
          }}
        >
          {position || t.leader}
        </div>

        <div className="mt-[2%] line-clamp-2 text-[1.5cqw] font-semibold leading-tight text-slate-500">
          {slogan || t.yourSlogan}
        </div>

        <div
          className="mt-[1.5%] text-[1.2cqw] font-black uppercase tracking-widest"
          style={{
            color: party.color,
          }}
        >
          {state}
        </div>

      </div>
    </div>
  );
}

/* =========================================================
   MEETING
========================================================= */

function MeetingPoster({
  party,
  state,
  title,
  name,
  position,
  slogan,
  photo,
  t,
}: PosterProps) {
  return (
    <div className="absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-white">

      <div
        className="h-[37%] shrink-0 px-[7%] pt-[5%]"
        style={{
          background:
            `linear-gradient(180deg, ${party.color}, ${party.color}90)`,
        }}
      >

        <div className="flex items-start justify-between">

          <div className="min-w-0">

            <div className="text-[1.45cqw] font-bold uppercase tracking-[0.15em] text-white/80">
              {t.publicMeeting}
            </div>

            <div className="mt-[2%] line-clamp-2 text-[4.1cqw] font-black leading-[0.95] text-white">
              {title ||
                t.publicMeetingDefault}
            </div>

            <div className="mt-[2%] text-[1.45cqw] font-bold text-white/80">
              {state}
            </div>

          </div>

          <PartyLogo
            party={party}
            className="h-[8cqw] w-[8cqw] max-h-[72px] max-w-[72px]"
          />

        </div>

        <div className="mt-[5%] line-clamp-2 rounded-2xl bg-black/15 px-[4%] py-[3%] text-[1.5cqw] font-semibold leading-tight text-white">
          {slogan ||
            t.yourSlogan}
        </div>

      </div>

      <div className="relative flex h-[43%] shrink-0 items-end justify-center">

        <div className="absolute bottom-0 h-full w-[52%] rounded-t-[50%] bg-slate-100" />

        <LeaderPhoto
          photo={photo}
          name={name}
          t={t}
          className="relative z-10 h-[88%] w-[48%] rounded-t-[45%] object-cover object-top shadow-2xl"
        />

      </div>

      <div className="relative z-20 h-[20%] shrink-0 rounded-t-[30px] bg-white px-[7%] py-[3%]">

        <div className="text-[1.35cqw] font-black uppercase tracking-[0.15em] text-slate-400">
          {t.chiefSpeaker}
        </div>

        <div
          className="mt-1 line-clamp-1 text-[3.3cqw] font-black leading-none"
          style={{
            color: party.color,
          }}
        >
          {name || t.leaderName}
        </div>

        <div className="mt-1 line-clamp-1 text-[1.45cqw] font-bold text-slate-700">
          {position || t.leader}
        </div>

        <div
          className="mt-[2%] text-[1.2cqw] font-black uppercase tracking-widest"
          style={{
            color: party.color,
          }}
        >
          {party.name} • {state}
        </div>

      </div>
    </div>
  );
}

/* =========================================================
   SOCIAL
========================================================= */

function SocialPoster({
  party,
  state,
  title,
  name,
  position,
  slogan,
  photo,
  t,
}: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden"
      style={{
        background:
          `linear-gradient(135deg, ${party.color}, #020617 65%)`,
      }}
    >

      <div className="flex h-[13%] shrink-0 items-center justify-between px-[6%]">

        <div className="rounded-full bg-white/15 px-[4%] py-[2%] text-[1.35cqw] font-black uppercase tracking-widest text-white">
          {party.fallback} • {state}
        </div>

        <PartyLogo
          party={party}
          className="h-[7.5cqw] w-[7.5cqw] max-h-[68px] max-w-[68px] shadow-lg"
        />

      </div>

      <div className="h-[23%] shrink-0 px-[6%] pt-[3%]">

        <div className="line-clamp-2 max-w-[92%] text-[4.2cqw] font-black leading-[0.92] text-white">
          {title || t.yourStory}
        </div>

        <div className="mt-[3%] line-clamp-2 max-w-[88%] text-[1.5cqw] font-semibold leading-tight text-white/75">
          {slogan ||
            t.yourSlogan}
        </div>

      </div>

      <div className="relative flex h-[44%] shrink-0 items-end justify-center">

        <div className="absolute bottom-0 h-[92%] w-[54%] rounded-[30px] bg-white/10" />

        <LeaderPhoto
          photo={photo}
          name={name}
          t={t}
          className="relative z-10 h-[88%] w-[48%] rounded-[28px] object-cover object-top shadow-2xl"
        />

      </div>

      <div className="relative z-20 h-[20%] shrink-0 rounded-t-[30px] bg-white px-[6%] py-[3%]">

        <div className="line-clamp-1 text-[3.3cqw] font-black text-slate-900">
          {name || t.leaderName}
        </div>

        <div
          className="mt-1 line-clamp-1 text-[1.4cqw] font-black uppercase tracking-[0.15em]"
          style={{
            color: party.color,
          }}
        >
          {position || t.leader}
        </div>

        <div className="mt-[3%] flex items-center justify-between">

          <span className="text-[1.2cqw] font-semibold text-slate-400">
            {t.officialPoster}
          </span>

          <span
            className="rounded-full px-[3%] py-[1.5%] text-[1.2cqw] font-black text-white"
            style={{
              background: party.color,
            }}
          >
            {party.fallback}
          </span>

        </div>

      </div>
    </div>
  );
}