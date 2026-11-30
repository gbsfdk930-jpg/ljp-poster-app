"use client";

import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
  type CSSProperties,
} from "react";
import { toPng } from "html-to-image";
import { supabase } from "@/lib/supabase";

type LanguageId = "en" | "pa" | "hi";
type BackgroundMode = "solid" | "gradient" | "pattern";

type Leader = {
  id: string;
  name: string;
  position: string;
  photo: string;
  extraPhoto?: string;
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

type FestivalOccasion = {
  id: string;
  name: string;
  icon: string;
  description?: string;
  category?: string;
  access?: "free" | "pro";
  featured?: boolean;
};

const parties: Party[] = [
  {
    id: "ljp",
    name: "Lok Janshakti Party",
    color: "#16a34a",
    logo: "/assets/party-logos/ljp.png",
    fallback: "LJP",
  },
  {
    id: "bjp",
    name: "Bharatiya Janata Party",
    color: "#f97316",
    logo: "/assets/party-logos/bjp-logo.png",
    fallback: "BJP",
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

const allPartyIds = ["ljp", "bjp", "congress", "aap", "sad"];

const statePartyMap: Record<string, string[]> = {
  punjab: allPartyIds,
  haryana: allPartyIds,
  himachal: allPartyIds,
  delhi: allPartyIds,
  rajasthan: allPartyIds,
  "uttar-pradesh": allPartyIds,
  uttarakhand: allPartyIds,
  "jammu-kashmir": allPartyIds,
  ladakh: allPartyIds,
  chandigarh: allPartyIds,
  maharashtra: allPartyIds,
  gujarat: allPartyIds,
  "madhya-pradesh": allPartyIds,
  bihar: allPartyIds,
  jharkhand: allPartyIds,
  "west-bengal": allPartyIds,
  odisha: allPartyIds,
  chhattisgarh: allPartyIds,
  goa: allPartyIds,
  karnataka: allPartyIds,
  kerala: allPartyIds,
  "tamil-nadu": allPartyIds,
  telangana: allPartyIds,
  "andhra-pradesh": allPartyIds,
  assam: allPartyIds,
  "arunachal-pradesh": allPartyIds,
  manipur: allPartyIds,
  meghalaya: allPartyIds,
  mizoram: allPartyIds,
  nagaland: allPartyIds,
  sikkim: allPartyIds,
  tripura: allPartyIds,
  puducherry: allPartyIds,
  andaman: allPartyIds,
  "dadra-nagar-haveli": allPartyIds,
  lakshadweep: allPartyIds,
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

const stateTranslations: Record<string, Record<LanguageId, string>> = {
  punjab: { en: "Punjab", pa: "\u0a2a\u0a70\u0a1c\u0a3e\u0a2c", hi: "\u092a\u0902\u091c\u093e\u092c" },
  haryana: { en: "Haryana", pa: "\u0a39\u0a30\u0a3f\u0a06\u0a23\u0a3e", hi: "\u0939\u0930\u093f\u092f\u093e\u0923\u093e" },
  himachal: { en: "Himachal Pradesh", pa: "\u0a39\u0a3f\u0a2e\u0a3e\u0a1a\u0a32 \u0a2a\u0a4d\u0a30\u0a26\u0a47\u0a38\u0a3c", hi: "\u0939\u093f\u092e\u093e\u091a\u0932 \u092a\u094d\u0930\u0926\u0947\u0936" },
  delhi: { en: "Delhi", pa: "\u0a26\u0a3f\u0a71\u0a32\u0a40", hi: "\u0926\u093f\u0932\u094d\u0932\u0940" },
  rajasthan: { en: "Rajasthan", pa: "\u0a30\u0a3e\u0a1c\u0a38\u0a25\u0a3e\u0a28", hi: "\u0930\u093e\u091c\u0938\u094d\u0925\u093e\u0928" },
  "uttar-pradesh": { en: "Uttar Pradesh", pa: "\u0a09\u0a71\u0a24\u0a30 \u0a2a\u0a4d\u0a30\u0a26\u0a47\u0a38\u0a3c", hi: "\u0909\u0924\u094d\u0924\u0930 \u092a\u094d\u0930\u0926\u0947\u0936" },
  uttarakhand: { en: "Uttarakhand", pa: "\u0a09\u0a71\u0a24\u0a30\u0a3e\u0a16\u0a70\u0a21", hi: "\u0909\u0924\u094d\u0924\u0930\u093e\u0916\u0902\u0921" },
  "jammu-kashmir": { en: "Jammu & Kashmir", pa: "\u0a1c\u0a2e\u0a42\u0a70 \u0a24\u0a47 \u0a15\u0a38\u0a3c\u0a2e\u0a40\u0a30", hi: "\u091c\u092e\u094d\u092e\u0942 \u0914\u0930 \u0915\u0936\u094d\u092e\u0940\u0930" },
  ladakh: { en: "Ladakh", pa: "\u0a32\u0a26\u0a3e\u0a16", hi: "\u0932\u0926\u093e\u0916" },
  chandigarh: { en: "Chandigarh", pa: "\u0a1a\u0a70\u0a21\u0a40\u0a17\u0a5c\u0a4d\u0a39", hi: "\u091a\u0902\u0921\u0940\u0917\u0922\u093c" },
  maharashtra: { en: "Maharashtra", pa: "\u0a2e\u0a39\u0a3e\u0a30\u0a3e\u0a38\u0a3c\u0a1f\u0a30", hi: "\u092e\u0939\u093e\u0930\u093e\u0937\u094d\u091f\u094d\u0930" },
  gujarat: { en: "Gujarat", pa: "\u0a17\u0a41\u0a1c\u0a30\u0a3e\u0a24", hi: "\u0917\u0941\u091c\u0930\u093e\u0924" },
  "madhya-pradesh": { en: "Madhya Pradesh", pa: "\u0a2e\u0a71\u0a27 \u0a2a\u0a4d\u0a30\u0a26\u0a47\u0a38\u0a3c", hi: "\u092e\u0927\u094d\u092f \u092a\u094d\u0930\u0926\u0947\u0936" },
  bihar: { en: "Bihar", pa: "\u0a2c\u0a3f\u0a39\u0a3e\u0a30", hi: "\u092c\u093f\u0939\u093e\u0930" },
  jharkhand: { en: "Jharkhand", pa: "\u0a1d\u0a3e\u0a30\u0a16\u0a70\u0a21", hi: "\u091d\u093e\u0930\u0916\u0902\u0921" },
  "west-bengal": { en: "West Bengal", pa: "\u0a2a\u0a38\u0a1b\u0a2e\u0a40 \u0a2c\u0a70\u0a17\u0a3e\u0a32", hi: "\u092a\u0936\u094d\u091a\u093f\u092e \u092c\u0902\u0917\u093e\u0932" },
  odisha: { en: "Odisha", pa: "\u0a13\u0a21\u0a3c\u0a40\u0a38\u0a3c\u0a3e", hi: "\u0913\u0921\u093f\u0936\u093e" },
  chhattisgarh: { en: "Chhattisgarh", pa: "\u0a1b\u0a24\u0a40\u0a38\u0a17\u0a5c\u0a4d\u0a39", hi: "\u091b\u0924\u094d\u0924\u0940\u0938\u0917\u0922\u093c" },
  goa: { en: "Goa", pa: "\u0a17\u0a4b\u0a06", hi: "\u0917\u094b\u0935\u093e" },
  karnataka: { en: "Karnataka", pa: "\u0a15\u0a30\u0a28\u0a3e\u0a1f\u0a15", hi: "\u0915\u0930\u094d\u0928\u093e\u091f\u0915" },
  kerala: { en: "Kerala", pa: "\u0a15\u0a47\u0a30\u0a32", hi: "\u0915\u0947\u0930\u0932" },
  "tamil-nadu": { en: "Tamil Nadu", pa: "\u0a24\u0a2e\u0a3f\u0a32 \u0a28\u0a3e\u0a21\u0a42", hi: "\u0924\u092e\u093f\u0932 \u0928\u093e\u0921\u0941" },
  telangana: { en: "Telangana", pa: "\u0a24\u0a47\u0a32\u0a70\u0a17\u0a3e\u0a23\u0a3e", hi: "\u0924\u0947\u0932\u0902\u0917\u093e\u0928\u093e" },
  "andhra-pradesh": { en: "Andhra Pradesh", pa: "\u0a06\u0a02\u0a27\u0a30\u0a3e \u0a2a\u0a4d\u0a30\u0a26\u0a47\u0a38\u0a3c", hi: "\u0906\u0902\u0927\u094d\u0930 \u092a\u094d\u0930\u0926\u0947\u0936" },
  assam: { en: "Assam", pa: "\u0a05\u0a38\u0a3e\u0a2e", hi: "\u0905\u0938\u092e" },
  "arunachal-pradesh": { en: "Arunachal Pradesh", pa: "\u0a05\u0a30\u0a41\u0a23\u0a3e\u0a1a\u0a32 \u0a2a\u0a4d\u0a30\u0a26\u0a47\u0a38\u0a3c", hi: "\u0905\u0930\u0941\u0923\u093e\u091a\u0932 \u092a\u094d\u0930\u0926\u0947\u0936" },
  manipur: { en: "Manipur", pa: "\u0a2e\u0a23\u0a40\u0a2a\u0a41\u0a30", hi: "\u092e\u0923\u093f\u092a\u0941\u0930" },
  meghalaya: { en: "Meghalaya", pa: "\u0a2e\u0a47\u0a18\u0a3e\u0a32\u0a3f\u0a06", hi: "\u092e\u0947\u0918\u093e\u0932\u092f" },
  mizoram: { en: "Mizoram", pa: "\u0a2e\u0a3f\u0a1c\u0a3c\u0a4b\u0a30\u0a2e", hi: "\u092e\u093f\u091c\u093c\u094b\u0930\u092e" },
  nagaland: { en: "Nagaland", pa: "\u0a28\u0a3e\u0a17\u0a3e\u0a32\u0a48\u0a02\u0a21", hi: "\u0928\u093e\u0917\u093e\u0932\u0948\u0902\u0921" },
  sikkim: { en: "Sikkim", pa: "\u0a38\u0a3f\u0a71\u0a15\u0a3f\u0a2e", hi: "\u0938\u093f\u0915\u094d\u0915\u093f\u092e" },
  tripura: { en: "Tripura", pa: "\u0a24\u0a4d\u0a30\u0a3f\u0a2a\u0a41\u0a30\u0a3e", hi: "\u0924\u094d\u0930\u093f\u092a\u0941\u0930\u093e" },
  puducherry: { en: "Puducherry", pa: "\u0a2a\u0a41\u0a26\u0a41\u0a1a\u0a47\u0a30\u0a40", hi: "\u092a\u0941\u0926\u0941\u091a\u0947\u0930\u0940" },
  andaman: { en: "Andaman & Nicobar Islands", pa: "\u0a05\u0a70\u0a21\u0a47\u0a2e\u0a3e\u0a28 \u0a24\u0a47 \u0a28\u0a3f\u0a15\u0a4b\u0a2c\u0a3e\u0a30 \u0a1f\u0a3e\u0a70\u0a2a\u0a42", hi: "\u0905\u0902\u0921\u092e\u093e\u0928 \u0914\u0930 \u0928\u093f\u0915\u094b\u092c\u093e\u0930 \u0926\u094d\u0935\u0940\u092a" },
  "dadra-nagar-haveli": {
    en: "Dadra & Nagar Haveli and Daman & Diu",
    pa: "\u0a26\u0a3e\u0a26\u0a30\u0a3e \u0a24\u0a47 \u0a28\u0a17\u0a30 \u0a39\u0a35\u0a47\u0a32\u0a40 \u0a05\u0a24\u0a47 \u0a26\u0a2e\u0a23 \u0a24\u0a47 \u0a26\u0a40\u0a35",
    hi: "\u0926\u093e\u0926\u0930\u093e \u0914\u0930 \u0928\u0917\u0930 \u0939\u0935\u0947\u0932\u0940 \u0914\u0930 \u0926\u092e\u0928 \u0914\u0930 \u0926\u0940\u0935",
  },
  lakshadweep: { en: "Lakshadweep", pa: "\u0a32\u0a15\u0a38\u0a3c\u0a26\u0a40\u0a2a", hi: "\u0932\u0915\u094d\u0937\u0926\u094d\u0935\u0940\u092a" },
};

const templates: Template[] = [
  {
    id: "political",
    name: "Political",
    description: "Political poster design",
  },
  {
    id: "joining",
    name: "Joining",
    description: "Joining / welcome design",
  },
  {
    id: "meeting",
    name: "Meeting Poster",
    description: "Meeting / event design",
  },
  {
    id: "festival",

    name: "AI Studio",
    description: "Festival & celebration design",
  },
];

const festivalOccasions: FestivalOccasion[] = [
  { id: "diwali", name: "Diwali", icon: "\u{1F4A1}", category: "Festival", access: "free", featured: true },
  { id: "holi", name: "Holi", icon: "\u{1F3A8}" },
  { id: "dussehra", name: "Dussehra", icon: "\u{1F6D5}" },
  { id: "janmashtami", name: "Janmashtami", icon: "\u{1F98A}" },
  { id: "ram-navami", name: "Ram Navami", icon: "\u{1F6D5}" },
  { id: "maha-shivratri", name: "Maha Shivratri", icon: "\u{1F56F}" },
  { id: "ganesh-chaturthi", name: "Ganesh Chaturthi", icon: "\u{1F338}" },
  { id: "navratri", name: "Navratri", icon: "\u{1F3A8}" },
  { id: "raksha-bandhan", name: "Raksha Bandhan", icon: "\u{1F525}" },
{ id: "lohri", name: "Lohri", icon: "\u{1F525}" },
  { id: "baisakhi", name: "Baisakhi", icon: "\u{1F4A1}" },
  { id: "gurpurab", name: "Gurpurab", icon: "\u{1F56F}" },
  {
    id: "guru-nanak-prakash-purab",
    name: "Guru Nanak Prakash Purab",
    icon: "\u{1F451}",
  },
  {
    id: "guru-gobind-singh-prakash-purab",
    name: "Guru Gobind Singh Prakash Purab",
    icon: "\u{1F56F}",
  },
{ id: "hola-mohalla", name: "Hola Mohalla", icon: "\u{1F3C7}" },
  { id: "bandi-chhor-divas", name: "Bandi Chhor Divas", icon: "\u{1F5E1}\u{FE0F}" },
  {
    id: "shaheedi-general",
    name: "Shaheedi",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-chaar-sahibzade",
    name: "Chaar Sahibzade Shaheedi",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-mata-gujri",
    name: "Mata Gujri Ji Shaheedi",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-sahibzade",
    name: "Sahibzade Shaheedi",
    icon: "\u{1F319}",
  },
  {
    id: "shaheedi-baba-deep-singh",
    name: "Baba Deep Singh Ji",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-banda-singh-bahadur",
    name: "Banda Singh Bahadur",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-bhai-mani-singh",
    name: "Bhai Mani Singh Ji",
    icon: "\u{262A}\u{FE0F}",
  },
  {
    id: "shaheedi-bhai-taru-singh",
    name: "Bhai Taru Singh Ji",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-bhai-jaita",
    name: "Bhai Jaita Ji",
    icon: "\u{1F56F}",
  },
{ id: "eid-ul-fitr", name: "Eid-ul-Fitr", icon: "\u{2728}" },
  { id: "eid-ul-adha", name: "Eid-ul-Adha", icon: "\u{1F319}" },
  { id: "muharram", name: "Muharram", icon: "\u{1F319}" },
  { id: "milad-un-nabi", name: "Milad-un-Nabi", icon: "\u{1F64F}" },
{ id: "christmas", name: "Christmas", icon: "\u{1F384}" },
  { id: "good-friday", name: "Good Friday", icon: "\u{1F389}" },
  { id: "easter", name: "Easter", icon: "\u{1F56F}" },
  {
    id: "mahavir-jayanti",
    name: "Mahavir Jayanti",
    icon: "\u{1F4A1}",
  },
  { id: "paryushan", name: "Paryushan", icon: "\u{1F1EE}\u{1F1F3}" },
  {
    id: "buddha-purnima",
    name: "Buddha Purnima",
    icon: "\u{1F3AF}",
  },
  {
    id: "parsi-new-year",
    name: "Parsi New Year",
    icon: "\u{1F33E}",
  },
  {
    id: "republic-day",
    name: "Republic Day",
    icon: "\u{1F1EE}\u{1F1F3}",
  },
  {
    id: "independence-day",
    name: "Independence Day",
    icon: "\u{1F1EE}\u{1F1F3}",
  },
  {
    id: "gandhi-jayanti",
    name: "Gandhi Jayanti",
    icon: "\u{1F54A}",
  },
  {
    id: "constitution-day",
    name: "Constitution Day",
    icon: "\u{1F4DC}",
  },
  {
    id: "national-youth-day",
    name: "National Youth Day",
    icon: "\u{1F31F}",
  },
  {
    id: "teachers-day",
    name: "Teachers' Day",
    icon: "\u{1F4DA}",
  },
  {
    id: "childrens-day",
    name: "Children's Day",
    icon: "\u{1F476}",
  },
  {
    id: "community",
    name: "Community Celebration",
    icon: "\u{1F389}",
  },
  {
    id: "guru-ravidas-jayanti",
    name: "Guru Ravidas Jayanti",
    icon: "\u{1F4A1}",
  },
  {
    id: "shaheedi-guru-arjan-dev",
    name: "Guru Arjan Dev Ji Shaheedi",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-guru-tegh-bahadur",
    name: "Guru Tegh Bahadur Ji Shaheedi",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-bhagat-singh",
    name: "Bhagat Singh Shaheedi Diwas",
    icon: "\u{1F56F}",
  },
  {
    id: "shaheedi-udham-singh",
    name: "Udham Singh Shaheedi Diwas",
    icon: "\u{1F56F}",
  },  {
    id: "makar-sankranti",
    name: "Makar Sankranti",
    icon: "\u{1F305}",
  },
  {
    id: "basant-panchami",
    name: "Basant Panchami",
    icon: "\u{1F33C}",
  },
  {
    id: "hanuman-jayanti",
    name: "Hanuman Jayanti",
    icon: "\u{1F981}",
  },
  {
    id: "parshuram-jayanti",
    name: "Parshuram Jayanti",
    icon: "\u{1F56F}",
  },
  {
    id: "kabir-jayanti",
    name: "Kabir Jayanti",
    icon: "\u{1F4A1}",
  },
  {
    id: "rath-yatra",
    name: "Rath Yatra",
    icon: "\u{1F6D5}",
  },
  {
    id: "karwa-chauth",
    name: "Karwa Chauth",
    icon: "\u{1F319}",
  },
  {
    id: "govardhan-puja",
    name: "Govardhan Puja",
    icon: "\u{1F33F}",
  },
  {
    id: "bhai-dooj",
    name: "Bhai Dooj",
    icon: "\u{1F491}",
  },
  {
    id: "chhath-puja",
    name: "Chhath Puja",
    icon: "\u{1F305}",
  },
  {
    id: "vishwakarma-day",
    name: "Vishwakarma Day",
    icon: "\u{1F6E0}",
  },
  {
    id: "pongal",
    name: "Pongal",
    icon: "\u{1FAD5}",
  },
  {
    id: "onam",
    name: "Onam",
    icon: "\u{1F33C}",
  },
  {
    id: "vishu",
    name: "Vishu",
    icon: "\u{1F33C}",
  },
  {
    id: "bihu",
    name: "Bihu",
    icon: "\u{1F3B6}",
  },
  {
    id: "ugadi",
    name: "Ugadi",
    icon: "\u{1F33F}",
  },
  {
    id: "gudi-padwa",
    name: "Gudi Padwa",
    icon: "\u{1F3F3}",
  },
  {
    id: "cheti-chand",
    name: "Cheti Chand",
    icon: "\u{1F31F}",
  },
  {
    id: "shab-e-barat",
    name: "Shab-e-Barat",
    icon: "\u{1F319}",
  },
  {
    id: "jamat-ul-vida",
    name: "Jamat-ul-Vida",
    icon: "\u{1F54C}",
  },
  {
    id: "shab-e-meraj",
    name: "Shab-e-Meraj",
    icon: "\u{1F319}",
  },
  {
    id: "palm-sunday",
    name: "Palm Sunday",
    icon: "\u{1F33F}",
  },
  {
    id: "ambedkar-jayanti",
    name: "Ambedkar Jayanti",
    icon: "\u{1F4DA}",
  },
  {
    id: "national-unity-day",
    name: "National Unity Day",
    icon: "\u{1F1EE}\u{1F1F3}",
  },
  {
    id: "national-science-day",
    name: "National Science Day",
    icon: "\u{1F52C}",
  },
  {
    id: "international-yoga-day",
    name: "International Yoga Day",
    icon: "\u{1F9D8}",
  },
  {
    id: "world-environment-day",
    name: "World Environment Day",
    icon: "\u{1F33F}",
  },];

const occasionTranslations: Record<string, string> = {
  "diwali": "ਦੀਵਾਲੀ",
  "holi": "ਹੋਲੀ",
  "dussehra": "ਦੁਸਹਿਰਾ",
  "janmashtami": "ਜਨਮਾਸ਼ਟਮੀ",
  "ram-navami": "ਰਾਮ ਨੌਮੀ",
  "maha-shivratri": "ਮਹਾ ਸ਼ਿਵਰਾਤਰੀ",
  "ganesh-chaturthi": "ਗਣੇਸ਼ ਚਤੁਰਥੀ",
  "navratri": "ਨਵਰਾਤਰੀ",
  "raksha-bandhan": "ਰੱਖੜੀ",
  "lohri": "ਲੋਹੜੀ",
  "baisakhi": "ਵਿਸਾਖੀ",
  "gurpurab": "ਗੁਰਪੁਰਬ",
  "guru-nanak-prakash-purab": "ਸ੍ਰੀ ਗੁਰੂ ਨਾਨਕ ਦੇਵ ਜੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ",
  "guru-gobind-singh-prakash-purab": "ਸ੍ਰੀ ਗੁਰੂ ਗੋਬਿੰਦ ਸਿੰਘ ਜੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ",
  "hola-mohalla": "ਹੋਲਾ ਮਹੱਲਾ",
  "bandi-chhor-divas": "ਬੰਦੀ ਛੋੜ ਦਿਵਸ",
  "shaheedi-general": "ਸ਼ਹੀਦੀ ਦਿਵਸ",
  "shaheedi-chaar-sahibzade": "ਚਾਰ ਸਾਹਿਬਜ਼ਾਦਿਆਂ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-mata-gujri": "ਮਾਤਾ ਗੁਜਰੀ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-sahibzade": "ਸਾਹਿਬਜ਼ਾਦਿਆਂ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-baba-deep-singh": "ਬਾਬਾ ਦੀਪ ਸਿੰਘ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-banda-singh-bahadur": "ਬਾਬਾ ਬੰਦਾ ਸਿੰਘ ਬਹਾਦਰ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-bhai-mani-singh": "ਭਾਈ ਮਨੀ ਸਿੰਘ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-bhai-taru-singh": "ਭਾਈ ਤਾਰੂ ਸਿੰਘ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-bhai-jaita": "ਭਾਈ ਜੈਤਾ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "eid-ul-fitr": "ਈਦ-ਉਲ-ਫ਼ਿਤਰ",
  "eid-ul-adha": "ਈਦ-ਉਲ-ਅਜ਼ਹਾ",
  "muharram": "ਮੁਹੱਰਮ",
  "milad-un-nabi": "ਈਦ-ਮਿਲਾਦੁਨ-ਨਬੀ",
  "christmas": "ਕ੍ਰਿਸਮਸ",
  "good-friday": "ਗੁੱਡ ਫਰਾਈਡੇ",
  "easter": "ਈਸਟਰ",
  "mahavir-jayanti": "ਮਹਾਵੀਰ ਜਯੰਤੀ",
  "paryushan": "ਪਰਯੂਸ਼ਣ",
  "buddha-purnima": "ਬੁੱਧ ਪੂਰਨਿਮਾ",
  "parsi-new-year": "ਪਾਰਸੀ ਨਵਾਂ ਸਾਲ",
  "republic-day": "ਗਣਤੰਤਰ ਦਿਵਸ",
  "independence-day": "ਆਜ਼ਾਦੀ ਦਿਵਸ",
  "gandhi-jayanti": "ਗਾਂਧੀ ਜਯੰਤੀ",
  "constitution-day": "ਸੰਵਿਧਾਨ ਦਿਵਸ",
  "national-youth-day": "ਰਾਸ਼ਟਰੀ ਯੁਵਾ ਦਿਵਸ",
  "teachers-day": "ਅਧਿਆਪਕ ਦਿਵਸ",
  "childrens-day": "ਬਾਲ ਦਿਵਸ",
  "community": "ਭਾਈਚਾਰਕ ਸਮਾਗਮ",
  "guru-ravidas-jayanti": "ਸ੍ਰੀ ਗੁਰੂ ਰਵਿਦਾਸ ਜੀ ਦਾ ਪ੍ਰਕਾਸ਼ ਪੁਰਬ",
  "shaheedi-guru-arjan-dev": "ਸ੍ਰੀ ਗੁਰੂ ਅਰਜਨ ਦੇਵ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-guru-tegh-bahadur": "ਸ੍ਰੀ ਗੁਰੂ ਤੇਗ ਬਹਾਦਰ ਜੀ ਦੀ ਸ਼ਹੀਦੀ",
  "shaheedi-bhagat-singh": "ਸ਼ਹੀਦ ਭਗਤ ਸਿੰਘ ਜੀ ਦਾ ਸ਼ਹੀਦੀ ਦਿਵਸ",
  "shaheedi-udham-singh": "ਸ਼ਹੀਦ ਊਧਮ ਸਿੰਘ ਜੀ ਦਾ ਸ਼ਹੀਦੀ ਦਿਵਸ",
  "makar-sankranti": "ਮਕਰ ਸੰਕ੍ਰਾਂਤੀ",
  "basant-panchami": "ਬਸੰਤ ਪੰਚਮੀ",
  "hanuman-jayanti": "ਹਨੂਮਾਨ ਜਯੰਤੀ",
  "parshuram-jayanti": "ਪਰਸ਼ੁਰਾਮ ਜਯੰਤੀ",
  "kabir-jayanti": "ਕਬੀਰ ਜਯੰਤੀ",
  "rath-yatra": "ਰੱਥ ਯਾਤਰਾ",
  "karwa-chauth": "ਕਰਵਾ ਚੌਥ",
  "govardhan-puja": "ਗੋਵਰਧਨ ਪੂਜਾ",
  "bhai-dooj": "ਭਾਈ ਦੂਜ",
  "chhath-puja": "ਛੱਠ ਪੂਜਾ",
  "vishwakarma-day": "ਵਿਸ਼ਵਕਰਮਾ ਦਿਵਸ",
  "pongal": "ਪੋਂਗਲ",
  "onam": "ਓਣਮ",
  "vishu": "ਵਿਸ਼ੂ",
  "bihu": "ਬਿਹੂ",
  "ugadi": "ਉਗਾਦੀ",
  "gudi-padwa": "ਗੁੜੀ ਪੜਵਾ",
  "cheti-chand": "ਚੇਟੀ ਚੰਡ",
  "shab-e-barat": "ਸ਼ਬ-ਏ-ਬਰਾਤ",
  "jamat-ul-vida": "ਜੁਮਾਤੁਲ ਵਿਦਾ",
  "shab-e-meraj": "ਸ਼ਬ-ਏ-ਮਿਰਾਜ",
  "palm-sunday": "ਪਾਮ ਸੰਡੇ",
  "ambedkar-jayanti": "ਡਾ. ਅੰਬੇਡਕਰ ਜਯੰਤੀ",
  "national-unity-day": "ਰਾਸ਼ਟਰੀ ਏਕਤਾ ਦਿਵਸ",
  "national-science-day": "ਰਾਸ਼ਟਰੀ ਵਿਗਿਆਨ ਦਿਵਸ",
  "international-yoga-day": "ਅੰਤਰਰਾਸ਼ਟਰੀ ਯੋਗ ਦਿਵਸ",
  "world-environment-day": "ਵਿਸ਼ਵ ਵਾਤਾਵਰਣ ਦਿਵਸ",
};

const getOccasionDisplayName = (
  occasion: FestivalOccasion,
  language: LanguageId
) =>
  language === "pa"
    ? occasionTranslations[occasion.id] || occasion.name
    : occasion.name;

const matchesOccasionSearch = (occasion: FestivalOccasion, value: string) => {
  const query = value.toLowerCase().trim();
  return (
    occasion.name.toLowerCase().startsWith(query) ||
    (occasionTranslations[occasion.id] || "").startsWith(value.trim())
  );
};
const festivalPersonalityImages: Record<string, string> = {
  "guru-gobind-singh-prakash-purab": "/assets/festival-backgrounds/guru-parkas.jpeg",
  "shaheedi-bhagat-singh": "/assets/festival-personalities/bhagat-singh-1929.jpg",
  "shaheedi-mata-gujri": "/assets/festival-personalities/mata-gujri-shaheedi-historical.jpg",
};

const festivalBackgrounds: Record<string, string> = {
  "diwali": "/assets/festival-backgrounds-v2/diwali.svg",
  "holi": "/assets/festival-backgrounds-v2/holi.svg",
  "dussehra": "/assets/festival-backgrounds-v2/dussehra.svg",
  "janmashtami": "/assets/festival-backgrounds-v2/janmashtami.svg",
  "ram-navami": "/assets/festival-backgrounds-v2/ram-navami.svg",
  "maha-shivratri": "/assets/festival-backgrounds-v2/maha-shivratri.svg",
  "ganesh-chaturthi": "/assets/festival-backgrounds-v2/ganesh-chaturthi.svg",
  "navratri": "/assets/festival-backgrounds-v2/navratri.svg",
  "raksha-bandhan": "/assets/festival-backgrounds-v2/raksha-bandhan.svg",
  "lohri": "/assets/festival-backgrounds-v2/lohri.svg",
  "baisakhi": "/assets/festival-backgrounds-v2/baisakhi.svg",
  "gurpurab": "/assets/festival-backgrounds/sikh.jpg",
  "guru-nanak-prakash-purab": "/assets/festival-backgrounds-v2/guru-nanak-prakash-purab.svg",
  "guru-gobind-singh-prakash-purab": "/assets/festival-backgrounds-v2/guru-gobind-singh-prakash-purab.svg",
  "hola-mohalla": "/assets/festival-backgrounds-v2/hola-mohalla.svg",
  "bandi-chhor-divas": "/assets/festival-backgrounds-v2/bandi-chhor-divas.svg",
  "shaheedi-general": "/assets/festival-backgrounds-v2/shaheedi-general.svg",
  "shaheedi-chaar-sahibzade": "/assets/festival-backgrounds-v2/shaheedi-chaar-sahibzade.svg",
  "shaheedi-mata-gujri": "/assets/festival-backgrounds-v2/shaheedi-mata-gujri.svg",
  "shaheedi-sahibzade": "/assets/festival-backgrounds-v2/shaheedi-sahibzade.svg",
  "shaheedi-baba-deep-singh": "/assets/festival-backgrounds-v2/shaheedi-baba-deep-singh.svg",
  "shaheedi-banda-singh-bahadur": "/assets/festival-backgrounds-v2/shaheedi-banda-singh-bahadur.svg",
  "shaheedi-bhai-mani-singh": "/assets/festival-backgrounds-v2/shaheedi-bhai-mani-singh.svg",
  "shaheedi-bhai-taru-singh": "/assets/festival-backgrounds-v2/shaheedi-bhai-taru-singh.svg",
  "shaheedi-bhai-jaita": "/assets/festival-backgrounds-v2/shaheedi-bhai-jaita.svg",
  "eid-ul-fitr": "/assets/festival-backgrounds-v2/eid-ul-fitr.svg",
  "eid-ul-adha": "/assets/festival-backgrounds-v2/eid-ul-adha.svg",
  "muharram": "/assets/festival-backgrounds-v2/muharram.svg",
  "milad-un-nabi": "/assets/festival-backgrounds-v2/milad-un-nabi.svg",
  "christmas": "/assets/festival-backgrounds-v2/christmas.svg",
  "good-friday": "/assets/festival-backgrounds-v2/good-friday.svg",
  "easter": "/assets/festival-backgrounds-v2/easter.svg",
  "mahavir-jayanti": "/assets/festival-backgrounds-v2/mahavir-jayanti.svg",
  "paryushan": "/assets/festival-backgrounds-v2/paryushan.svg",
  "buddha-purnima": "/assets/festival-backgrounds-v2/buddha-purnima.svg",
  "parsi-new-year": "/assets/festival-backgrounds-v2/parsi-new-year.svg",
  "republic-day": "/assets/festival-backgrounds-v2/republic-day.svg",
  "independence-day": "/assets/festival-backgrounds-v2/independence-day.svg",
  "gandhi-jayanti": "/assets/festival-backgrounds-v2/gandhi-jayanti.svg",
  "constitution-day": "/assets/festival-backgrounds-v2/constitution-day.svg",
  "national-youth-day": "/assets/festival-backgrounds-v2/national-youth-day.svg",
  "teachers-day": "/assets/festival-backgrounds-v2/teachers-day.svg",
  "childrens-day": "/assets/festival-backgrounds-v2/childrens-day.svg",
  "community": "/assets/festival-backgrounds-v2/community.svg",
  "guru-ravidas-jayanti": "/assets/festival-backgrounds-v2/guru-ravidas-jayanti.svg",
  "shaheedi-guru-arjan-dev": "/assets/festival-backgrounds-v2/shaheedi-guru-arjan-dev.svg",
  "shaheedi-guru-tegh-bahadur": "/assets/festival-backgrounds-v2/shaheedi-guru-tegh-bahadur.svg",
  "shaheedi-bhagat-singh": "/assets/festival-backgrounds-v2/shaheedi-bhagat-singh.svg",
  "shaheedi-udham-singh": "/assets/festival-backgrounds-v2/shaheedi-udham-singh.svg",
  "makar-sankranti": "/assets/festival-backgrounds-v2/makar-sankranti.svg",
  "basant-panchami": "/assets/festival-backgrounds-v2/basant-panchami.svg",
  "hanuman-jayanti": "/assets/festival-backgrounds-v2/hanuman-jayanti.svg",
  "parshuram-jayanti": "/assets/festival-backgrounds-v2/parshuram-jayanti.svg",
  "kabir-jayanti": "/assets/festival-backgrounds-v2/kabir-jayanti.svg",
  "rath-yatra": "/assets/festival-backgrounds-v2/rath-yatra.svg",
  "karwa-chauth": "/assets/festival-backgrounds-v2/karwa-chauth.svg",
  "govardhan-puja": "/assets/festival-backgrounds-v2/govardhan-puja.svg",
  "bhai-dooj": "/assets/festival-backgrounds-v2/bhai-dooj.svg",
  "chhath-puja": "/assets/festival-backgrounds-v2/chhath-puja.svg",
  "vishwakarma-day": "/assets/festival-backgrounds-v2/vishwakarma-day.svg",
  "pongal": "/assets/festival-backgrounds-v2/pongal.svg",
  "onam": "/assets/festival-backgrounds-v2/onam.svg",
  "vishu": "/assets/festival-backgrounds-v2/vishu.svg",
  "bihu": "/assets/festival-backgrounds-v2/bihu.svg",
  "ugadi": "/assets/festival-backgrounds-v2/ugadi.svg",
  "gudi-padwa": "/assets/festival-backgrounds-v2/gudi-padwa.svg",
  "cheti-chand": "/assets/festival-backgrounds-v2/cheti-chand.svg",
  "shab-e-barat": "/assets/festival-backgrounds-v2/shab-e-barat.svg",
  "jamat-ul-vida": "/assets/festival-backgrounds-v2/jamat-ul-vida.svg",
  "shab-e-meraj": "/assets/festival-backgrounds-v2/shab-e-meraj.svg",
  "palm-sunday": "/assets/festival-backgrounds-v2/palm-sunday.svg",
  "ambedkar-jayanti": "/assets/festival-backgrounds-v2/ambedkar-jayanti.svg",
  "national-unity-day": "/assets/festival-backgrounds-v2/national-unity-day.svg",
  "national-science-day": "/assets/festival-backgrounds-v2/national-science-day.svg",
  "international-yoga-day": "/assets/festival-backgrounds-v2/international-yoga-day.svg",
  "world-environment-day": "/assets/festival-backgrounds-v2/world-environment-day.svg",
};
const occasionCategories = ["Festival", "Sikh & Shaheedi", "Religious", "National", "Community"] as const;

const getOccasionAccess = (occasion: FestivalOccasion) => occasion.access || "free";

const isOccasionPremium = (occasion: FestivalOccasion, dbOccasions: any[]) =>
  occasion.id !== "diwali" &&
  (dbOccasions.find((item) => item.name.toLowerCase().trim() === occasion.name.toLowerCase().trim())?.is_premium === true ||
  getOccasionAccess(occasion) === "pro");

type PosterBackground = {
  id: string;
  name: string;
  file: string;
  access: "free" | "pro";
  category: string;
  featured?: boolean;
};

const posterBackgrounds: PosterBackground[] = [
  {
    id: "classic-red",
    name: "Classic Red",
    file: "/assets/backgrounds/classic-red.svg",
    access: "free",
    category: "Classic",
    featured: true,
  },
  {
    id: "royal-blue",
    name: "Royal Blue",
    file: "/assets/backgrounds/royal-blue.svg",
    access: "free",
    category: "Classic",
  },
  {
    id: "premium-gold",
    name: "Premium Gold",
    file: "/assets/backgrounds/premium-gold.svg",
    access: "free",
    category: "Premium",
    featured: true,
  },
  {
    id: "premium-maroon",
    name: "Premium Maroon",
    file: "/assets/backgrounds/premium-maroon.svg",
    access: "free",
    category: "Premium",
  },
  {
    id: "premium-navy",
    name: "Premium Navy",
    file: "/assets/backgrounds/premium-navy.svg",
    access: "free",
    category: "Premium",
  },
  {
    id: "premium-festive",
    name: "Premium Festive",
    file: "/assets/backgrounds/premium-festive.svg",
    access: "free",
    category: "Premium",
  },
];

const getBackgroundAccess = (background: PosterBackground) =>
  background.access || "free";

const isBackgroundPremium = (background: PosterBackground, dbBackgrounds: any[]) =>
  dbBackgrounds.find((item) => item.name === background.name)?.is_premium === true ||
  getBackgroundAccess(background) === "pro";


const festivalGreetings: Record<
  string,
  Record<LanguageId, string>
> = {
  diwali: {
    en: "Wishing you a very Happy Diwali",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a26\u0a40\u0a35\u0a3e\u0a32\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16 \u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02",
    hi: "\u0906\u092a\u0915\u094b \u0926\u0940\u092a\u093e\u0935\u0932\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901",
  },
  holi: {
    en: "Wishing you a very Happy Holi",
    pa: "\u0a39\u0a4b\u0a32\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a39\u0a3e\u0a30\u0a26\u0a3f\u0a15 \u0a36\u0a41\u0a2d\u0a15\u0a3e\u0a2e\u0a28\u0a3e\u0a35\u0a3e\u0a02!",
    hi: "\u0906\u092a\u0915\u094b \u0939\u094b\u0932\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902!",
  },
  dussehra: {
    en: "Wishing you a very Happy Dussehra",
    pa: "\u0a26\u0a38\u0a39\u0a3f\u0a30\u0a47 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16 \u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02",
    hi: "\u0926\u0936\u0939\u0930\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902",
  },
  janmashtami: {
    en: "Happy Janmashtami",
    pa: "\u0a1c\u0a28\u0a2e \u0a05\u0a38\u0a3c\u0a1f\u0a2e\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16 \u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02",
    hi: "\u091c\u0928\u094d\u092e\u093e\u0937\u094d\u091f\u092e\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902",
  },
  "ram-navami": {
    en: "Happy Ram Navami",
    pa: "\u0a30\u0a3e\u0a2e \u0a28\u0a4c\u0a2e\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16 \u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02",
    hi: "\u0930\u093e\u092e \u0928\u0935\u092e\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902",
  },
  "maha-shivratri": {
    en: "Har Har Mahadev - Happy Maha Shivratri",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2e\u0a39\u0a3e \u0a38\u0a3c\u0a3f\u0a35\u0a30\u0a3e\u0a24\u0a30\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092e\u0939\u093e\u0936\u093f\u0935\u0930\u093e\u0924\u094d\u0930\u093f \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "ganesh-chaturthi": {
    en: "Happy Ganesh Chaturthi",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a23\u0a47\u0a38\u0a3c \u0a1a\u0a24\u0a41\u0a30\u0a25\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0923\u0947\u0936 \u091a\u0924\u0941\u0930\u094d\u0925\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  navratri: {
    en: "Happy Navratri",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a28\u0a35\u0a30\u0a3e\u0a24\u0a30\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0928\u0935\u0930\u093e\u0924\u094d\u0930\u093f \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "raksha-bandhan": {
    en: "Happy Raksha Bandhan",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a30\u0a71\u0a16\u0a5c\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0930\u0915\u094d\u0937\u093e\u092c\u0902\u0927\u0928 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  lohri: {
    en: "Happy Lohri",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a32\u0a4b\u0a39\u0a5c\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0932\u094b\u0939\u0921\u093c\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  baisakhi: {
    en: "Happy Baisakhi",
    pa: "\u0a35\u0a3f\u0a38\u0a3e\u0a16\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16 \u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02",
    hi: "\u092c\u0948\u0938\u093e\u0916\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902",
  },
  gurpurab: {
    en: "Happy Gurpurab",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a41\u0a30\u0a2a\u0a41\u0a30\u0a2c \u0a26\u0a40\u0a06\u0a02 \u0a39\u0a3e\u0a30\u0a26\u0a3f\u0a15 \u0a36\u0a41\u0a2d\u0a15\u0a3e\u0a2e\u0a28\u0a3e\u0a35\u0a3e\u0a02",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0941\u0930\u092a\u0941\u0930\u092c \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902",
  },
  "guru-nanak-prakash-purab": {
    en: "Happy Guru Nanak Dev Ji Prakash Purab",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a41\u0a30\u0a42 \u0a28\u0a3e\u0a28\u0a15 \u0a26\u0a47\u0a35 \u0a1c\u0a40 \u0a26\u0a47 \u0a2a\u0a4d\u0a30\u0a15\u0a3e\u0a38\u0a3c \u0a2a\u0a41\u0a30\u0a2c \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0941\u0930\u0941 \u0928\u093e\u0928\u0915 \u0926\u0947\u0935 \u091c\u0940 \u0915\u0947 \u092a\u094d\u0930\u0915\u093e\u0936 \u092a\u0930\u094d\u0935 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "guru-gobind-singh-prakash-purab": {
    en: "Happy Guru Gobind Singh Ji Prakash Purab",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a41\u0a30\u0a42 \u0a17\u0a4b\u0a2c\u0a3f\u0a70\u0a26 \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a26\u0a47 \u0a2a\u0a4d\u0a30\u0a15\u0a3e\u0a38\u0a3c \u0a2a\u0a41\u0a30\u0a2c \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0941\u0930\u0941 \u0917\u094b\u092c\u093f\u0902\u0926 \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u0947 \u092a\u094d\u0930\u0915\u093e\u0936 \u092a\u0930\u094d\u0935 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "hola-mohalla": {
    en: "Happy Hola Mohalla",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a39\u0a4b\u0a32\u0a3e \u0a2e\u0a39\u0a71\u0a32\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0939\u094b\u0932\u093e \u092e\u094b\u0939\u0932\u094d\u0932\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "bandi-chhor-divas": {
    en: "Happy Bandi Chhor Divas",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2c\u0a70\u0a26\u0a40 \u0a1b\u0a4b\u0a5c \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092c\u0902\u0926\u0940 \u091b\u094b\u0921\u093c \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "shaheedi-general": {
    en: "Tributes and Respect on Shaheedi",
    pa: "\u0a38\u0a3c\u0a39\u0a40\u0a26\u0a3e\u0a02 \u0a26\u0a40 \u0a15\u0a41\u0a30\u0a2c\u0a3e\u0a28\u0a40 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0936\u0939\u0940\u0926\u094b\u0902 \u0915\u0940 \u0915\u0941\u0930\u094d\u092c\u093e\u0928\u0940 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-chaar-sahibzade": {
    en: "Tributes to Chaar Sahibzade",
    pa: "\u0a1a\u0a3e\u0a30 \u0a38\u0a3e\u0a39\u0a3f\u0a2c\u0a1c\u0a3c\u0a3e\u0a26\u0a3f\u0a06\u0a02 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u091a\u093e\u0930 \u0938\u093e\u0939\u093f\u092c\u091c\u093c\u093e\u0926\u094b\u0902 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-mata-gujri": {
    en: "Tributes to Mata Gujri Ji",
    pa: "\u0a2e\u0a3e\u0a24\u0a3e \u0a17\u0a41\u0a1c\u0a30\u0a40 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092e\u093e\u0924\u093e \u0917\u0941\u091c\u0930\u0940 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-sahibzade": {
    en: "Tributes to Sahibzade",
    pa: "\u0a38\u0a3e\u0a39\u0a3f\u0a2c\u0a1c\u0a3c\u0a3e\u0a26\u0a3f\u0a06\u0a02 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0938\u093e\u0939\u093f\u092c\u091c\u093c\u093e\u0926\u094b\u0902 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-baba-deep-singh": {
    en: "Tributes to Baba Deep Singh Ji",
    pa: "\u0a2c\u0a3e\u0a2c\u0a3e \u0a26\u0a40\u0a2a \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092c\u093e\u092c\u093e \u0926\u0940\u092a \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-banda-singh-bahadur": {
    en: "Tributes to Baba Banda Singh Bahadur Ji",
    pa: "\u0a2c\u0a3e\u0a2c\u0a3e \u0a2c\u0a70\u0a26\u0a3e \u0a38\u0a3f\u0a70\u0a18 \u0a2c\u0a39\u0a3e\u0a26\u0a30 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092c\u093e\u092c\u093e \u092c\u0902\u0926\u093e \u0938\u093f\u0902\u0939 \u092c\u0939\u093e\u0926\u0941\u0930 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-bhai-mani-singh": {
    en: "Tributes to Bhai Mani Singh Ji",
    pa: "\u0a2d\u0a3e\u0a08 \u0a2e\u0a28\u0a40 \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092d\u093e\u0908 \u092e\u0928\u0940 \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-bhai-taru-singh": {
    en: "Tributes to Bhai Taru Singh Ji",
    pa: "\u0a2d\u0a3e\u0a08 \u0a24\u0a3e\u0a30\u0a42 \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092d\u093e\u0908 \u0924\u093e\u0930\u0942 \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-bhai-jaita": {
    en: "Tributes to Bhai Jaita Ji",
    pa: "\u0a2d\u0a3e\u0a08 \u0a1c\u0a48\u0a24\u0a3e \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u092d\u093e\u0908 \u091c\u0948\u0924\u093e \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "eid-ul-fitr": {
    en: "Eid Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a08\u0a26-\u0a09\u0a32-\u0a2b\u0a3c\u0a3f\u0a24\u0a30 \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0908\u0926-\u0909\u0932-\u092b\u093c\u093f\u0924\u094d\u0930 \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  "eid-ul-adha": {
    en: "Eid-ul-Adha Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a08\u0a26-\u0a09\u0a32-\u0a05\u0a1c\u0a3c\u0a39\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0908\u0926-\u0909\u0932-\u0905\u091c\u093c\u0939\u093e \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  muharram: {
    en: "Muharram Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2e\u0a41\u0a39\u0a71\u0a30\u0a2e \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092e\u0941\u0939\u0930\u094d\u0930\u092e \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  "milad-un-nabi": {
    en: "Eid Milad-un-Nabi Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a08\u0a26 \u0a2e\u0a3f\u0a32\u0a3e\u0a26-\u0a09\u0a28-\u0a28\u0a2c\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0908\u0926 \u092e\u093f\u0932\u093e\u0926-\u0909\u0928-\u0928\u092c\u0940 \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  christmas: {
    en: "Merry Christmas",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a15\u0a4d\u0a30\u0a3f\u0a38\u0a2e\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0915\u094d\u0930\u093f\u0938\u092e\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "good-friday": {
    en: "Blessed Good Friday",
    pa: "\u0a17\u0a41\u0a71\u0a21 \u0a2b\u0a30\u0a3e\u0a08\u0a21\u0a47 \u0a26\u0a47 \u0a2a\u0a35\u0a3f\u0a71\u0a24\u0a30 \u0a26\u0a3f\u0a39\u0a3e\u0a5c\u0a47 \u0a24\u0a47 \u0a38\u0a3c\u0a41\u0a2d\u0a15\u0a3e\u0a2e\u0a28\u0a3e\u0a35\u0a3e\u0a02\u0964",
    hi: "\u0917\u0941\u0921 \u092b\u094d\u0930\u093e\u0907\u0921\u0947 \u0915\u0947 \u092a\u093e\u0935\u0928 \u0905\u0935\u0938\u0930 \u092a\u0930 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  easter: {
    en: "Happy Easter",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a08\u0a38\u0a1f\u0a30 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0908\u0938\u094d\u091f\u0930 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "mahavir-jayanti": {
    en: "Happy Mahavir Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2e\u0a39\u0a3e\u0a35\u0a40\u0a30 \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092e\u0939\u093e\u0935\u0940\u0930 \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  paryushan: {
    en: "Paryushan Parva Greetings",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2a\u0a30\u0a3f\u0a0a\u0a38\u0a3c\u0a23 \u0a2a\u0a30\u0a35 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092a\u0930\u094d\u092f\u0941\u0937\u0923 \u092a\u0930\u094d\u0935 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "buddha-purnima": {
    en: "Happy Buddha Purnima",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2c\u0a41\u0a71\u0a27 \u0a2a\u0a42\u0a30\u0a28\u0a3f\u0a2e\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092c\u0941\u0926\u094d\u0927 \u092a\u0942\u0930\u094d\u0923\u093f\u092e\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "parsi-new-year": {
    en: "Happy Parsi New Year",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2a\u0a3e\u0a30\u0a38\u0a40 \u0a28\u0a35\u0a3e\u0a02 \u0a38\u0a3e\u0a32 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092a\u093e\u0930\u0938\u0940 \u0928\u0935\u0935\u0930\u094d\u0937 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "republic-day": {
    en: "Happy Republic Day",
    pa: "\u0a17\u0a23\u0a24\u0a70\u0a24\u0a30 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0917\u0923\u0924\u0902\u0924\u094d\u0930 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "independence-day": {
    en: "Happy Independence Day",
    pa: "\u0a06\u0a1c\u0a3c\u0a3e\u0a26\u0a40 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0938\u094d\u0935\u0924\u0902\u0924\u094d\u0930\u0924\u093e \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "gandhi-jayanti": {
    en: "Tributes on Gandhi Jayanti",
    pa: "\u0a2e\u0a39\u0a3e\u0a24\u0a2e\u0a3e \u0a17\u0a3e\u0a02\u0a27\u0a40 \u0a1c\u0a40 \u0a28\u0a42\u0a70 \u0a38\u0a24\u0a3f\u0a15\u0a3e\u0a30 \u0a38\u0a39\u0a3f\u0a24 \u0a28\u0a2e\u0a28\u0964",
    hi: "\u092e\u0939\u093e\u0924\u094d\u092e\u093e \u0917\u093e\u0902\u0927\u0940 \u091c\u0940 \u0915\u094b \u0938\u093e\u0926\u0930 \u0928\u092e\u0928\u0964",
  },
  "constitution-day": {
    en: "Happy Constitution Day",
    pa: "\u0a38\u0a70\u0a35\u0a3f\u0a27\u0a3e\u0a28 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0938\u0902\u0935\u093f\u0927\u093e\u0928 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "national-youth-day": {
    en: "Happy National Youth Day",
    pa: "\u0a30\u0a3e\u0a38\u0a3c\u0a1f\u0a30\u0a40 \u0a2f\u0a41\u0a35\u0a3e \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u092f\u0941\u0935\u093e \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "teachers-day": {
    en: "Happy Teachers' Day",
    pa: "\u0a05\u0a27\u0a3f\u0a06\u0a2a\u0a15 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0936\u093f\u0915\u094d\u0937\u0915 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "childrens-day": {
    en: "Happy Children's Day",
    pa: "\u0a2c\u0a3e\u0a32 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u092c\u093e\u0932 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "guru-ravidas-jayanti": {
    en: "Happy Guru Ravidas Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a41\u0a30\u0a42 \u0a30\u0a35\u0a3f\u0a26\u0a3e\u0a38 \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0941\u0930\u0941 \u0930\u0935\u093f\u0926\u093e\u0938 \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "shaheedi-guru-arjan-dev": {
    en: "Remembering Guru Arjan Dev Ji",
    pa: "\u0a17\u0a41\u0a30\u0a42 \u0a05\u0a30\u0a1c\u0a28 \u0a26\u0a47\u0a35 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0917\u0941\u0930\u0941 \u0905\u0930\u094d\u091c\u0928 \u0926\u0947\u0935 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-guru-tegh-bahadur": {
    en: "Remembering Guru Tegh Bahadur Ji",
    pa: "\u0a17\u0a41\u0a30\u0a42 \u0a24\u0a47\u0a17 \u0a2c\u0a39\u0a3e\u0a26\u0a30 \u0a1c\u0a40 \u0a26\u0a40 \u0a38\u0a3c\u0a39\u0a3e\u0a26\u0a24 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0917\u0941\u0930\u0941 \u0924\u0947\u0917 \u092c\u0939\u093e\u0926\u0941\u0930 \u091c\u0940 \u0915\u0940 \u0936\u0939\u093e\u0926\u0924 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-bhagat-singh": {
    en: "Remembering Shaheed Bhagat Singh",
    pa: "\u0a38\u0a3c\u0a39\u0a40\u0a26 \u0a2d\u0a17\u0a24 \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0936\u0939\u0940\u0926 \u092d\u0917\u0924 \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  "shaheedi-udham-singh": {
    en: "Remembering Shaheed Udham Singh",
    pa: "\u0a38\u0a3c\u0a39\u0a40\u0a26 \u0a0a\u0a27\u0a2e \u0a38\u0a3f\u0a70\u0a18 \u0a1c\u0a40 \u0a28\u0a42\u0a70 \u0a15\u0a4b\u0a1f\u0a3f-\u0a15\u0a4b\u0a1f\u0a3f \u0a2a\u0a4d\u0a30\u0a23\u0a3e\u0a2e\u0964",
    hi: "\u0936\u0939\u0940\u0926 \u090a\u0927\u092e \u0938\u093f\u0902\u0939 \u091c\u0940 \u0915\u094b \u0915\u094b\u091f\u093f-\u0915\u094b\u091f\u093f \u0928\u092e\u0928\u0964",
  },
  community: {
    en: "Warm Wishes to Everyone",
    pa: "\u0a38\u0a2d \u0a28\u0a42\u0a70 \u0a2a\u0a3f\u0a06\u0a30, \u0a16\u0a41\u0a38\u0a3c\u0a40 \u0a05\u0a24\u0a47 \u0a1a\u0a5c\u0a4d\u0a39\u0a26\u0a40 \u0a15\u0a32\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a38\u0a3c\u0a41\u0a2d\u0a15\u0a3e\u0a2e\u0a28\u0a3e\u0a35\u0a3e\u0a02\u0964",
    hi: "\u0938\u092d\u0940 \u0915\u094b \u092a\u094d\u0930\u0947\u092e, \u0916\u0941\u0936\u0940 \u0914\u0930 \u0916\u0941\u0936\u0939\u093e\u0932\u0940 \u0915\u0940 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "makar-sankranti": {
    en: "Happy Makar Sankranti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2e\u0a15\u0a30 \u0a38\u0a70\u0a15\u0a4d\u0a30\u0a3e\u0a02\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092e\u0915\u0930 \u0938\u0902\u0915\u094d\u0930\u093e\u0902\u0924\u093f \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "basant-panchami": {
    en: "Happy Basant Panchami",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2c\u0a38\u0a70\u0a24 \u0a2a\u0a70\u0a1a\u0a2e\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092c\u0938\u0902\u0924 \u092a\u0902\u091a\u092e\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "hanuman-jayanti": {
    en: "Happy Hanuman Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a39\u0a28\u0a42\u0a2e\u0a3e\u0a28 \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0939\u0928\u0941\u092e\u093e\u0928 \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "parshuram-jayanti": {
    en: "Happy Parshuram Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2a\u0a30\u0a38\u0a3c\u0a41\u0a30\u0a3e\u0a2e \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092a\u0930\u0936\u0941\u0930\u093e\u092e \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "kabir-jayanti": {
    en: "Happy Kabir Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a15\u0a2c\u0a40\u0a30 \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0915\u092c\u0940\u0930 \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "rath-yatra": {
    en: "Happy Rath Yatra",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a30\u0a71\u0a25 \u0a2f\u0a3e\u0a24\u0a30\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0930\u0925 \u092f\u093e\u0924\u094d\u0930\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "karwa-chauth": {
    en: "Happy Karwa Chauth",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a15\u0a30\u0a35\u0a3e \u0a1a\u0a4c\u0a25 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0915\u0930\u0935\u093e \u091a\u094c\u0925 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "govardhan-puja": {
    en: "Happy Govardhan Puja",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a4b\u0a35\u0a30\u0a27\u0a28 \u0a2a\u0a42\u0a1c\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u094b\u0935\u0930\u094d\u0927\u0928 \u092a\u0942\u091c\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "bhai-dooj": {
    en: "Happy Bhai Dooj",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2d\u0a3e\u0a08 \u0a26\u0a42\u0a1c \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092d\u093e\u0908 \u0926\u0942\u091c \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "chhath-puja": {
    en: "Happy Chhath Puja",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a1b\u0a71\u0a20 \u0a2a\u0a42\u0a1c\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u091b\u0920 \u092a\u0942\u091c\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "vishwakarma-day": {
    en: "Happy Vishwakarma Day",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a35\u0a3f\u0a38\u0a3c\u0a35\u0a15\u0a30\u0a2e\u0a3e \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0935\u093f\u0936\u094d\u0935\u0915\u0930\u094d\u092e\u093e \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  pongal: {
    en: "Happy Pongal",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2a\u0a4b\u0a02\u0a17\u0a32 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092a\u094b\u0902\u0917\u0932 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  onam: {
    en: "Happy Onam",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a13\u0a23\u0a2e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0913\u0923\u092e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  vishu: {
    en: "Happy Vishu",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a35\u0a3f\u0a38\u0a3c\u0a42 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0935\u093f\u0936\u0941 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  bihu: {
    en: "Happy Bihu",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2c\u0a3f\u0a39\u0a42 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092c\u093f\u0939\u0942 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  ugadi: {
    en: "Happy Ugadi",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a09\u0a17\u0a3e\u0a26\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0909\u0917\u093e\u0926\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "gudi-padwa": {
    en: "Happy Gudi Padwa",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a17\u0a41\u0a5c\u0a40 \u0a2a\u0a5c\u0a35\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0917\u0941\u0921\u093c\u0940 \u092a\u0921\u093c\u0935\u093e \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "cheti-chand": {
    en: "Happy Cheti Chand",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a1a\u0a47\u0a1f\u0a40 \u0a1a\u0a70\u0a21 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u091a\u0947\u091f\u0940 \u091a\u0902\u0921 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "shab-e-barat": {
    en: "Shab-e-Barat Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a38\u0a3c\u0a2c-\u0a0f-\u0a2c\u0a30\u0a3e\u0a24 \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0936\u092c-\u090f-\u092c\u093e\u0930\u093e\u0924 \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  "jamat-ul-vida": {
    en: "Jamat-ul-Vida Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a1c\u0a41\u0a2e\u0a3e\u0a24-\u0a09\u0a32-\u0a35\u0a3f\u0a26\u0a3e \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u091c\u0941\u092e\u093e\u0924-\u0909\u0932-\u0935\u093f\u0926\u093e \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  "shab-e-meraj": {
    en: "Shab-e-Meraj Mubarak",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a38\u0a3c\u0a2c-\u0a0f-\u0a2e\u0a47\u0a30\u0a3e\u0a1c \u0a26\u0a40\u0a06\u0a02 \u0a2e\u0a41\u0a2c\u0a3e\u0a30\u0a15\u0a3e\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0936\u092c-\u090f-\u092e\u0947\u0930\u093e\u091c \u092e\u0941\u092c\u093e\u0930\u0915\u0964",
  },
  "palm-sunday": {
    en: "Blessed Palm Sunday",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a2a\u0a3e\u0a2e \u0a38\u0a70\u0a21\u0a47 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u092a\u093e\u092e \u0938\u0902\u0921\u0947 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "ambedkar-jayanti": {
    en: "Happy Ambedkar Jayanti",
    pa: "\u0a24\u0a41\u0a39\u0a3e\u0a28\u0a42\u0a70 \u0a21\u0a3e. \u0a05\u0a70\u0a2c\u0a47\u0a21\u0a15\u0a30 \u0a1c\u0a2f\u0a70\u0a24\u0a40 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0906\u092a\u0915\u094b \u0921\u0949. \u0906\u0902\u092c\u0947\u0921\u0915\u0930 \u091c\u092f\u0902\u0924\u0940 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "national-unity-day": {
    en: "Happy National Unity Day",
    pa: "\u0a30\u0a3e\u0a38\u0a3c\u0a1f\u0a30\u0a40 \u0a0f\u0a15\u0a24\u0a3e \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u090f\u0915\u0924\u093e \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "national-science-day": {
    en: "Happy National Science Day",
    pa: "\u0a30\u0a3e\u0a38\u0a3c\u0a1f\u0a30\u0a40 \u0a35\u0a3f\u0a17\u0a3f\u0a06\u0a28 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u0935\u093f\u091c\u094d\u091e\u093e\u0928 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "international-yoga-day": {
    en: "Happy International Yoga Day",
    pa: "\u0a05\u0a70\u0a24\u0a30\u0a30\u0a3e\u0a38\u0a3c\u0a1f\u0a30\u0a40 \u0a2f\u0a4b\u0a17 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0905\u0902\u0924\u0930\u0930\u093e\u0937\u094d\u091f\u094d\u0930\u0940\u092f \u092f\u094b\u0917 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },
  "world-environment-day": {
    en: "Happy World Environment Day",
    pa: "\u0a35\u0a3f\u0a38\u0a3c\u0a35 \u0a35\u0a3e\u0a24\u0a3e\u0a35\u0a30\u0a23 \u0a26\u0a3f\u0a35\u0a38 \u0a26\u0a40\u0a06\u0a02 \u0a32\u0a71\u0a16-\u0a32\u0a71\u0a16 \u0a35\u0a27\u0a3e\u0a08\u0a06\u0a02\u0964",
    hi: "\u0935\u093f\u0936\u094d\u0935 \u092a\u0930\u094d\u092f\u093e\u0935\u0930\u0923 \u0926\u093f\u0935\u0938 \u0915\u0940 \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0901\u0964",
  },};
const languages: Array<{
  id: LanguageId;
  name: string;
}> = [
  { id: "en", name: "English" },
  { id: "pa", name: "Punjabi" },
  { id: "hi", name: "Hindi" },
];


const translations = {
  en: {
    appTitle: "SAFRI POSTER STUDIO",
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
    extraPhoto: "Extra / Second Photo",
    saveLeader: "+ Save Leader",
    selectLeader: "Select Leader",
    savedLeaders: "Saved Leaders",
    noLeaders: "No leader saved for this State + Party yet.",
    delete: "Delete",
    posterPreview: "Poster Preview",
    download: "Download PNG",
    share: "Share",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    instagram: "Instagram",
    copyLink: "Copy Poster Link",
    officialCampaign: "Official Campaign",
    specialMessage: "Special Message",
    publicMeeting: "Public Meeting",
    chiefSpeaker: "Chief Speaker",
    officialPoster: "Official Poster",
    leaderPhoto: "Leader Photo",
    extraLeader: "Extra Photo",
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
    shareError: "Sharing failed. Please download the poster first.",
    instagramInfo:
      "Instagram does not allow direct web posting. The poster has been downloaded and Instagram can be opened.",
    background: "Background Designer",
    solid: "Solid",
    gradient: "Gradient",
    pattern: "Pattern",
    backgroundColor: "Background Color",
    secondColor: "Second Color",
    photoSettings: "Photo Settings",
    zoom: "Zoom",
    photoX: "Photo X",
    photoY: "Photo Y",
    customText: "Custom Text",
    customTextSize: "Text Size",
    textX: "Text X",
    textY: "Text Y",
    festival: "Festival Occasion",
    removePhoto: "Remove",
    professionalEditor: "Professional Editor",
    posterSettings: "Poster Settings",
    personalizePoster: "Personalize your poster and preview changes live.",
    posterStudio: "Poster Studio",
    posterOptions: "Poster Options",
    close: "Close",
    sectionProfile: "1. Profile & Profile Photo",
    sectionLanguage: "2. Language",
    sectionState: "3. State / UT",
    sectionParty: "4. Party",
    sectionTemplate: "5. Template / Design",
    sectionLeaderPhotos: "6. Leader Photos (up to 6)",
    sectionBackground: "7. Background",
    sectionOccasion: "8. Occasion",
    sectionUserDetails: "9. User Details",
    sectionMatterMessage: "10. Matter / Message",
    sectionAdditionalPhotos: "11. Additional Photos",
    sectionBackgroundRemover: "12. Background Remover",
    photoRequired: "Please upload a main photo or at least one leader photo first.",
    leaderPhotoLimit: "You can select up to 6 leader photos.",
    posterSaveFailed: "Poster save failed",
    aiContentGenerated: "SPS Studio content generated successfully.",
    aiGenerationFailed: "SPS Studio generation failed.",
    locationNotSupported: "Location is not supported by this browser.",
    cityNotDetected: "City name could not be detected. Please enter it manually.",
    locationPermissionDenied: "Unable to get your location. Please allow location permission.",
    locationLabel: "Location / City",
    locationPlaceholder: "Enter city / location",
    useMyLocationTitle: "Use my location", profileName: "Profile Name", enterNamePlaceholder: "Enter your name", designation: "Designation", enterDesignationPlaceholder: "Enter your designation", profilePhoto: "Profile Photo", searchParty: "Search party...", searchTemplate: "Search template...", uploadLeaderPhotos: "Upload Leader Photos (up to 6)", searchState: "Search State / UT...", searchOccasion: "Search occasion...", matterMessage: "Matter / Message", mainPhotoSelected: "Main photo selected",
    loginRequired: "Please login first.", leaderSaveFailed: "Leader save failed. Please try again.", leaderDeleteFailed: "Leader delete failed. Please try again.", backgroundRemovalFailed: "Background removal failed. Please try again with a clear photo.", voiceNotSupported: "Voice input is not supported in this browser. Please type your command.", voiceCaptureFailed: "Voice input could not be captured. Please try again or type your command.", voiceStartFailed: "Could not start voice input. Please try again or type your command.", aiProRequired: "AI Poster generation requires Pro access.", posterLinkCopied: "Poster link copied!",
  },

  pa: {
    appTitle: 'SAFRI POSTER STUDIO',
    createPoster: 'ਪੋਸਟਰ ਬਣਾਓ',
    languageState: 'ਭਾਸ਼ਾ ਅਤੇ ਰਾਜ',
    language: 'ਭਾਸ਼ਾ',
    state: 'ਰਾਜ',
    selected: 'ਚੁਣਿਆ ਗਿਆ',
    selectParty: 'ਪਾਰਟੀ ਚੁਣੋ',
    chooseDesign: 'ਡਿਜ਼ਾਈਨ ਚੁਣੋ',
    posterDetails: 'ਪੋਸਟਰ ਦੀ ਜਾਣਕਾਰੀ',
    posterTitle: 'ਪੋਸਟਰ ਦਾ ਸਿਰਲੇਖ',
    leaderName: 'ਆਗੂ ਦਾ ਨਾਮ',
    position: 'ਅਹੁਦਾ',
    slogan: 'ਨਾਅਰਾ',
    uploadPhoto: 'ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ',
    extraPhoto: 'ਵਾਧੂ ਫੋਟੋ',
    saveLeader: 'ਆਗੂ ਨੂੰ ਸੇਵ ਕਰੋ',
    selectLeader: 'ਆਗੂ ਚੁਣੋ',
    savedLeaders: 'ਸੇਵ ਕੀਤੇ ਆਗੂ',
    noLeaders: 'ਕੋਈ ਆਗੂ ਸੇਵ ਨਹੀਂ ਹੈ',
    delete: 'ਮਿਟਾਓ',
    posterPreview: 'ਪੋਸਟਰ ਦੀ ਝਲਕ',
    download: 'ਡਾਊਨਲੋਡ ਕਰੋ',
    share: 'ਸਾਂਝਾ ਕਰੋ',
    whatsapp: 'ਵਟਸਐਪ',
    facebook: 'ਫੇਸਬੁੱਕ',
    instagram: 'ਇੰਸਟਾਗ੍ਰਾਮ',
    copyLink: 'ਲਿੰਕ ਕਾਪੀ ਕਰੋ',
    officialCampaign: 'ਅਧਿਕਾਰਤ ਮੁਹਿੰਮ',
    specialMessage: 'ਖ਼ਾਸ ਸੁਨੇਹਾ',
    publicMeeting: 'ਜਨਤਕ ਮੀਟਿੰਗ',
    chiefSpeaker: 'ਮੁੱਖ ਬੁਲਾਰੇ',
    officialPoster: 'ਅਧਿਕਾਰਤ ਪੋਸਟਰ',
    leaderPhoto: 'ਆਗੂ ਦੀ ਫੋਟੋ',
    extraLeader: 'ਵਾਧੂ ਆਗੂ',
    leader: 'ਆਗੂ',
    yourTitle: 'ਤੁਹਾਡਾ ਅਹੁਦਾ',
    posterTitleDefault: 'ਪੋਸਟਰ ਦਾ ਸਿਰਲੇਖ',
    publicMeetingDefault: 'ਜਨਤਕ ਮੀਟਿੰਗ',
    yourStory: 'ਤੁਹਾਡੀ ਗੱਲ',
    yourSlogan: 'ਤੁਹਾਡਾ ਨਾਅਰਾ',
    stateLeader: 'ਰਾਜ ਪੱਧਰੀ ਆਗੂ',
    saveSuccess: 'ਸਫਲਤਾਪੂਰਵਕ ਸੇਵ ਹੋ ਗਿਆ',
    enterName: 'ਕਿਰਪਾ ਕਰਕੇ ਨਾਮ ਦਰਜ ਕਰੋ',
    imageError: 'ਫੋਟੋ ਵਿੱਚ ਗਲਤੀ ਹੈ',
    downloadError: 'ਡਾਊਨਲੋਡ ਕਰਨ ਵਿੱਚ ਗਲਤੀ',
    shareError: 'ਸਾਂਝਾ ਕਰਨ ਵਿੱਚ ਗਲਤੀ',
    instagramInfo: 'ਇੰਸਟਾਗ੍ਰਾਮ ਲਈ ਪੋਸਟਰ ਤਿਆਰ ਹੈ',
    background: 'ਬੈਕਗ੍ਰਾਊਂਡ',
    solid: 'ਇੱਕ ਰੰਗ',
    gradient: 'ਗ੍ਰੇਡੀਐਂਟ',
    pattern: 'ਡਿਜ਼ਾਈਨ ਪੈਟਰਨ',
    backgroundColor: 'ਬੈਕਗ੍ਰਾਊਂਡ ਦਾ ਰੰਗ',
    secondColor: 'ਦੂਜਾ ਰੰਗ',
    photoSettings: 'ਫੋਟੋ ਦੀਆਂ ਸੈਟਿੰਗਾਂ',
    zoom: 'ਜ਼ੂਮ',
    photoX: 'ਫੋਟੋ ਦੀ ਖੱਬੇ-ਸੱਜੇ ਸਥਿਤੀ',
    photoY: 'ਫੋਟੋ ਦੀ ਉੱਪਰ-ਹੇਠਾਂ ਸਥਿਤੀ',
    customText: 'ਆਪਣਾ ਟੈਕਸਟ',
    customTextSize: 'ਟੈਕਸਟ ਦਾ ਆਕਾਰ',
    textX: 'ਟੈਕਸਟ ਦੀ ਖੱਬੇ-ਸੱਜੇ ਸਥਿਤੀ',
    textY: 'ਟੈਕਸਟ ਦੀ ਉੱਪਰ-ਹੇਠਾਂ ਸਥਿਤੀ',
    festival: 'ਤਿਉਹਾਰ',
    removePhoto: 'ਫੋਟੋ ਹਟਾਓ',
    professionalEditor: 'ਪ੍ਰੋਫੈਸ਼ਨਲ ਐਡੀਟਰ',
    posterSettings: 'ਪੋਸਟਰ ਸੈਟਿੰਗਾਂ',
    personalizePoster: 'ਪੋਸਟਰ ਨੂੰ ਆਪਣੀ ਪਸੰਦ ਅਨੁਸਾਰ ਬਣਾਓ',
    posterStudio: 'ਪੋਸਟਰ ਸਟੂਡੀਓ',
    posterOptions: 'ਪੋਸਟਰ ਦੇ ਵਿਕਲਪ',
    close: 'ਬੰਦ ਕਰੋ',
    sectionProfile: '1. ਪ੍ਰੋਫਾਈਲ',
    sectionLanguage: '2. ਭਾਸ਼ਾ',
    sectionState: '3. ਰਾਜ / ਕੇਂਦਰ ਸ਼ਾਸਿਤ ਪ੍ਰਦੇਸ਼',
    sectionParty: '4. ਪਾਰਟੀ',
    sectionTemplate: '5. ਟੈਂਪਲੇਟ / ਡਿਜ਼ਾਈਨ',
    sectionLeaderPhotos: '6. ਆਗੂਆਂ ਦੀਆਂ ਫੋਟੋਆਂ',
    sectionBackground: '7. ਬੈਕਗ੍ਰਾਊਂਡ',
    sectionOccasion: '8. ਮੌਕਾ',
    sectionUserDetails: '9. ਤੁਹਾਡੀ ਜਾਣਕਾਰੀ',
    sectionMatterMessage: '10. ਸੁਨੇਹਾ / ਮੈਟਰ',
    sectionAdditionalPhotos: '11. ਵਾਧੂ ਫੋਟੋਆਂ',
    sectionBackgroundRemover: '12. ਬੈਕਗ੍ਰਾਊਂਡ ਹਟਾਓ',
    photoRequired: "\u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A2A\u0A39\u0A3F\u0A32\u0A3E\u0A02 \u0A2E\u0A41\u0A71\u0A16 \u0A2B\u0A4B\u0A1F\u0A4B \u0A1C\u0A3E\u0A02 \u0A15\u0A3F\u0A38\u0A47 \u0A12\u0A17\u0A42 \u0A26\u0A40 \u0A2B\u0A4B\u0A1F\u0A4B \u0A05\u0A2A\u0A32\u0A4B\u0A21 \u0A15\u0A30\u0A4B\u0964",
    leaderPhotoLimit: "\u0A24\u0A41\u0A38\u0A40\u0A02 \u0A35\u0A71\u0A27 \u0A24\u0A4B\u0A02 \u0A35\u0A71\u0A27 6 \u0A06\u0A17\u0A42\u0A06\u0A02 \u0A26\u0A40\u0A06\u0A02 \u0A2B\u0A4B\u0A1F\u0A4B\u0A06\u0A02 \u0A1A\u0A41\u0A23 \u0A38\u0A15\u0A26\u0A47 \u0A39\u0A4B\u0964",
    posterSaveFailed: "\u0A2A\u0A4B\u0A38\u0A1F\u0A30 \u0A38\u0A47\u0A35 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A3F\u0A06",
    aiContentGenerated: "SPS Studio \u0A26\u0A3E \u0A15\u0A70\u0A1F\u0A48\u0A02\u0A1F \u0A38\u0A2B\u0A32\u0A24\u0A3E\u0A2A\u0A42\u0A30\u0A35\u0A15 \u0A24\u0A3F\u0A06\u0A30 \u0A39\u0A4B \u0A17\u0A3F\u0A06\u0964",
    aiGenerationFailed: "SPS Studio \u0A26\u0A3E \u0A15\u0A70\u0A1F\u0A48\u0A02\u0A1F \u0A24\u0A3F\u0A06\u0A30 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A3F\u0A06\u0964",
    locationNotSupported: "\u0A07\u0A38 \u0A2C\u0A4D\u0A30\u0A3E\u0A0A\u0A1C\u0A3C\u0A30 \u0A35\u0A3F\u0A71\u0A1A \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A26\u0A40 \u0A38\u0A41\u0A35\u0A3F\u0A27\u0A3E \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A48\u0964",
    cityNotDetected: "\u0A38\u0A3C\u0A39\u0A3F\u0A30 \u0A26\u0A3E \u0A28\u0A3E\u0A2E \u0A28\u0A39\u0A40\u0A02 \u0A32\u0A71\u0A2D \u0A38\u0A15\u0A3F\u0A06\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A16\u0A41\u0A26 \u0A26\u0A30\u0A1C \u0A15\u0A30\u0A4B\u0964",
    locationPermissionDenied: "\u0A24\u0A41\u0A39\u0A3E\u0A21\u0A40 \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A28\u0A39\u0A40\u0A02 \u0A32\u0A48 \u0A38\u0A15\u0A47\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A26\u0A40 \u0A07\u0A1C\u0A3E\u0A1C\u0A3C\u0A24 \u0A26\u0A3F\u0A13\u0964",
    locationLabel: "\u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 / \u0A38\u0A3C\u0A39\u0A3F\u0A30",
    locationPlaceholder: "\u0A38\u0A3C\u0A39\u0A3F\u0A30 / \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A26\u0A30\u0A1C \u0A15\u0A30\u0A4B",
    useMyLocationTitle: "\u0A2E\u0A47\u0A30\u0A40 \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A35\u0A30\u0A24\u0A4B", profileName: "\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A28\u0A3E\u0A2E", enterNamePlaceholder: "\u0A06\u0A2A\u0A23\u0A3E \u0A28\u0A3E\u0A2E \u0A32\u0A3F\u0A16\u0A4B", designation: "\u0A05\u0A39\u0A41\u0A26\u0A3E", enterDesignationPlaceholder: "\u0A06\u0A2A\u0A23\u0A3E \u0A05\u0A39\u0A41\u0A26\u0A3E \u0A32\u0A3F\u0A16\u0A4B", profilePhoto: "\u0A2A\u0A4D\u0A30\u0A4B\u0A2B\u0A3E\u0A08\u0A32 \u0A2B\u0A4B\u0A1F\u0A4B", searchParty: "\u0A2A\u0A3E\u0A30\u0A1F\u0A40 \u0A32\u0A71\u0A2D\u0A4B...", searchTemplate: "\u0A1F\u0A48\u0A02\u0A2A\u0A32\u0A47\u0A1F \u0A32\u0A71\u0A2D\u0A4B...", uploadLeaderPhotos: "\u0A06\u0A17\u0A42\u0A06\u0A02 \u0A26\u0A40\u0A06\u0A02 \u0A2B\u0A4B\u0A1F\u0A4B\u0A06\u0A02 \u0A05\u0A71\u0A2A\u0A32\u0A4B\u0A21 \u0A15\u0A30\u0A4B (6 \u0A24\u0A71\u0A15)", searchState: "\u0A30\u0A3E\u0A1C / \u0A15\u0A47\u0A02\u0A26\u0A30 \u0A38\u0A3C\u0A3E\u0A38\u0A3F\u0A24 \u0A2A\u0A4D\u0A30\u0A26\u0A47\u0A38\u0A3C \u0A32\u0A71\u0A2D\u0A4B...", searchOccasion: "\u0A2E\u0A4C\u0A15\u0A3E \u0A32\u0A71\u0A2D\u0A4B...", matterMessage: "\u0A38\u0A41\u0A28\u0A47\u0A39\u0A3E / \u0A2E\u0A48\u0A1F\u0A30", mainPhotoSelected: "\u0A2E\u0A41\u0A71\u0A16 \u0A2B\u0A4B\u0A1F\u0A4B \u0A1A\u0A41\u0A23\u0A40 \u0A17\u0A08",
    loginRequired: "\u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A2A\u0A39\u0A3F\u0A32\u0A3E\u0A02 \u0A32\u0A3E\u0A17\u0A07\u0A28 \u0A15\u0A30\u0A4B\u0964", leaderSaveFailed: "\u0A06\u0A17\u0A42 \u0A38\u0A47\u0A35 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A3F\u0A06\u0964 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B\u0964", leaderDeleteFailed: "\u0A06\u0A17\u0A42 \u0A2E\u0A3F\u0A1F\u0A3E\u0A07\u0A06 \u0A28\u0A39\u0A40\u0A02 \u0A1C\u0A3E \u0A38\u0A15\u0A3F\u0A06\u0964 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B\u0964", backgroundRemovalFailed: "\u0A2B\u0A4B\u0A1F\u0A4B \u0A24\u0A4B\u0A02 \u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A0A\u0A02\u0A21 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A1F\u0A3F\u0A06\u0964 \u0A38\u0A3E\u0A2B\u0A3C \u0A2B\u0A4B\u0A1F\u0A4B \u0A28\u0A3E\u0A32 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B\u0964", voiceNotSupported: "\u0A07\u0A38 \u0A2C\u0A4D\u0A30\u0A3E\u0A0A\u0A1C\u0A3C\u0A30 \u0A35\u0A3F\u0A71\u0A1A \u0A35\u0A3E\u0A07\u0A38 \u0A07\u0A28\u0A2A\u0A41\u0A1F \u0A2E\u0A4C\u0A1C\u0A42\u0A26 \u0A28\u0A39\u0A40\u0A02\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A1F\u0A3E\u0A08\u0A2A \u0A15\u0A30\u0A4B\u0964", voiceCaptureFailed: "\u0A35\u0A3E\u0A07\u0A38 \u0A07\u0A28\u0A2A\u0A41\u0A1F \u0A30\u0A3F\u0A15\u0A3E\u0A30\u0A21 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A3F\u0A06\u0964 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B \u0A1C\u0A3E\u0A02 \u0A1F\u0A3E\u0A08\u0A2A \u0A15\u0A30\u0A4B\u0964", voiceStartFailed: "\u0A35\u0A3E\u0A07\u0A38 \u0A07\u0A28\u0A2A\u0A41\u0A1F \u0A38\u0A3C\u0A41\u0A30\u0A42 \u0A28\u0A39\u0A40\u0A02 \u0A39\u0A4B \u0A38\u0A15\u0A3F\u0A06\u0964 \u0A26\u0A41\u0A2C\u0A3E\u0A30\u0A3E \u0A15\u0A4B\u0A38\u0A3C\u0A3F\u0A38\u0A3C \u0A15\u0A30\u0A4B \u0A1C\u0A3E\u0A02 \u0A1F\u0A3E\u0A08\u0A2A \u0A15\u0A30\u0A4B\u0964", aiProRequired: "AI \u0A2A\u0A4B\u0A38\u0A1F\u0A30 \u0A2C\u0A23\u0A3E\u0A09\u0A23 \u0A32\u0A08 Pro \u0A2A\u0A39\u0A41\u0A70\u0A1A \u0A1C\u0A30\u0A42\u0A30\u0A40 \u0A39\u0A48\u0964", posterLinkCopied: "\u0A2A\u0A4B\u0A38\u0A1F\u0A30 \u0A32\u0A3F\u0A70\u0A15 \u0A15\u0A3E\u0A2A\u0A40 \u0A39\u0A4B \u0A17\u0A3F\u0A06\u0964",
  },

  hi: {
    appTitle: "SAFRI POSTER STUDIO",
    createPoster: "\u092a\u094d\u0930\u094b\u092b\u0947\u0936\u0928\u0932 \u092a\u094b\u0938\u094d\u091f\u0930 \u092c\u0928\u093e\u090f\u0902",
    languageState: "\u092d\u093e\u0937\u093e \u0914\u0930 \u0930\u093e\u091c\u094d\u092f",
    language: "\u092d\u093e\u0937\u093e",
    state: "\u0930\u093e\u091c\u094d\u092f / \u0915\u0947\u0902\u0926\u094d\u0930 \u0936\u093e\u0938\u093f\u0924 \u092a\u094d\u0930\u0926\u0947\u0936",
    selected: "\u091a\u0941\u0928\u093f\u0924",
    selectParty: "1. \u092a\u093e\u0930\u094d\u091f\u0940 \u091a\u0941\u0928\u0947\u0902",
    chooseDesign: "2. \u0921\u093f\u091c\u093c\u093e\u0907\u0928 \u091a\u0941\u0928\u0947\u0902",
    posterDetails: "3. \u092a\u094b\u0938\u094d\u091f\u0930 \u0935\u093f\u0935\u0930\u0923",
    posterTitle: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0915\u093e \u0936\u0940\u0930\u094d\u0937\u0915",
    leaderName: "\u0928\u0947\u0924\u093e \u0915\u093e \u0928\u093e\u092e",
    position: "\u092a\u0926",
    slogan: "\u0928\u093e\u0930\u093e",
    uploadPhoto: "\u0928\u0947\u0924\u093e \u0915\u0940 \u092b\u094b\u091f\u094b \u0905\u092a\u0932\u094b\u0921 \u0915\u0930\u0947\u0902",
    extraPhoto: "\u0905\u0924\u093f\u0930\u093f\u0915\u094d\u0924 / \u0926\u0942\u0938\u0930\u0940 \u092b\u094b\u091f\u094b",
    saveLeader: "+ \u0928\u0947\u0924\u093e \u0938\u0947\u0935 \u0915\u0930\u0947\u0902",
    selectLeader: "\u0928\u0947\u0924\u093e \u091a\u0941\u0928\u0947\u0902",
    savedLeaders: "\u0938\u0947\u0935 \u0915\u093f\u090f \u0917\u090f \u0928\u0947\u0924\u093e",
    noLeaders: "\u0907\u0938 \u0930\u093e\u091c\u094d\u092f \u0914\u0930 \u092a\u093e\u0930\u094d\u091f\u0940 \u0915\u0947 \u0932\u093f\u090f \u0905\u092d\u0940 \u0915\u094b\u0908 \u0928\u0947\u0924\u093e \u0938\u0947\u0935 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964",
    delete: "\u0939\u091f\u093e\u090f\u0902",
    posterPreview: "\u092a\u094b\u0938\u094d\u091f\u0930 \u092a\u094d\u0930\u0940\u0935\u094d\u092f\u0942",
    download: "PNG \u0921\u093e\u0909\u0928\u0932\u094b\u0921 \u0915\u0930\u0947\u0902",
    share: "\u0936\u0947\u092f\u0930",
    whatsapp: "WhatsApp",
    facebook: "Facebook",
    instagram: "Instagram",
    copyLink: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0932\u093f\u0902\u0915 \u0915\u0949\u092a\u0940 \u0915\u0930\u0947\u0902",
    officialCampaign: "\u0906\u0927\u093f\u0915\u093e\u0930\u093f\u0915 \u0905\u092d\u093f\u092f\u093e\u0928",
    specialMessage: "\u0935\u093f\u0936\u0947\u0937 \u0938\u0902\u0926\u0947\u0936",
    publicMeeting: "\u091c\u0928\u0938\u092d\u093e",
    chiefSpeaker: "\u092e\u0941\u0916\u094d\u092f \u0935\u0915\u094d\u0924\u093e",
    officialPoster: "\u0906\u0927\u093f\u0915\u093e\u0930\u093f\u0915 \u092a\u094b\u0938\u094d\u091f\u0930",
    leaderPhoto: "\u0928\u0947\u0924\u093e \u0915\u0940 \u092b\u094b\u091f\u094b",
    extraLeader: "\u0905\u0924\u093f\u0930\u093f\u0915\u094d\u0924 \u092b\u094b\u091f\u094b",
    leader: "\u0928\u0947\u0924\u093e",
    yourTitle: "\u0906\u092a\u0915\u093e \u0936\u0940\u0930\u094d\u0937\u0915",
    posterTitleDefault: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0936\u0940\u0930\u094d\u0937\u0915",
    publicMeetingDefault: "\u091c\u0928\u0938\u092d\u093e",
    yourStory: "\u0906\u092a\u0915\u0940 \u092c\u093e\u0924",
    yourSlogan: "\u0906\u092a\u0915\u093e \u0928\u093e\u0930\u093e \u092f\u0939\u093e\u0901",
    stateLeader: "\u0930\u093e\u091c\u094d\u092f \u0928\u0947\u0924\u093e",
    saveSuccess: "\u0928\u0947\u0924\u093e \u0938\u092b\u0932\u0924\u093e\u092a\u0942\u0930\u094d\u0935\u0915 \u0938\u0947\u0935 \u0939\u094b \u0917\u092f\u093e\u0964",
    enterName: "\u0915\u0943\u092a\u092f\u093e \u0928\u0947\u0924\u093e \u0915\u093e \u0928\u093e\u092e \u0932\u093f\u0916\u0947\u0902\u0964",
    imageError: "\u0915\u0943\u092a\u092f\u093e \u090f\u0915 \u092b\u094b\u091f\u094b \u091a\u0941\u0928\u0947\u0902\u0964",
    downloadError: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0921\u093e\u0909\u0928\u0932\u094b\u0921 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964 \u0915\u0943\u092a\u092f\u093e \u0926\u094b\u092c\u093e\u0930\u093e \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    shareError: "\u0936\u0947\u092f\u0930 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964 \u092a\u0939\u0932\u0947 \u092a\u094b\u0938\u094d\u091f\u0930 \u0921\u093e\u0909\u0928\u0932\u094b\u0921 \u0915\u0930\u0947\u0902\u0964",
    instagramInfo: "Instagram \u0935\u0947\u092c \u0938\u0947 \u0938\u0940\u0927\u0947 \u092a\u094b\u0938\u094d\u091f\u0930 \u092a\u094b\u0938\u094d\u091f \u0928\u0939\u0940\u0902 \u0915\u0930\u0928\u0947 \u0926\u0947\u0924\u093e\u0964 \u092a\u094b\u0938\u094d\u091f\u0930 \u092a\u0939\u0932\u0947 \u0921\u093e\u0909\u0928\u0932\u094b\u0921 \u0939\u094b \u0917\u092f\u093e \u0939\u0948\u0964",
    background: "\u092c\u0948\u0915\u0917\u094d\u0930\u093e\u0909\u0902\u0921 \u0921\u093f\u091c\u093c\u093e\u0907\u0928",
    solid: "\u0938\u0949\u0932\u093f\u0921",
    gradient: "\u0917\u094d\u0930\u0947\u0921\u093f\u090f\u0902\u091f",
    pattern: "\u092a\u0948\u091f\u0930\u094d\u0928",
    backgroundColor: "\u092c\u0948\u0915\u0917\u094d\u0930\u093e\u0909\u0902\u0921 \u0930\u0902\u0917",
    secondColor: "\u0926\u0942\u0938\u0930\u093e \u0930\u0902\u0917",
    photoSettings: "\u092b\u094b\u091f\u094b \u0938\u0947\u091f\u093f\u0902\u0917",
    zoom: "\u091c\u0942\u092e",
    photoX: "\u092b\u094b\u091f\u094b X",
    photoY: "\u092b\u094b\u091f\u094b Y",
    customText: "\u0915\u0938\u094d\u091f\u092e \u091f\u0947\u0915\u094d\u0938\u094d\u091f",
    customTextSize: "\u091f\u0947\u0915\u094d\u0938\u094d\u091f \u0938\u093e\u0907\u091c\u093c",
    textX: "\u091f\u0947\u0915\u094d\u0938\u094d\u091f X",
    textY: "\u091f\u0947\u0915\u094d\u0938\u094d\u091f Y",
    festival: "\u0924\u094d\u092f\u094b\u0939\u093e\u0930 / \u0905\u0935\u0938\u0930",
    removePhoto: "\u0939\u091f\u093e\u090f\u0902",
    professionalEditor: "\u092a\u094d\u0930\u094b\u092b\u0947\u0936\u0928\u0932 \u090f\u0921\u093f\u091f\u0930",
    posterSettings: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0938\u0947\u091f\u093f\u0902\u0917\u094d\u0938",
    personalizePoster: "\u0905\u092a\u0928\u093e \u092a\u094b\u0938\u094d\u091f\u0930 \u092c\u0928\u093e\u090f\u0902 \u0914\u0930 \u092c\u0926\u0932\u093e\u0935 \u0924\u0941\u0930\u0902\u0924 \u092a\u094d\u0930\u0940\u0935\u094d\u092f\u0942 \u092e\u0947\u0902 \u0926\u0947\u0916\u0947\u0902\u0964",
    posterStudio: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0938\u094d\u091f\u0942\u0921\u093f\u092f\u094b",
    posterOptions: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0935\u093f\u0915\u0932\u094d\u092a",
    close: "\u092c\u0902\u0926 \u0915\u0930\u0947\u0902",
    sectionProfile: "1. \u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u0914\u0930 \u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u092b\u094b\u091f\u094b",
    sectionLanguage: "2. \u092d\u093e\u0937\u093e",
    sectionState: "3. \u0930\u093e\u091c\u094d\u092f / \u0915\u0947\u0902\u0926\u094d\u0930 \u0936\u093e\u0938\u093f\u0924 \u092a\u094d\u0930\u0926\u0947\u0936",
    sectionParty: "4. \u092a\u093e\u0930\u094d\u091f\u0940",
    sectionTemplate: "5. \u091f\u0947\u092e\u094d\u092a\u0932\u0947\u091f / \u0921\u093f\u091c\u093c\u093e\u0907\u0928",
    sectionLeaderPhotos: "6. \u0928\u0947\u0924\u093e\u0913\u0902 \u0915\u0940 \u092b\u094b\u091f\u094b (\u0905\u0927\u093f\u0915\u0924\u092e 6)",
    sectionBackground: "7. \u092c\u0948\u0915\u0917\u094d\u0930\u093e\u0909\u0902\u0921",
    sectionOccasion: "8. \u0905\u0935\u0938\u0930",
    sectionUserDetails: "9. \u092f\u0942\u091c\u093c\u0930 \u0915\u0940 \u091c\u093e\u0928\u0915\u093e\u0930\u0940",
    sectionMatterMessage: "10. \u0932\u093f\u0916\u093e \u0939\u0941\u0906 \u0938\u0902\u0926\u0947\u0936",
    sectionAdditionalPhotos: "11. \u0905\u0924\u093f\u0930\u093f\u0915\u094d\u0924 \u092b\u094b\u091f\u094b",
    sectionBackgroundRemover: "12. \u092c\u0948\u0915\u0917\u094d\u0930\u093e\u0909\u0902\u0921 \u0939\u091f\u093e\u0928\u0947 \u0915\u093e \u091f\u0942\u0932",
    photoRequired: "\u0915\u0943\u092a\u092f\u093e \u092a\u0939\u0932\u0947 \u092e\u0941\u0916\u094d\u092f \u092b\u094b\u091f\u094b \u092f\u093e \u0915\u092e \u0938\u0947 \u0915\u092e \u090f\u0915 \u0928\u0947\u0924\u093e \u0915\u0940 \u092b\u094b\u091f\u094b \u0905\u092a\u0932\u094b\u0921 \u0915\u0930\u0947\u0902\u0964",
    leaderPhotoLimit: "\u0906\u092a \u0905\u0927\u093f\u0915\u0924\u092e 6 \u0928\u0947\u0924\u093e\u0913\u0902 \u0915\u0940 \u092b\u094b\u091f\u094b \u091a\u0941\u0928 \u0938\u0915\u0924\u0947 \u0939\u0948\u0902\u0964",
    posterSaveFailed: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0938\u0947\u0935 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e",
    aiContentGenerated: "SPS Studio \u0915\u093e \u0915\u0902\u091f\u0947\u0902\u091f \u0938\u092b\u0932\u0924\u093e\u092a\u0942\u0930\u094d\u0935\u0915 \u0924\u0948\u092f\u093e\u0930 \u0939\u094b \u0917\u092f\u093e\u0964",
    aiGenerationFailed: "SPS Studio \u0915\u093e \u0915\u0902\u091f\u0947\u0902\u091f \u0924\u0948\u092f\u093e\u0930 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964",
    locationNotSupported: "\u0907\u0938 \u092c\u094d\u0930\u093e\u0909\u091c\u093c\u0930 \u092e\u0947\u0902 \u0932\u094b\u0915\u0947\u0936\u0928 \u0938\u0941\u0935\u093f\u0927\u093e \u0938\u092e\u0930\u094d\u0925\u093f\u0924 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964",
    cityNotDetected: "\u0936\u0939\u0930 \u0915\u093e \u0928\u093e\u092e \u092a\u0924\u093e \u0928\u0939\u0940\u0902 \u091a\u0932\u093e\u0964 \u0915\u0943\u092a\u092f\u093e \u0907\u0938\u0947 \u0916\u0941\u0926 \u0926\u0930\u094d\u091c \u0915\u0930\u0947\u0902\u0964",
    locationPermissionDenied: "\u0906\u092a\u0915\u0940 \u0932\u094b\u0915\u0947\u0936\u0928 \u0928\u0939\u0940\u0902 \u092e\u093f\u0932 \u0938\u0915\u0940\u0964 \u0915\u0943\u092a\u092f\u093e \u0932\u094b\u0915\u0947\u0936\u0928 \u0915\u0940 \u0905\u0928\u0941\u092e\u0924\u093f \u0926\u0947\u0902\u0964",
    locationLabel: "\u0932\u094b\u0915\u0947\u0936\u0928 / \u0936\u0939\u0930",
    locationPlaceholder: "\u0936\u0939\u0930 / \u0932\u094b\u0915\u0947\u0936\u0928 \u0926\u0930\u094d\u091c \u0915\u0930\u0947\u0902",
    useMyLocationTitle: "\u092e\u0947\u0930\u0940 \u0932\u094b\u0915\u0947\u0936\u0928 \u0915\u093e \u0909\u092a\u092f\u094b\u0917 \u0915\u0930\u0947\u0902", profileName: "\u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u0928\u093e\u092e", enterNamePlaceholder: "\u0905\u092a\u0928\u093e \u0928\u093e\u092e \u0932\u093f\u0916\u0947\u0902", designation: "\u092a\u0926", enterDesignationPlaceholder: "\u0905\u092a\u0928\u093e \u092a\u0926 \u0932\u093f\u0916\u0947\u0902", profilePhoto: "\u092a\u094d\u0930\u094b\u092b\u093e\u0907\u0932 \u092b\u094b\u091f\u094b", searchParty: "\u092a\u093e\u0930\u094d\u091f\u0940 \u0916\u094b\u091c\u0947\u0902...", searchTemplate: "\u091f\u0947\u092e\u094d\u092a\u0932\u0947\u091f \u0916\u094b\u091c\u0947\u0902...", uploadLeaderPhotos: "\u0928\u0947\u0924\u093e\u0913\u0902 \u0915\u0940 \u092b\u094b\u091f\u094b \u0905\u092a\u0932\u094b\u0921 \u0915\u0930\u0947\u0902 (6 \u0924\u0915)", searchState: "\u0930\u093e\u091c\u094d\u092f / \u0915\u0947\u0902\u0926\u094d\u0930 \u0936\u093e\u0938\u093f\u0924 \u092a\u094d\u0930\u0926\u0947\u0936 \u0916\u094b\u091c\u0947\u0902...", searchOccasion: "\u0905\u0935\u0938\u0930 \u0916\u094b\u091c\u0947\u0902...", matterMessage: "\u0932\u093f\u0916\u093e \u0939\u0941\u0906 \u0938\u0902\u0926\u0947\u0936", mainPhotoSelected: "\u092e\u0941\u0916\u094d\u092f \u092b\u094b\u091f\u094b \u091a\u0941\u0928\u0940 \u0917\u0908",
    loginRequired: "\u0915\u0943\u092a\u092f\u093e \u092a\u0939\u0932\u0947 \u0932\u0949\u0917\u093f\u0928 \u0915\u0930\u0947\u0902\u0964",
    leaderSaveFailed: "\u0928\u0947\u0924\u093e \u0938\u0947\u0935 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964 \u0926\u094b\u092c\u093e\u0930\u093e \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    leaderDeleteFailed: "\u0928\u0947\u0924\u093e \u0939\u091f\u093e\u092f\u093e \u0928\u0939\u0940\u0902 \u091c\u093e \u0938\u0915\u093e\u0964 \u0926\u094b\u092c\u093e\u0930\u093e \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    backgroundRemovalFailed: "\u092b\u094b\u091f\u094b \u0938\u0947 \u092c\u0948\u0915\u0917\u094d\u0930\u093e\u0909\u0902\u0921 \u0928\u0939\u0940\u0902 \u0939\u091f\u093e\u0964 \u0938\u093e\u092b\u093c \u092b\u094b\u091f\u094b \u0915\u0947 \u0938\u093e\u0925 \u092b\u093f\u0930 \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    voiceNotSupported: "\u0907\u0938 \u092c\u094d\u0930\u093e\u0909\u091c\u093c\u0930 \u092e\u0947\u0902 \u0935\u0949\u092f\u0938 \u0907\u0928\u092a\u0941\u091f \u0938\u092e\u0930\u094d\u0925\u093f\u0924 \u0928\u0939\u0940\u0902 \u0939\u0948\u0964 \u0915\u092e\u093e\u0902\u0921 \u091f\u093e\u0907\u092a \u0915\u0930\u0947\u0902\u0964",
    voiceCaptureFailed: "\u0935\u0949\u092f\u0938 \u0907\u0928\u092a\u0941\u091f \u0930\u093f\u0915\u0949\u0930\u094d\u0921 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964 \u0926\u094b\u092c\u093e\u0930\u093e \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    voiceStartFailed: "\u0935\u0949\u092f\u0938 \u0907\u0928\u092a\u0941\u091f \u0936\u0941\u0930\u0942 \u0928\u0939\u0940\u0902 \u0939\u094b \u0938\u0915\u093e\u0964 \u0926\u094b\u092c\u093e\u0930\u093e \u0915\u094b\u0936\u093f\u0936 \u0915\u0930\u0947\u0902\u0964",
    aiProRequired: "AI \u092a\u094b\u0938\u094d\u091f\u0930 \u092c\u0928\u093e\u0928\u0947 \u0915\u0947 \u0932\u093f\u090f Pro \u0905\u0915\u094d\u0938\u0947\u0938 \u091c\u0930\u0942\u0930\u0940 \u0939\u0948\u0964",
    posterLinkCopied: "\u092a\u094b\u0938\u094d\u091f\u0930 \u0932\u093f\u0902\u0915 \u0915\u0949\u092a\u0940 \u0939\u094b \u0917\u092f\u093e\u0964",
  }
};

type Translation = (typeof translations)["en"];

type FestivalDesignPlan = {
  greetingPosition: "top-right" | "top-center";
  messagePosition: "below-greeting" | "middle-right";
  decorationStyle: "elegant" | "festive" | "minimal" | "traditional";
  primaryColor: string;
  accentColor: string;
  textColor: string;
  messageAlignment: "center" | "left";
  photoPosition: "left" | "center" | "right";
  photoSize: "small" | "medium" | "large";
};

type PosterProps = {
  designPlan: FestivalDesignPlan | null;
  party: Party;
  state: string;
  language: LanguageId;
  location: string;
  title: string;
  name: string;
  position: string;
  slogan: string;
  greeting: string;
  photo: string;
  extraPhoto: string;
  festivalPersonalityImage: string;
  leaders: Leader[];
  multiLeaderPhotos: string[];
  occasion: string;
  templateId: string;
  background: string;
  accent: string;
  customText: string;
  festivalMatter: string;
  customTextX: number;
  customTextY: number;
  customTextSize: number;
  photoZoom: number;
  photoX: number;
  photoY: number;
  t: Translation;
};

function PartyLogo({
  party,
  className = "",
}: { party: Party; className?: string }) {
  const [failed, setFailed] = useState(false);

  if (failed) {
    return (
      <div className={`flex items-center justify-center font-black text-white ${className}`}>
        {party.fallback}
      </div>
    );
  }

  return (
    <img
      src={party.logo}
      alt={party.name}
      className={`object-contain ${className}`}
      onError={() => setFailed(true)}
    />
  );

}

function MasterPoster({
  party,
  state,
  language,
  location,
  title,
  name,
  position,
  slogan,
  greeting,
  photo,
  extraPhoto,

  leaders,
  multiLeaderPhotos,
  occasion,
  templateId,
  background,
  accent,
  customText,
  festivalMatter,
  customTextX,
  customTextY,
  customTextSize,
  photoZoom,
  photoX,
  photoY,
  t,
}: PosterProps) {
  const displayTitle =
    templateId === "festival" ? (greeting || "") :
    language === "pa"
      ? `${state} \u0a26\u0a40 \u0a06\u0a35\u0a3e\u0a1c\u0a3c`
      : language === "hi"
        ? `${state} \u0915\u0940 \u0906\u0935\u093e\u091c\u093c`
        : `Awaaz ${state} Di`;
  const displayName = name || "";
  const displayPosition = position || "";
  const displaySlogan = slogan || "";
  const displayGreeting =
    templateId === "festival" ? "" :
    templateId === "political" ? "POLITICAL" :
    templateId === "meeting" ? "MEETING" :
    templateId === "joining" ? "JOINING" : "";

  const selectedLeaderPhoto = name && photo ? [{ id: -1, name, position, photo, stateId: "", partyId: party.id }] : [];

  const leaderPhotos = multiLeaderPhotos.slice(0, 6).map((leaderPhoto, index) => ({
    id: `multi-${index}`,
    name: `Leader ${index + 1}`,
    position: "",
    photo: leaderPhoto,
    stateId: "",
    partyId: party.id,
  }));

  const photoStyle: CSSProperties = {
    transform: `translate(${photoX}%, ${photoY}%) scale(${photoZoom})`,
    transformOrigin: "center center",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  return (
    <div

      className="relative mx-auto w-full overflow-hidden"
      style={{
        containerType: "inline-size",
        aspectRatio: "1080 / 1350",
        background,
        color: "#111827",
        fontFamily: "Arial, Helvetica, sans-serif",
      }}
    >
      <div className="absolute left-[3%] right-[3%] top-[2.5%] h-[8.5%] overflow-hidden rounded-[1.4%] border border-white/20 bg-red-800 shadow-sm">
  <div className="absolute inset-y-0 left-0 flex w-[34%] items-center px-[2.5%]">
    <div
      className="truncate text-[clamp(11px,2.2vw,25px)] font-black uppercase"
      style={{ color: "#ffffff" }}
    >
      {party.id === "ljp" ? "LJP" : party.id === "bjp" ? "BJP" : party.id === "congress" ? "INC" : party.id === "aap" ? "AAP" : party.id === "sad" ? "SAD" : party.name}
    </div>
  </div>

  <div className="absolute inset-y-0 left-[34%] right-[22%] flex items-center justify-center px-[1%]">
    <div className="whitespace-nowrap text-center text-[clamp(10px,2vw,22px)] font-black tracking-[0.04em] text-white">
      SAFRI POSTER STUDIO
    </div>
  </div>

  <div className="absolute inset-y-[10%] right-[1.5%] flex w-[18%] items-center justify-end">
    <div className="flex h-full aspect-square items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-white shadow-md">
      <PartyLogo party={party} className="h-[82%] w-[82%]" />
    </div>
  </div>
</div>

<div className="absolute left-[3%] right-[3%] top-[11.5%] h-[0.65%] overflow-hidden rounded-full">
  <div className="h-1/3 bg-orange-500" />
  <div className="h-1/3 bg-white" />
  <div className="h-1/3 bg-green-600" />
</div>

      <div
        className="absolute inset-x-0 text-center"
        style={{ top: "14%", height: "13.5%", padding: "0.5% 4% 0" }}
      >
        <div
          className="font-black leading-[1.15]"
          style={{
            fontSize: templateId === "festival" ? "clamp(18px, 4.2cqw, 46px)" : "clamp(22px, 5cqw, 56px)",
            backgroundImage:
              templateId === "festival" ? "linear-gradient(90deg, #dc2626 0%, #f59e0b 30%, #16a34a 65%, #2563eb 100%)" : "linear-gradient(110deg, #991b1b 0%, #b91c1c 48%, #d97706 100%)",
            WebkitBackgroundClip: "text",
            backgroundClip: "text",
            color: "transparent",
          }}
        >
          {displayTitle}
        </div>

        {displayGreeting && (
          <div
            className="mt-1 font-bold"
            style={{ fontSize: "clamp(12px, 1.9cqw, 20px)", color: accent }}
          >
            {displayGreeting}
          </div>
        )}
</div>

      {leaderPhotos.length > 0 && (
        <div
          className="absolute inset-x-0 flex items-center justify-center"
          style={{
            top: "25.5%",
            height: templateId === "festival" ? "7%" : "9%",
            padding: "0 4%",
            gap: "2%",
          }}
        >
          {leaderPhotos.map((leader) => (
            <div
              key={leader.id}
              className="flex items-center justify-center overflow-hidden rounded-full bg-white"
              style={{
                width: templateId === "festival" ? (leaderPhotos.length >= 6 ? "8%" : "15%") : (leaderPhotos.length >= 6 ? "11%" : "16%"),
                aspectRatio: "1",
                border: templateId === "festival" ? `5px solid ${accent}` : `5px solid ${accent}`,
                boxShadow: templateId === "festival" ? "0 5px 14px rgba(0,0,0,0.18)" : "0 5px 16px rgba(31,41,55,0.20)",
                flexShrink: 0,
              }}
            >
              <img
                src={leader.photo}
                alt={leader.name}
                className="h-full w-full object-cover"
              />
            </div>
          ))}
        </div>
      )}

      {displaySlogan && (
        <div
          className="absolute inset-x-0 text-center font-bold"
          style={{
            top: "34.5%",
            padding: "0 5%",
            fontSize: templateId === "festival" ? "clamp(20px, 3.4cqw, 37px)" : "clamp(12px, 2cqw, 20px)",
            lineHeight: 1.32,
            color: templateId === "festival" ? "#FFD54F" : accent,
            textShadow: templateId === "festival" ? "0 2px 4px rgba(0,0,0,0.85)" : "none",
          }}
        >
          {displaySlogan}
        </div>
      )}

      <div
        className="absolute inset-x-0 flex"
        style={{
          top: "40%",
          height: "50%",
          padding: "2% 5% 0",
          gap: "4%",
        }}
      >
        <div
          className="flex h-full min-w-0 flex-col justify-start"
          style={{ width: "47%", paddingTop: "1.5%" }}
        >
          <div
            className="font-black uppercase"
            style={{
              fontSize: templateId === "festival" ? "clamp(12px, 2.6cqw, 28px)" : "clamp(14px, 2.9cqw, 31px)",
              color: "#8B1E2D",
              letterSpacing: "0.03em",
              lineHeight: 1.15,
            }}
          >
            {t.specialMessage}
          </div>


          {templateId === "festival" && festivalMatter.trim() && (
            <div
              className="mt-3 w-full min-w-0 whitespace-pre-wrap break-words font-bold leading-relaxed"
              style={{ fontSize: "clamp(16px, 2.8cqw, 30px)", lineHeight: 1.32, color: "#172033", flex: "1 1 auto", minHeight: 0, overflow: "hidden" }}
            >
              {festivalMatter}
            </div>
          )}

          {templateId !== "festival" && customText && (
            <div
              className="mt-3 w-full min-w-0 whitespace-pre-wrap break-words font-bold leading-relaxed"
              style={{
                fontSize: "clamp(12px, 2.1cqw, 22px)",
                lineHeight: 1.32,
                color: "#172033",
                flex: "1 1 auto",
                minHeight: 0,
                overflow: "hidden",
              }}
              ref={(element) => {
                if (!element) return;
                const maxSize = Math.max(10, Math.min(26, element.clientWidth * 0.095));
                const minSize = 10;
                element.style.fontSize = `${maxSize}px`;
                let size = maxSize;
                while (
                  size > minSize &&
                  (element.scrollHeight > element.clientHeight + 1)
                ) {
                  size -= 0.5;
                  element.style.fontSize = `${size}px`;
                }
              }}
            >
              {customText}
            </div>
          )}

          {templateId !== "festival" && location && (
            <div
              className="mt-7 font-bold"
              style={{
                fontSize: "clamp(12px, 2.1cqw, 23px)",
                color: "#4b5563",
              }}
            >
              {location}
            </div>
          )}
        </div>

        <div
          className="flex flex-col items-center justify-center"
          style={{ width: "49%" }}
        >
          <div
            className="relative overflow-hidden rounded-[28px]"
            style={{
              width: templateId === "festival" ? "88%" : "92%",
              aspectRatio: "0.86",
              border: templateId === "festival" ? `8px solid ${accent}` : `8px solid ${accent}`,
              boxShadow: templateId === "festival" ? "0 12px 30px rgba(0,0,0,0.22)" : "0 16px 36px rgba(17,24,39,0.30), 0 0 0 3px rgba(255,255,255,0.65)",
            }}
          >
            {photo ? (
              <img src={photo} alt={displayName || "Leader"} style={photoStyle} />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center"
                style={{
                  background: "rgba(255,255,255,0.65)",
                  color: "#9ca3af",
                  fontSize: "24px",
                  fontWeight: 700,
                }}
              >
                {t.noLeaders}
              </div>
            )}
          </div>

          {displayName && (
            <div
              className="mt-4 text-center font-black"
              style={{
                fontSize: templateId === "festival" ? "clamp(16px, 3cqw, 32px)" : "clamp(18px, 3.4cqw, 38px)",
                color: "#111827",
              }}
            >
              {displayName}
            </div>
          )}

          {displayPosition && (
            <div
              className="mt-1 text-center font-bold"
              style={{
                fontSize: templateId === "festival" ? "clamp(16px, 2.7cqw, 28px)" : "clamp(13px, 2.2cqw, 23px)",
                color: templateId === "festival" ? "#FFD54F" : accent,
                textShadow: templateId === "festival" ? "0 2px 4px rgba(0,0,0,0.85)" : "none",
              }}
            >
              {displayPosition}
            </div>
          )}
        </div>
      </div>


      <div
        className="absolute inset-x-0 bottom-0 flex items-center justify-center overflow-hidden text-center"
        style={{
          height: "9%",
          backgroundImage:
            templateId === "festival" ? "linear-gradient(135deg, rgba(127,29,29,0.98), rgba(153,27,27,0.98))" : "linear-gradient(135deg, #166534, #15803d, #14532d)",
          color: "#ffffff",
          padding: "0 4%",
          boxSizing: "border-box",
        }}
      >
        <div className="w-full min-w-0 overflow-hidden">
          <div
            className="w-full break-words font-black uppercase leading-tight"
            style={{
              fontSize: "clamp(13px, 2.5cqw, 27px)",
              letterSpacing: "0.02em",
              overflowWrap: "anywhere",
            }}
          >
            {party.name}
          </div>
          <div
            className="mt-1 w-full truncate font-semibold leading-tight"
            style={{ fontSize: "clamp(11px, 1.8cqw, 20px)" }}
          >
            {state}
          </div>
        </div>
      </div>

      {templateId === "festival" && (
        <div
          className="pointer-events-none absolute inset-0 z-40"
          style={{
            border: "8px solid rgba(255,255,255,0.55)",
          }}
        />
      )}
    </div>
  );
}
function Poster({
  party,
  state,
  language,
  location,
  title,
  name,
  position,
  slogan,
  greeting,
  photo,
  extraPhoto,
  festivalPersonalityImage,
  leaders,
  multiLeaderPhotos,
  occasion,
  templateId,
  background,
  accent,
  customText,
  festivalMatter,
  designPlan,
  customTextX,
  customTextY,
  customTextSize,
  photoZoom,
  photoX,
  photoY,
  t,
}: PosterProps) {
  const displayTitle =
    templateId === "festival" ? (greeting || "") :
    language === "pa"
      ? `${state} \u0a26\u0a40 \u0a06\u0a35\u0a3e\u0a1c\u0a3c`
      : language === "hi"
        ? `${state} \u0915\u0940 \u0906\u0935\u093e\u091c\u093c`
        : `Awaaz ${state} Di`;

  const displayName = name || "";
  const displayPosition = position || "";
  const displaySlogan = slogan || "";
  const displayGreeting =
    templateId === "festival" ? greeting || "" : "";

  const isMasterTemplate = templateId === "political" || templateId === "joining" || templateId === "meeting" || templateId === "festival";

  if (isMasterTemplate) {
    return (
      <MasterPoster
        designPlan={null}
        party={party}
        state={state}
        language={language}
        location={location}
        title={title}
        name={name}
        position={position}
        slogan={slogan}
        greeting={greeting}
        photo={photo}
        extraPhoto={extraPhoto}
        festivalPersonalityImage={festivalPersonalityImage}
        leaders={leaders}
        multiLeaderPhotos={multiLeaderPhotos}
        occasion={occasion}
        templateId={templateId}
        background={background}
        accent={accent}
        customText={customText}
        festivalMatter={festivalMatter}
        customTextX={customTextX}
        customTextY={customTextY}
        customTextSize={customTextSize}
        photoZoom={photoZoom}
        photoX={photoX}
        photoY={photoY}
        t={t}
      />
    );
  }


  const selectedLeaderPhoto =
    name && photo
      ? [
          {
            id: -1,
            name,
            position,
            photo,
            stateId: "",
            partyId: party.id,
          },
        ]
      : [];

  const leaderPhotos = multiLeaderPhotos.slice(0, 6).map((leaderPhoto, index) => ({
    id: `multi-${index}`,
    name: `Leader ${index + 1}`,
    position: "",
    photo: leaderPhoto,
    stateId: "",
    partyId: party.id,
  }));

  const photoStyle: CSSProperties = {
    transform: `translate(${photoX}%, ${photoY}%) scale(${photoZoom})`,
    transformOrigin: "center center",
    width: "100%",
    height: "100%",
    objectFit: "cover",
  };

  return (
    <div
      className="relative w-full overflow-hidden rounded-none"
      style={{
        aspectRatio: "1080 / 1350",
        backgroundImage: templateId === "festival" ? undefined : background,
        color: "#111827",
        fontFamily: "Arial, sans-serif",
      }}
    >
      {templateId === "festival" && <div className="absolute inset-0 bg-white/10" />}

      <div className="absolute left-[3%] right-[3%] top-[2.5%] h-[8.5%] overflow-hidden rounded-[1.4%] border border-white/20 bg-red-800 shadow-sm">
        <div className="absolute inset-y-0 left-0 flex w-[34%] items-center px-[2.5%]">
          <div
            className="truncate text-[clamp(11px,2.2vw,25px)] font-black uppercase"
            style={{ color: accent }}
          >
            {party.id === "ljp" ? "LJP" : party.id === "bjp" ? "BJP" : party.id === "congress" ? "INC" : party.id === "aap" ? "AAP" : party.id === "sad" ? "SAD" : party.name}
          </div>
        </div>

        <div className="absolute inset-y-0 left-[34%] right-[22%] flex items-center justify-center px-[1%]">
          <div className="whitespace-nowrap text-center text-[clamp(10px,2vw,22px)] font-black tracking-[0.04em] text-white">
            SAFRI POSTER STUDIO
          </div>
        </div>

        <div className="absolute inset-y-[10%] right-[1.5%] flex w-[18%] items-center justify-end">
          <div className="flex h-full aspect-square items-center justify-center overflow-hidden rounded-full border-[3px] border-white bg-white shadow-md">
            <PartyLogo
              party={party}
              className="h-[82%] w-[82%]"
            />
          </div>
        </div>
      </div>

      <div className="absolute left-[3%] right-[3%] top-[11.5%] h-[0.65%] overflow-hidden rounded-full">
        <div className="h-1/3 bg-orange-500" />
        <div className="h-1/3 bg-white" />
        <div className="h-1/3 bg-green-600" />
      </div>


      {templateId !== "festival" && leaderPhotos.length > 0 && (
        <div className="absolute left-[3%] right-[3%] top-[28%] h-[7%]">
          <div className="flex h-full items-center justify-center gap-[1.5%]">
            {leaderPhotos.map((leader) => (
              <div
                key={leader.id}
                className="flex h-full min-w-0 flex-1 items-center justify-center"
              >
                <div
                  className="relative aspect-square h-[88%] overflow-hidden rounded-full border-[4px] border-white shadow-lg"
                  style={{
                    boxShadow: `0 0 0 3px ${accent}55, 0 5px 14px rgba(0,0,0,0.22)`,
                    maxWidth: "150px",
                  }}
                >
                  {leader.photo ? (
                    <img
                      src={leader.photo}
                      alt={leader.name}
                      className="h-full w-full object-cover"
                    />
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {templateId === "festival" ? (
        <div className="absolute left-[3%] right-[3%] top-[12.2%] bottom-[5.5%] flex flex-col gap-[2%] overflow-hidden rounded-[2%] bg-white px-[4%] py-[3%]">
          {/* FESTIVAL-MATTER-BODY-FIX */}
          {festivalMatter.trim() && (
            <div
              className="min-h-0 w-full flex-1 overflow-hidden whitespace-pre-wrap break-words text-left font-bold leading-relaxed"
              style={{
                fontSize: "clamp(12px, 2.1cqw, 22px)",
                lineHeight: 1.32,
                color: "#172033",
              }}
            >
              {festivalMatter}
            </div>
          )}
        </div>
      ) : (
        <>
      {customText && (
        <div
          className="absolute z-50 max-w-[75%] whitespace-pre-wrap break-words text-center font-black leading-tight"
          style={{
            left: `${customTextX}%`,
            top: `${customTextY}%`,
            transform: "translate(-50%, -50%)",
            fontSize: `${customTextSize}vw`,
            color: accent,
            textShadow: "0 1px 0 rgba(255,255,255,0.85)",
          }}
        >
          {customText}
        </div>
      )}

        </>
      )}
      <div
        className="absolute bottom-[2.2%] left-[3%] right-[3%] flex min-h-[5%] items-center justify-center rounded-[1.5%] px-[3%] text-center text-white shadow-md"
        style={{ background: accent }}
      >
        <div className="truncate text-[clamp(12px,2.2vw,25px)] font-black">
          {party.name}
        </div>
      </div>

      {templateId === "festival" && (
        <div
          className="pointer-events-none absolute inset-[1.2%] rounded-[1.5%] border-[3px] border-white/70"
          aria-hidden="true"
        />
      )}
    </div>
  );
}

export default function CreatePosterPage() {
  const [posterId, setPosterId] = useState<string | null>(null);
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setPosterId(params.get("poster"));
  }, []);


  const posterRef = useRef<HTMLDivElement | null>(null);

  const trackAnalyticsEvent = async (
    eventName: string,
    details: {
      partyId?: string;
      stateId?: string;
      language?: string;
      occasion?: string;
      templateId?: string;
      background?: string;
      metadata?: Record<string, unknown>;
    } = {}
  ) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      await supabase.from("analytics_events").insert({
        user_id: user.id,
        event_name: eventName,
        party_id: details.partyId || null,
        state_id: details.stateId || null,
        language: details.language || null,
        occasion: details.occasion || null,
        template_id: details.templateId || null,
        background: details.background || null,
        metadata: details.metadata || {},
      });
    } catch (error) {
      console.error("Analytics tracking failed:", error);
    }
  };

  const [selectedPartyId, setSelectedPartyId] = useState("ljp");
  const [partySearch, setPartySearch] = useState("");
  const [dbParties, setDbParties] = useState<any[]>([]);
  const [dbStates, setDbStates] = useState<any[]>([]);
  const [dbOccasions, setDbOccasions] = useState<any[]>([]);
  const [dbTemplates, setDbTemplates] = useState<any[]>([]);
  const [dbBackgrounds, setDbBackgrounds] = useState<any[]>([]);
  const [selectedTemplate, setSelectedTemplate] = useState("political");
  const [templateSearch, setTemplateSearch] = useState("");
  const [mobileControlsOpen, setMobileControlsOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
const [mobileActiveControl, setMobileActiveControl] = useState("user-details");
  const [mobilePosterStep, setMobilePosterStep] = useState<"details" | "preview">("details");

  const [selectedStateId, setSelectedStateId] = useState("punjab");
  const [stateSearch, setStateSearch] = useState("");
  const [location, setLocation] = useState("");
  const [festivalOccasion, setFestivalOccasion] = useState("diwali");
  const [occasionSearch, setOccasionSearch] = useState("");
  const [occasionOpen, setOccasionOpen] = useState(false);
  const [isPro, setIsPro] = useState(false);
  const DEV_FORCE_FREE = false;
  const [selectedBackgroundId, setSelectedBackgroundId] = useState("");
  const [backgroundSearch, setBackgroundSearch] = useState("");


  useEffect(() => {
    const loadAccess = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) {
        setIsPro(false);
        return;
      }
      await trackAnalyticsEvent("app_open");

      try {
        const accessResponse = await fetch("/api/pro-access", { cache: "no-store" });
        if (!accessResponse.ok) {
          setIsPro(false);
          return;
        }

        const accessData = await accessResponse.json();
        setIsPro(DEV_FORCE_FREE ? false : accessData?.isPro === true);
      } catch {
        setIsPro(false);
      }
    };

    loadAccess();

    const loadParties = async () => {
      const { data, error } = await supabase.from("parties").select("id, name, short_name, primary_color, logo_url").eq("is_active", true).order("created_at");
      if (!error && data) setDbParties(data);
    };

    loadParties();

    const loadStates = async () => {
      const { data, error } = await supabase.from("states").select("id, name").eq("is_active", true).order("name");
      if (!error && data) setDbStates(data);
    };

    loadStates();

    const loadOccasions = async () => {
      const { data, error } = await supabase.from("occasions").select("id, name, category, is_premium, is_active").eq("is_active", true).order("created_at");
      if (!error && data) setDbOccasions(data);
    };

    loadOccasions();

    const loadTemplates = async () => {
      const { data, error } = await supabase.from("poster_templates").select("id, name, description, category, state_id, party_id, is_premium, is_active, template_data").eq("is_active", true).order("created_at");
      if (!error && data) setDbTemplates(data);
    };

    loadTemplates();

  const loadBackgrounds = async () => {
    const { data, error } = await supabase.from("poster_backgrounds").select("id, name, image_url, category, state_id, party_id, is_premium, is_active, occasion_key").eq("is_active", true).order("created_at");
    if (!error && data) setDbBackgrounds(data);
  };

  loadBackgrounds();
  }, []);
  const [selectedLanguage, setSelectedLanguage] =
    useState<LanguageId>("pa");
  const [selectedLeaderId, setSelectedLeaderId] =
    useState("");

  const [title, setTitle] = useState("Punjab Di Awaaz");
  const [name, setName] = useState("");
  const [position, setPosition] =
    useState("State Leader");
  const [slogan, setSlogan] = useState(
        "Seva - Sangharsh - Samarpan"
  );
  const [festivalGreeting, setFestivalGreeting] = useState(
    festivalGreetings["diwali"]?.["pa"] || ""
  );

  useEffect(() => {
    setFestivalGreeting(
      festivalGreetings[festivalOccasion]?.[selectedLanguage] || ""
    );
  }, [festivalOccasion, selectedLanguage]);

  const [festivalMatter, setFestivalMatter] = useState("");
  const [festivalDesignPlan, setFestivalDesignPlan] = useState<FestivalDesignPlan | null>(null);
  const [aiStudioMode, setAiStudioMode] = useState<"festival" | "political">("festival");

  useEffect(() => {
    const occasionName =
      festivalOccasions.find((item) => item.id === festivalOccasion)?.name || "Festival";
    const messages: Record<LanguageId, string> = {
      en: `Warm wishes to everyone on the auspicious occasion of ${occasionName}. May this day bring peace, happiness, unity and prosperity to all.`,
      pa: `${occasionTranslations[festivalOccasion] || occasionName} à¨¦à©‡ à¨ªà¨¾à¨µà¨¨ à¨®à©Œà¨•à©‡ à¨¤à©‡ à¨¸à¨­ à¨¨à©‚à©° à¨²à©±à¨–-à¨²à©±à¨– à¨µà¨§à¨¾à¨ˆà¨†à¨‚à¥¤ à¨‡à¨¹ à¨¦à¨¿à¨¨ à¨¸à¨­ à¨¦à©‡ à¨œà©€à¨µà¨¨ à¨µà¨¿à©±à¨š à¨¸à©à©±à¨–, à¨¸à¨¼à¨¾à¨‚à¨¤à©€, à¨à¨•à¨¤à¨¾ à¨…à¨¤à©‡ à¨–à©à¨¸à¨¼à¨¹à¨¾à¨²à©€ à¨²à©ˆ à¨•à©‡ à¨†à¨µà©‡à¥¤`,
      hi: `${occasionName} \u0915\u0947 \u092a\u093e\u0935\u0928 \u0905\u0935\u0938\u0930 \u092a\u0930 \u0938\u092d\u0940 \u0915\u094b \u0939\u093e\u0930\u094d\u0926\u093f\u0915 \u0936\u0941\u092d\u0915\u093e\u092e\u0928\u093e\u090f\u0902\u0964 \u092f\u0939 \u0926\u093f\u0928 \u0938\u092d\u0940 \u0915\u0947 \u091c\u0940\u0935\u0928 \u092e\u0947\u0902 \u0938\u0941\u0916, \u0936\u093e\u0902\u0924\u093f, \u090f\u0915\u0924\u093e \u0914\u0930 \u0938\u092e\u0943\u0926\u094d\u0927\u093f \u0932\u0947\u0915\u0930 \u0906\u090f\u0964`,
    };
    setFestivalMatter(messages[selectedLanguage]);
  }, [festivalOccasion, selectedLanguage]);
  const [photo, setPhoto] = useState("");
  const [profilePhoto, setProfilePhoto] = useState("");
  const [savedProfilePhoto, setSavedProfilePhoto] = useState("");
  const [extraPhoto, setExtraPhoto] = useState("");
  const [multiLeaderPhotos, setMultiLeaderPhotos] = useState<string[]>([]);
  const [isRemovingPhotoBackground, setIsRemovingPhotoBackground] = useState(false);
  const [leaders, setLeaders] = useState<Leader[]>([]);

  const [downloading, setDownloading] = useState(false);
  const [savingPoster, setSavingPoster] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [aiGenerating, setAiGenerating] = useState(false);
  const [aiRequest, setAiRequest] = useState("");
  const [shareMenuOpen, setShareMenuOpen] =
    useState(false);

  const [backgroundMode, setBackgroundMode] =
    useState<BackgroundMode>("solid");
  const [backgroundColor, setBackgroundColor] =
    useState("#ffffff");
  const [backgroundColor2, setBackgroundColor2] =
    useState("#e5e7eb");

  const [photoZoom, setPhotoZoom] = useState(1);
  const [photoX, setPhotoX] = useState(0);
  const [photoY, setPhotoY] = useState(0);

  const [customText, setCustomText] = useState("");
  const [customTextX, setCustomTextX] = useState(50);
  const [customTextY, setCustomTextY] = useState(88);
  const [customTextSize, setCustomTextSize] = useState(4);

  const t = translations[selectedLanguage] || translations.en;

  const availablePartyIds =
    statePartyMap[selectedStateId] || allPartyIds;

  const availableParties = parties.filter((party) =>
    availablePartyIds.includes(party.id)
  ).map((party) => {
    const dbParty = dbParties.find((item) => item.short_name === party.fallback);
    return dbParty
      ? { ...party, name: dbParty.name, color: dbParty.primary_color || party.color, logo: dbParty.logo_url || party.logo }
      : party;
  });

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

  const dbState = dbStates.find((state) => {
    const name = state.name.toLowerCase().trim();
    const aliases: Record<string, string> = {
      "jammu and kashmir": "jammu-kashmir",
      "andaman and nicobar islands": "andaman",
      "dadra and nagar haveli and daman and diu": "dadra-nagar-haveli",
    };
    const mappedId = aliases[name] || name.replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    return mappedId === selectedState.id;
  });

  const localizedStateName =
    stateTranslations[selectedState.id]?.[
      selectedLanguage
    ] || dbState?.name || selectedState.name;

  const dbOccasion = dbOccasions.find((occasion) =>
    occasion.name.toLowerCase().trim() === festivalOccasions.find((item) => item.id === festivalOccasion)?.name.toLowerCase().trim()
  );

  const currentOccasionAccess = festivalOccasion === "diwali" ? "free" : (dbOccasion?.is_premium ? "pro" : (festivalOccasions.find((item) => item.id === festivalOccasion)?.access || "free"));

  useEffect(() => {
    if (!isPro && currentOccasionAccess === "pro") {
      const firstFreeOccasion = festivalOccasions.find(
        (occasion) => !isOccasionPremium(occasion, dbOccasions)
      );

      if (firstFreeOccasion) {
        setFestivalOccasion(firstFreeOccasion.id);
      }
    }
  }, [isPro, currentOccasionAccess, dbOccasions]);

  const displayTemplates: Template[] = templates.map((localTemplate) => {
    const dbItem = dbTemplates.find(
      (item) => item.template_data?.templateId === localTemplate.id
    );

    return {
      ...localTemplate,
      name: dbItem?.name || localTemplate.name,
      description: dbItem?.description || localTemplate.description,
    };
  });
  const selectedTemplateData =
    templates.find(
      (template) => template.id === selectedTemplate
    ) || templates[0];

  const dbTemplate = dbTemplates.find((template) =>
    template.template_data?.templateId === selectedTemplate
  );

  const canUseBackground = (background: PosterBackground) => {
    const dbItem = dbBackgrounds.find((item) => String(item.id) === String(background.id));
    const premium = dbItem?.is_premium === true || background.access === "pro";
    return !premium || isPro;
  };

  const displayBackgrounds: PosterBackground[] = dbBackgrounds.length > 0 ? dbBackgrounds.map((item) => ({ id: String(item.id), name: item.name || "Untitled Background", file: item.image_url || "", access: item.is_premium ? "pro" : "free", category: item.category || "General", featured: false })) : posterBackgrounds;

  const selectedLocalBackground = displayBackgrounds.find((background) =>
    background.id === selectedBackgroundId
  );

  const dbBackground = dbBackgrounds.find((background) =>
    background.name === selectedLocalBackground?.name
  );

  const currentBackgroundAccess = dbBackground?.is_premium ? "pro" : "free";

  const accent = selectedParty.color;
  const filteredBackgrounds = displayBackgrounds.filter((background) => background.name.toLowerCase().includes(backgroundSearch.toLowerCase().trim()));
  const filteredParties = availableParties.filter((party) => party.name.toLowerCase().includes(partySearch.toLowerCase().trim()));
  const filteredTemplates = displayTemplates.filter((template) => (String(template.name || "") + " " + String(template.description || "")).toLowerCase().includes(templateSearch.toLowerCase().trim()));
  const filteredOccasions = festivalOccasions.filter((occasion) => matchesOccasionSearch(occasion, occasionSearch) || (occasionTranslations[occasion.id] || "").includes(occasionSearch.trim()));

  const filteredStates = states.filter((state) => (stateTranslations[state.id]?.[selectedLanguage] || state.name).toLowerCase().includes(stateSearch.toLowerCase().trim()));

  const filteredLeaders = leaders.filter((leader) => (leader.stateId === selectedStateId || leader.stateId === "all") && (leader.partyId === selectedParty.id || leader.partyId === "all"));
const selectedFestivalPersonalityImage =
  festivalPersonalityImages[festivalOccasion] || "";

const selectedOnlineFestivalBackground = dbBackgrounds.find(
  (background) =>
    String(background.occasion_key || "").trim().toLowerCase() ===
      festivalOccasion.trim().toLowerCase() &&
    typeof background.image_url === "string" &&
    background.image_url.trim() !== "" &&
    (background.is_premium !== true || isPro)
)?.image_url || "";

const selectedFestivalBackground =
  selectedOnlineFestivalBackground ||
  festivalBackgrounds[festivalOccasion] ||
  "/assets/festival-backgrounds-v2/community.svg";

const getDesignerBackground = () => {
  if (selectedTemplate === "festival" && selectedFestivalBackground && !selectedBackgroundId) {
    return `url("${selectedFestivalBackground}")`;
  }

  if (selectedBackgroundId) {
    const selectedBackground = displayBackgrounds.find((background) => background.id === selectedBackgroundId);
    if (selectedBackground && canUseBackground(selectedBackground)) {
      return `url("${selectedBackground.file}")`;
    }
  }

  if (backgroundMode === "gradient") {
    return `linear-gradient(135deg, ${backgroundColor}, ${backgroundColor2})`;
  }

  if (backgroundMode === "pattern") {
    return `repeating-linear-gradient(
      45deg,
      ${backgroundColor} 0px,
      ${backgroundColor} 18px,
      ${backgroundColor2} 18px,
      ${backgroundColor2} 36px
    )`;
  }

  if (backgroundColor.toLowerCase() === "#ffffff") {
    return `linear-gradient(135deg, ${accent}22 0%, #ffffff 78%)`;
  }

  return backgroundColor;
};
  const posterBackground = getDesignerBackground();
  useEffect(() => {
    const loadSavedLeaders = async () => {
      try {
        const { data: userData } = await supabase.auth.getUser();

        if (!userData.user) {
          setLeaders([]);
          return;
        }

        const { data, error } = await supabase
          .from("saved_leaders")
          .select("id, name, position, photo_url")
          .eq("user_id", userData.user.id)
          .order("created_at", { ascending: false });

        if (error) {
          console.error("Error loading saved leaders:", error);
          setLeaders([]);
          return;
        }

        setLeaders((data ?? []).map((leader) => ({
          id: String(leader.id),
          name: leader.name,
          position: leader.position || "",
          photo: leader.photo_url || "",
          extraPhoto: "",
          stateId: "all",
          partyId: "all",
        })));
      } catch (error) {
        console.error("Error loading saved leaders:", error);
        setLeaders([]);
      }
    };

    loadSavedLeaders();
  }, []);
  useEffect(() => {
    if (!posterId) return;

    const loadSavedPoster = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data, error } = await supabase
          .from("saved_posters")
          .select("poster_data")
          .eq("id", posterId)
          .eq("user_id", user.id)
          .single();

        if (error || !data?.poster_data) {
          console.error(error);
          return;
        }

        const saved = data.poster_data;

        if (saved.partyId) setSelectedPartyId(saved.partyId);
        if (saved.stateId) setSelectedStateId(saved.stateId);
        if (saved.language) setSelectedLanguage(saved.language);
        if (saved.occasion) setFestivalOccasion(saved.occasion);
        if (saved.templateId) setSelectedTemplate(saved.templateId);

        if (saved.backgroundMode) setBackgroundMode(saved.backgroundMode);
        if (saved.selectedBackgroundId) {
          const savedBackground = displayBackgrounds.find((background) => background.id === saved.selectedBackgroundId);
          if (savedBackground && canUseBackground(savedBackground)) {
            setSelectedBackgroundId(saved.selectedBackgroundId);
          }
        }
        if (saved.backgroundColor) setBackgroundColor(saved.backgroundColor);
        if (saved.backgroundColor2) setBackgroundColor2(saved.backgroundColor2);

        if (saved.title !== undefined) setTitle(saved.title);
        if (saved.name !== undefined) setName(saved.name);
        if (saved.position !== undefined) setPosition(saved.position);
        if (saved.slogan !== undefined) setSlogan(saved.slogan);
        if (saved.location !== undefined) setLocation(saved.location);

        if (saved.photo !== undefined) setPhoto(saved.photo);
        if (saved.extraPhoto !== undefined) setExtraPhoto(saved.extraPhoto);
        if (saved.selectedLeaderId !== undefined) {
          setSelectedLeaderId(String(saved.selectedLeaderId || ""));
        }

        if (saved.customText !== undefined) setCustomText(saved.customText);
        if (saved.customTextX !== undefined) setCustomTextX(saved.customTextX);
        if (saved.customTextY !== undefined) setCustomTextY(saved.customTextY);
        if (saved.customTextSize !== undefined) setCustomTextSize(saved.customTextSize);

        if (saved.photoZoom !== undefined) setPhotoZoom(saved.photoZoom);
        if (saved.photoX !== undefined) setPhotoX(saved.photoX);
        if (saved.photoY !== undefined) setPhotoY(saved.photoY);
      } catch (error) {
        console.error(error);
      }
    };

    loadSavedPoster();
  }, [posterId]);

  useEffect(() => {
    if (posterId) return;

    const loadProfileDefaults = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) return;

        const { data, error } = await supabase
          .from("profiles")
          .select("full_name, position, party_id, state_id, photo_url")
          .eq("id", user.id)
          .single();

        if (error || !data) {
          console.error(error);
          return;
        }

        if (data.full_name) setName(data.full_name);
        if (data.photo_url) {
          setSavedProfilePhoto(data.photo_url);
          setProfilePhoto(data.photo_url);
        }
        if (data.position) setPosition(data.position);
        if (data.party_id) setSelectedPartyId(data.party_id);
        if (data.state_id) setSelectedStateId(data.state_id);
      } catch (error) {
        console.error(error);
      }
    };

    loadProfileDefaults();
  }, [posterId]);
  useEffect(() => {
    setPosition((current) => {
      if (
        current === "State Leader"
      ) {
        return t.stateLeader;
      }

      return current;
    });
  }, [selectedLanguage, t.stateLeader]);

  const handleStateChange = (stateId: string) => {
    setSelectedStateId(stateId);
    trackAnalyticsEvent("state_selected", { stateId, partyId: selectedPartyId });

    const partyIds =
      statePartyMap[stateId] || allPartyIds;

    if (!partyIds.includes(selectedPartyId)) {
      setSelectedPartyId(partyIds[0]);
    }

    setSelectedLeaderId("");
    setName("");
    setPosition(t.stateLeader);
    setPhoto("");
    setExtraPhoto("");
    setPhotoZoom(1);
    setPhotoX(0);
    setPhotoY(0);
  };

  const handlePartyChange = (partyId: string) => {
    setSelectedPartyId(partyId);
    trackAnalyticsEvent("party_selected", { partyId, stateId: selectedStateId });
    setSelectedLeaderId("");
    setName("");
    setPosition(t.stateLeader);
    setPhoto("");
    setExtraPhoto("");
    setPhotoZoom(1);
    setPhotoX(0);
    setPhotoY(0);
  };

  const handleLeaderChange = (leaderId: string) => {
    setSelectedLeaderId(leaderId);

    if (!leaderId) {
      setName("");
      setPosition(t.stateLeader);
      setPhoto("");
      setExtraPhoto("");
      return;
    }

    const leader = filteredLeaders.find(
      (item) => String(item.id) === leaderId
    );

    if (!leader) return;

    setName(leader.name);
    setPosition(leader.position);
    setPhoto(leader.photo || "");
    setExtraPhoto(leader.extraPhoto || "");
  };

  const saveLeader = async () => {
    if (!name.trim()) {
      alert(t.enterName);
      return;
    }

    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert(t.loginRequired);
        return;
      }

      const { data, error } = await supabase.from("saved_leaders").insert({ user_id: user.id, name: name.trim(), position: position.trim() || t.stateLeader, photo_url: photo || null }).select("id, name, position, photo_url").single();

      if (error || !data) {
        console.error(error);
        alert(t.leaderSaveFailed);
        return;
      }

      const newLeader: Leader = { id: String(data.id), name: data.name, position: data.position || t.stateLeader, photo: data.photo_url || "", extraPhoto: "", stateId: selectedStateId, partyId: selectedParty.id };

      setLeaders((current) => [...current, newLeader]);
      setSelectedLeaderId(String(newLeader.id));
      alert(t.saveSuccess);
    } catch (error) {
      console.error(error);
      alert(t.leaderSaveFailed);
    }
  };

  const deleteLeader = async (leaderId: string) => {
    try {
      const { data: { user } } = await supabase.auth.getUser();

      if (!user) {
        alert(t.loginRequired);
        return;
      }

      const { error } = await supabase
        .from("saved_leaders")
        .delete()
        .eq("id", leaderId)
        .eq("user_id", user.id);

      if (error) {
        console.error(error);
        alert(t.leaderDeleteFailed);
        return;
      }

      setLeaders((current) => current.filter((leader) => leader.id !== leaderId));

      if (selectedLeaderId === String(leaderId)) {
        setSelectedLeaderId("");
        setName("");
        setPosition(t.stateLeader);
        setPhoto("");
        setExtraPhoto("");
      }
    } catch (error) {
      console.error(error);
      alert(t.leaderDeleteFailed);
    }
  };

  const removeUploadedImageBackground = async (
    file: File
  ): Promise<string> => {
    const { removeBackground } = await import(
      "@imgly/background-removal"
    );

    const transparentBlob = await removeBackground(file, {
      model: "isnet_quint8",
      output: {
        format: "image/png",

      },
    });

    return await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = () => {
        if (typeof reader.result === "string") {
          resolve(reader.result);
        } else {
          reject(new Error("Could not convert transparent PNG."));
        }
      };

      reader.onerror = () => {
        reject(reader.error ?? new Error("Could not read processed image."));
      };

      reader.readAsDataURL(transparentBlob);
    });
  };

  const handleRemoveBackgroundForPhotos = async () => {
    if (isRemovingPhotoBackground) return;

    if (!photo && multiLeaderPhotos.length === 0) {
      alert(t.photoRequired);
      return;
    }

    setIsRemovingPhotoBackground(true);
    try {
      const processDataUrl = async (dataUrl: string, fileName: string) => {
        const response = await fetch(dataUrl);
        const blob = await response.blob();
        const file = new File([blob], fileName, {
          type: blob.type || "image/png",
        });
        return await removeUploadedImageBackground(file);
      };

      const updatedMainPhoto = photo
        ? await processDataUrl(photo, "main-photo.png")
        : "";

      const updatedLeaderPhotos: string[] = [];
      for (let i = 0; i < multiLeaderPhotos.length; i++) {
        updatedLeaderPhotos.push(
          await processDataUrl(multiLeaderPhotos[i], `leader-${i + 1}.png`)
        );
      }

      if (photo) setPhoto(updatedMainPhoto);
      if (multiLeaderPhotos.length > 0) setMultiLeaderPhotos(updatedLeaderPhotos);
    } catch (error) {
      console.error("Background removal failed:", error);
      alert(t.backgroundRemovalFailed);
    } finally {
      setIsRemovingPhotoBackground(false);
    }
  };

  const handlePhoto = (
    file: File | undefined,
    type: "main" | "extra"
  ) => {
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert(t.imageError);
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result !== "string") return;

      // Show the uploaded photo directly, without background processing.
      if (type === "main") {
        setPhoto(reader.result);
      } else {
        setExtraPhoto(reader.result);
      }
    };

    reader.onerror = () => {
      alert(t.imageError);
    };

    reader.readAsDataURL(file);
  };

  const handleMultiLeaderPhotos = (files: FileList | null) => {
    if (!files) return;

    const remainingSlots = Math.max(0, 6 - multiLeaderPhotos.length);
    const selectedFiles = Array.from(files)
      .filter((file) => file.type.startsWith("image/"))
      .slice(0, remainingSlots);

    if (selectedFiles.length === 0) {
      alert(t.leaderPhotoLimit);
      return;
    }

    void Promise.all(
      selectedFiles.map(
        (file) =>
          new Promise<string>((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
              if (typeof reader.result === "string") {
                resolve(reader.result);
              } else {
                reject(new Error("Could not read leader photo."));
              }
            };

            reader.onerror = () => {
              reject(reader.error ?? new Error("Could not read leader photo."));
            };

            reader.readAsDataURL(file);
          })
      )
    )
      .then((photos) => {
        setMultiLeaderPhotos((prev) => [...prev, ...photos].slice(0, 6));
      })
      .catch((error: unknown) => {
        console.error("Leader photo upload failed:", error);
        alert(t.imageError);
      });
  };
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
          const reader = new FileReader();

          reader.onloadend = () => {
            resolve(
              typeof reader.result === "string"
                ? reader.result
                : src
            );
          };

          reader.onerror = () => resolve(src);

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

          img.removeAttribute("srcset");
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
          new Promise<void>((resolve) => {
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

            setTimeout(done, 3000);
          })
      )
    );
  };

  const generatePoster = async (): Promise<{
    dataUrl: string;
    filename: string;
  } | null> => {
    if (!posterRef.current) {
      return null;
    }

    let clone: HTMLDivElement | null = null;

    try {
      const original = posterRef.current;

      clone = original.cloneNode(
        true
      ) as HTMLDivElement;

      clone.style.width = "1080px";
      clone.style.height = "1350px";
      clone.style.maxWidth = "none";
      clone.style.minWidth = "1080px";
      clone.style.aspectRatio = "1080 / 1350";
      clone.style.position = "fixed";
      clone.style.left = "0";
      clone.style.top = "0";
      clone.style.margin = "0";
      clone.style.transform = "none";
      clone.style.zIndex = "999999";
      clone.style.visibility = "visible";

      document.body.appendChild(clone);

      await prepareImagesForDownload(clone);
      await waitForImages(clone);

      await new Promise<void>((resolve) => {
        requestAnimationFrame(() => {
          requestAnimationFrame(() => resolve());
        });
      });

      const dataUrl = await toPng(clone, {
        cacheBust: false,
        pixelRatio: 1,
       backgroundColor: "#ffffff",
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
          if (node instanceof HTMLElement) {
            return !node.dataset.downloadIgnore;
          }

          return true;
        },
      });

      clone.remove();
      clone = null;

      const safeState =
        selectedState.name
          .replace(/[^a-z0-9]+/gi, "-")
          .replace(/^-|-$/g, "");

      const safeParty =
        selectedParty.fallback.replace(
          /[^a-z0-9]+/gi,
          "-"
        );

      const filename =
        `${safeState}-${safeParty}-${selectedTemplate}-1080x1350.png`;

      return {
        dataUrl,
        filename,
      };
    } catch (error) {
      if (clone?.parentNode) {
        clone.parentNode.removeChild(clone);
      }

      console.error(
        "Poster generation failed:",
        error
      );

      return null;
    }
  };

  const uploadSavedPosterImage = async (dataUrl: string, userId: string, posterId: string, filename: string) => {
    const blob = await (await fetch(dataUrl)).blob();
    const path = `${userId}/${posterId}-${filename}`;

    const { error: uploadError } = await supabase.storage
      .from("saved-posters")
      .upload(path, blob, {
        contentType: "image/png",
        upsert: true,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("saved-posters")
      .getPublicUrl(path);

    return data.publicUrl;
  };

  const savePoster = async () => {
    if (savingPoster) return;

    try {
      setSavingPoster(true);

      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        alert(t.loginRequired);
        return;
      }

      console.log("SAVE USER:", user.id, user.email);

      const posterData = {
        partyId: selectedParty.id,
        partyName: selectedParty.name,
        stateId: selectedStateId,
        stateName: localizedStateName,
        language: selectedLanguage,
        occasion: festivalOccasion,
        templateId: selectedTemplate,
        backgroundMode,
                selectedBackgroundId,
backgroundColor,
        backgroundColor2,
        title,
        name,
        position,
        slogan,
        location,
        photo,
        extraPhoto,
        leaderIds: filteredLeaders.map((leader) => leader.id),
        selectedLeaderId,
        customText,
        customTextX,
        customTextY,
        customTextSize,
        photoZoom,
        photoX,
        photoY,
      };

      let savedPosterId = posterId;

      if (savedPosterId) {
        const result = await supabase
          .from("saved_posters")
          .update({
            title: name.trim() || title || "Untitled Poster",
            poster_data: posterData,
            updated_at: new Date().toISOString(),
          })
          .eq("id", savedPosterId)
          .eq("user_id", user.id);

        if (result.error) throw result.error;
      } else {
        const result = await supabase
          .from("saved_posters")
          .insert({
            user_id: user.id,
            title: name.trim() || title || "Untitled Poster",
            poster_data: posterData,
          })
          .select("id")
          .single();

        if (result.error) throw result.error;
        savedPosterId = result.data.id;
        setPosterId(savedPosterId);
      }

      const generated = await generatePoster();
      if (!generated || !savedPosterId) {
        throw new Error("Poster image generation failed.");
      }

      const imageUrl = await uploadSavedPosterImage(
        generated.dataUrl,
        user.id,
        savedPosterId,
        generated.filename
      );

      const { error: imageUpdateError } = await supabase
        .from("saved_posters")
        .update({ image_url: imageUrl })
        .eq("id", savedPosterId)
        .eq("user_id", user.id);

      if (imageUpdateError) throw imageUpdateError;
      await trackAnalyticsEvent("poster_saved", {
        partyId: selectedParty.id,
        stateId: selectedStateId,
        language: selectedLanguage,
        occasion: festivalOccasion,
        templateId: selectedTemplate,
        background: selectedBackgroundId || backgroundMode,
        metadata: { savedPosterId },
      });
    } catch (error) {
      console.error("Poster save failed:", error);
      alert(`${t.posterSaveFailed}: ${error instanceof Error ? error.message : String(error)}`);
    } finally {
      setSavingPoster(false);
    }
  };

  const downloadPoster = async () => {
    if (downloading || sharing) return;

    try {
      setDownloading(true);

      const result =
        await generatePoster();

      if (!result) {
        throw new Error(
          "PNG generation failed"
        );
      }

      const link =
        document.createElement("a");

      link.download = result.filename;
      link.href = result.dataUrl;

      document.body.appendChild(link);
      link.click();
      await trackAnalyticsEvent("poster_downloaded", {
        partyId: selectedParty.id,
        stateId: selectedStateId,
        language: selectedLanguage,
        occasion: festivalOccasion,
        templateId: selectedTemplate,
        background: selectedBackgroundId || backgroundMode,
      });
      link.remove();
    } catch (error) {
      console.error(error);
      alert(t.downloadError);
    } finally {
      setDownloading(false);
    }
  };

  const startFestivalVoiceInput = () => {
    if (typeof window === "undefined") return;

    type VoiceResult = {
      results: ArrayLike<ArrayLike<{ transcript: string }>>;
    };
    type VoiceRecognition = {
      lang: string;
      interimResults: boolean;
      onresult: ((event: VoiceResult) => void) | null;
      onerror: (() => void) | null;
      start: () => void;
    };
    type VoiceWindow = Window & {
      SpeechRecognition?: new () => VoiceRecognition;
      webkitSpeechRecognition?: new () => VoiceRecognition;
    };

    const speechWindow = window as VoiceWindow;
    const Recognition =
      speechWindow.SpeechRecognition ||
      speechWindow.webkitSpeechRecognition;

    if (!Recognition) {
      alert(t.voiceNotSupported);
      return;
    }

    const recognition = new Recognition();
    recognition.lang =
      selectedLanguage === "pa" ? "pa-IN" :
      selectedLanguage === "hi" ? "hi-IN" : "en-IN";
    recognition.interimResults = false;

    recognition.onresult = (event) => {
      const transcript = event.results[0]?.[0]?.transcript?.trim();
      if (!transcript) return;

      setAiRequest(transcript);

      const normalized = transcript.toLowerCase();
      const match = festivalOccasions.find((occasion) =>
        (normalized.includes(occasion.name.toLowerCase()) || transcript.includes(occasionTranslations[occasion.id] || "__no_punjabi_match__"))
      );

      if (match) {
        setFestivalOccasion(match.id);
        setSelectedBackgroundId("");
        setBackgroundMode("solid");
      }
    };

    recognition.onerror = () => {
      alert(t.voiceCaptureFailed);
    };

    try {
      recognition.start();
    } catch {
      alert(t.voiceStartFailed);
    }
  };

  const generatePosterWithAI = async (occasionOverride?: string) => {
    const targetOccasion = occasionOverride || festivalOccasion;

    if (!isPro) {
      alert(t.aiProRequired);
      return;
    }

    if (aiGenerating) return;

    try {
      setAiGenerating(true);

      const response = await fetch("/api/ai/generate-poster", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          templateId: aiStudioMode === "festival" ? "festival" : "ai-political",
          occasion: aiStudioMode === "festival" ? targetOccasion : "",
          language:
            selectedLanguage === "pa"
              ? "Punjabi"
              : selectedLanguage === "hi"
                ? "Hindi"
                : "English",
          partyName: selectedParty.name,
          stateName: localizedStateName,
          userRequest:
            aiRequest.trim() ||
            "Create a suitable greeting poster",
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.error || t.aiGenerationFailed
        );
      }

      if (aiStudioMode === "festival") {
        setFestivalGreeting(
          result.content.headline || festivalGreeting
        );
        setFestivalMatter(
          result.content.message || festivalMatter
        );
        if (result.content.designPlan) {
          setFestivalDesignPlan(result.content.designPlan);
        }
      } else {
        const aiHeadline = result.content.headline || "";
        const aiMessage = result.content.message || "";
        setCustomText([aiHeadline, aiMessage].filter(Boolean).join("\n\n"));
      }

      await trackAnalyticsEvent("ai_generate", {
        partyId: selectedParty.id,
        stateId: selectedStateId,
        language: selectedLanguage,
        occasion: aiStudioMode === "festival" ? targetOccasion : "",
        templateId: aiStudioMode === "festival" ? "festival" : "ai-political",
        background: selectedBackgroundId || backgroundMode,
      });

      if (aiStudioMode === "festival") {
        setMobileControlsOpen(false);
        posterRef.current?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }

      alert(t.aiContentGenerated);
    } catch (error) {
      console.error("AI poster generation failed:", error);
      alert(
        error instanceof Error
          ? error.message
          : t.aiGenerationFailed
      );
    } finally {
      setAiGenerating(false);
    }
  };

  const downloadGeneratedFile = (
    dataUrl: string,
    filename: string
  ) => {
    const link =
      document.createElement("a");

    link.download = filename;
    link.href = dataUrl;

    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  const shareNative = async () => {
    if (!navigator.share) {
      return false;
    }

    try {
      setSharing(true);

      const result =
        await generatePoster();

      if (!result) {
        throw new Error(
          "Poster generation failed"
        );
      }

      const blob =
        await (
          await fetch(result.dataUrl)
        ).blob();

      const file = new File(
        [blob],
        result.filename,
        {
          type: "image/png",
        }
      );

      const shareData: ShareData = {
        title:
          `${selectedParty.name} Poster`,
        text:
          `${title} - ${name}`,
        files: [file],
      };

      if (
        navigator.canShare &&
        navigator.canShare({
          files: [file],
        })
      ) {
        await navigator.share(
          shareData
        );

      await trackAnalyticsEvent("poster_shared", {
        partyId: selectedParty.id,
        stateId: selectedStateId,
        language: selectedLanguage,
        occasion: festivalOccasion,
        templateId: selectedTemplate,
        background: selectedBackgroundId || backgroundMode,
      });
        return true;
      }

      await navigator.share({
        title:
          `${selectedParty.name} Poster`,
        text:
          `${title} - ${name}`,
      });

      await trackAnalyticsEvent("poster_shared", {
        partyId: selectedParty.id,
        stateId: selectedStateId,
        language: selectedLanguage,
        occasion: festivalOccasion,
        templateId: selectedTemplate,
        background: selectedBackgroundId || backgroundMode,
      });
      return true;
    } catch (error) {
      console.error(
        "Native share failed:",
        error
      );

      return false;
    } finally {
      setSharing(false);
    }
  };

  const shareWhatsApp = async () => {
    setShareMenuOpen(false);

    const nativeWorked =
      await shareNative();

    if (nativeWorked) return;

    const text = encodeURIComponent(
      `${title}\n${name}\n${position}\n${slogan}\n${selectedParty.name} - ${localizedStateName}`
    );

    window.open(
      `https://wa.me/?text=${text}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const shareFacebook = async () => {
    setShareMenuOpen(false);

    const posterUrl =
      window.location.href;

    const url =
      `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        posterUrl
      )}`;

    window.open(
      url,
      "_blank",
      "noopener,noreferrer,width=700,height=600"
    );
  };

  const shareInstagram = async () => {
    setShareMenuOpen(false);

    const result =
      await generatePoster();

    if (!result) {
      alert(t.shareError);
      return;
    }

    downloadGeneratedFile(
      result.dataUrl,
      result.filename
    );

    alert(t.instagramInfo);

    window.open(
      "https://www.instagram.com/",
      "_blank",
      "noopener,noreferrer"
    );
  };

  const copyPosterLink = async () => {
    try {
      const url = window.location.href;

      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(
          url
        );
      } else {
        const textarea =
          document.createElement(
            "textarea"
          );

        textarea.value = url;
        textarea.style.position = "fixed";
        textarea.style.opacity = "0";

        document.body.appendChild(
          textarea
        );

        textarea.focus();
        textarea.select();

        document.execCommand("copy");
        textarea.remove();
      }

      alert(t.posterLinkCopied);
      setShareMenuOpen(false);
    } catch (error) {
      console.error(
        "Copy link failed:",
        error
      );

      alert(
        "Copy failed. Please copy the link from the browser address bar."
      );
    }
  };

  const sharePoster = () => {
    setShareMenuOpen((value) => !value);
  };

  const resetPhotoSettings = () => {
    setPhotoZoom(1);
    setPhotoX(0);
    setPhotoY(0);
  };

  const removeMainPhoto = () => {
    setPhoto("");
    resetPhotoSettings();
  };

  const removeExtraPhoto = () => {
    setExtraPhoto("");
  };

  return (
    <main className="min-h-screen bg-slate-100 p-4 md:p-8 text-slate-900">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <div
          className="mb-6 rounded-3xl p-6 text-white shadow-xl"
          style={{
            background:
              `linear-gradient(135deg, #101D3A, #263858)`,
          }}
        >
          <div className="hidden flex flex-col gap-4 md:flex md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.2em] opacity-80">
                {t.appTitle}
              </p>



              <p className="mt-2 text-sm opacity-90">
            {localizedStateName} -{" "}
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


<div className="grid items-start gap-5 lg:grid-cols-[400px_minmax(0,1fr)] xl:gap-6">

          {/* LEFT PANEL */}
          <section id="mobile-poster-options" className={`fixed inset-0 left-0 z-[110] w-full overflow-y-auto border-r border-slate-200 bg-slate-50 p-4 shadow-2xl transition-transform duration-300 order-2 space-y-4 ${mobilePosterStep === "details" ? "translate-x-0" : "-translate-x-full"} lg:sticky lg:top-4 lg:relative lg:inset-auto lg:z-auto lg:w-auto lg:translate-x-0 lg:overflow-visible lg:rounded-3xl lg:border lg:border-slate-200 lg:bg-white lg:p-5 lg:shadow-[0_14px_40px_rgba(15,23,42,0.08)] lg:order-1`}>
            <div className="mb-4 hidden border-b border-slate-200 pb-4 lg:block">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.22em] text-amber-600">{t.professionalEditor}</p>
              <h2 className="mt-1 text-xl font-black tracking-tight text-slate-900">{t.posterSettings}</h2>
              <p className="mt-1 text-sm leading-5 text-slate-500">{t.personalizePoster}</p>
            </div>
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-sm lg:hidden">
              <div><p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-amber-600">{t.posterStudio}</p><h2 className="text-base font-black text-slate-900">{t.posterOptions}</h2></div>

            </div>
            <nav className="mb-4 space-y-2 border-b border-slate-200 pb-4">
  {[
    { id: "profile", label: t.sectionProfile },
    { id: "language", label: t.sectionLanguage },
    { id: "state", label: t.sectionState },
    { id: "party", label: t.sectionParty },
    { id: "template", label: t.sectionTemplate },
    { id: "leader-photos", label: t.sectionLeaderPhotos },
    { id: "background", label: t.sectionBackground },
    { id: "occasion", label: t.sectionOccasion },
    { id: "user-details", label: t.sectionUserDetails },
    { id: "matter-message", label: t.sectionMatterMessage },
    { id: "additional-photos-text", label: t.sectionAdditionalPhotos },
    { id: "background-remover", label: t.sectionBackgroundRemover },
  ].map((item) => (
    <div key={item.id} className="space-y-2">
    <button
      type="button"
      onClick={() => {
        setMobileActiveControl((current) => current === item.id ? "" : item.id);
        setMobileControlsOpen(true);
      }}
      className={`w-full rounded-xl border px-3 py-3 text-left text-sm font-bold ${
        mobileActiveControl === item.id
          ? "border-amber-300 bg-amber-50 text-amber-800"
          : "border-slate-200 bg-white text-slate-700"
      }`}
    >
      {item.label}
    </button>
    {item.id === "profile" && mobileActiveControl === "profile" && (
      <div className="space-y-4 rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <div>
          <label className="mb-2 block text-sm font-bold">{t.profileName}</label>
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
            placeholder={t.enterNamePlaceholder}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">{t.designation}</label>
          <input
            value={position}
            onChange={(e) => setPosition(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
            placeholder={t.enterDesignationPlaceholder}
          />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">{t.profilePhoto}</label>
          {profilePhoto && (
            <img
              src={profilePhoto}
              alt={t.profilePhoto}
              className="mb-3 h-24 w-24 rounded-full border border-slate-200 object-cover"
            />
          )}
          <input
            type="file"
            accept="image/*"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (!file) return;
              const reader = new FileReader();
              reader.onload = () => {
                if (typeof reader.result === "string") {
                  setProfilePhoto(reader.result);
                }
              };
              reader.readAsDataURL(file);
            }}
            className="w-full text-sm"
          />
          <p className="mt-2 text-xs text-slate-500">
            Selected photo preview. Permanent profile-photo saving will be connected after storage is verified.
          </p>
        </div>
      </div>
    )}
    {item.id === "language" && mobileActiveControl === "language" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <label className="mb-2 block text-sm font-bold">{t.language}</label>
        <select
          value={selectedLanguage}
          onChange={(e) => setSelectedLanguage(e.target.value as LanguageId)}
          className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
        >
          {languages.map((language) => (
            <option key={language.id} value={language.id}>{language.name}</option>
          ))}
        </select>
      </div>
    )}
    {item.id === "party" && mobileActiveControl === "party" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <input type="search" value={partySearch} onChange={(e) => setPartySearch(e.target.value)} placeholder={t.searchParty} className="mb-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
        <div className="grid grid-cols-1 gap-2">
          {filteredParties.map((party) => (
            <button key={party.id} type="button" onClick={() => { handlePartyChange(party.id); setMobileActiveControl(""); setMobileControlsOpen(false); }} className="flex items-center gap-3 rounded-xl border p-3 text-left" style={{ borderColor: selectedPartyId === party.id ? party.color : "#e5e7eb", background: selectedPartyId === party.id ? `${party.color}12` : "white" }}>
              <div className="h-10 w-10 shrink-0 overflow-hidden rounded-xl" style={{ background: party.color }}><PartyLogo party={party} className="h-full w-full rounded-xl" /></div>
              <div className="min-w-0 flex-1"><div className="truncate text-sm font-bold">{party.name}</div><div className="text-xs font-bold" style={{ color: party.color }}>{party.fallback}</div></div>
            </button>
          ))}
        </div>
      </div>
    )}
    {item.id === "template" && mobileActiveControl === "template" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <input type="search" value={templateSearch} onChange={(e) => setTemplateSearch(e.target.value)} placeholder={t.searchTemplate} className="mb-3 w-full rounded-xl border border-slate-200 px-4 py-3 text-sm" />
        <div className="grid grid-cols-1 gap-2">
          {filteredTemplates.map((template) => (
            <button key={template.id} type="button" onClick={() => { setSelectedTemplate(template.id); setMobileActiveControl(""); setMobileControlsOpen(false); }} className={`rounded-xl border p-3 text-left text-sm font-bold ${selectedTemplate === template.id ? "border-amber-400 bg-amber-50 text-amber-800" : "border-slate-200 bg-white text-slate-700"}`}>
              {template.name}
            </button>
          ))}
        </div>

      </div>
    )}
    {item.id === "leader-photos" && mobileActiveControl === "leader-photos" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <label
          htmlFor="mobile-menu-multi-leader-photo-picker"
          className="block cursor-pointer rounded-xl px-4 py-3 text-center font-black text-white"
          style={{ background: accent }}
        >
          {t.uploadLeaderPhotos}
        </label>
        <input
          id="mobile-menu-multi-leader-photo-picker"
          type="file"
          accept="image/*"
          multiple
          onChange={(e: ChangeEvent<HTMLInputElement>) =>
            handleMultiLeaderPhotos(e.target.files)
          }
          className="hidden"
        />
        <p className="mt-2 text-sm text-slate-600">
          {multiLeaderPhotos.length} leader photo(s) selected
        </p>
      </div>
    )}
    {item.id === "state" && mobileActiveControl === "state" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <label className="mb-2 block text-sm font-bold">{t.state}</label>
        <input
          type="search"
          value={stateSearch}
          onChange={(e) => setStateSearch(e.target.value)}
          placeholder={t.searchState}
          aria-label={t.searchState}
          className="mb-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-medium outline-none"
        />
        <div className="max-h-64 w-full overflow-y-auto rounded-xl border border-slate-200 bg-white">
          {filteredStates.length > 0 ? (
            filteredStates.map((state) => (
              <button
                key={state.id}
                type="button"
                onClick={() => {
                  handleStateChange(state.id);
                  setStateSearch("");
                }}
                className="w-full border-b border-slate-100 px-4 py-3 text-left font-semibold last:border-b-0"
                style={{
                  backgroundColor: selectedStateId === state.id ? `${accent}18` : "white",
                  color: selectedStateId === state.id ? accent : "#111827",
                }}
              >
                {stateTranslations[state.id]?.[selectedLanguage] || state.name}
                {selectedStateId === state.id ? "Ã¢Å“â€œ" : ""}
              </button>
            ))
          ) : (
            <p className="p-4 text-sm text-slate-500">
              No matching State / UT found.
            </p>
          )}
        </div>
      </div>
    )}
    {item.id === "background" && mobileActiveControl === "background" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        {selectedTemplate === "festival" && selectedFestivalBackground && (
          <button type="button" onClick={() => { setSelectedBackgroundId(""); setBackgroundMode("solid"); }} className="mb-3 w-full rounded-xl border p-2 text-left font-bold">
            <div className="mb-2 h-20 rounded-lg bg-cover bg-center" style={{ backgroundImage: `url("${selectedFestivalBackground}")` }} />
            {festivalOccasions.find((occasion) => occasion.id === festivalOccasion)?.name || "Occasion Background"}
          </button>
        )}
        <div className="grid grid-cols-3 gap-2">
          {([["solid", t.solid], ["gradient", t.gradient], ["pattern", t.pattern]] as const).map(([mode, label]) => (
            <button key={mode} type="button" onClick={() => { setBackgroundMode(mode); setSelectedBackgroundId(""); }} className="rounded-xl border-2 px-2 py-3 text-sm font-black" style={{ borderColor: backgroundMode === mode ? accent : "#e5e7eb", background: backgroundMode === mode ? `${accent}12` : "white" }}>{label}</button>
          ))}
        </div>
        <div className="mt-4 grid grid-cols-2 gap-3">
          <label className="text-xs font-bold">{t.backgroundColor}<input type="color" value={backgroundColor} onChange={(e) => setBackgroundColor(e.target.value)} className="mt-2 h-10 w-full rounded-lg border" /></label>
          {backgroundMode !== "solid" && <label className="text-xs font-bold">{t.secondColor}<input type="color" value={backgroundColor2} onChange={(e) => setBackgroundColor2(e.target.value)} className="mt-2 h-10 w-full rounded-lg border" /></label>}
        </div>
        <div className="mt-5 border-t pt-4">
          <div className="mb-3 flex items-center justify-between"><span className="font-black">{selectedLanguage === "pa" ? "\u0A2A\u0A4D\u0A30\u0A40\u0A2E\u0A40\u0A05\u0A2E \u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21" : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0940\u092E\u093F\u092F\u092E \u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921" : "Premium Backgrounds"}</span><span className="rounded-full bg-slate-100 px-2 py-1 text-xs font-bold">{isPro ? "Pro" : "Free + Pro"}</span></div>
          <input type="search" value={backgroundSearch} onChange={(e) => setBackgroundSearch(e.target.value)} placeholder={selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21 \u0A32\u0A71\u0A2D\u0A4B..." : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093e\u0909\u0902\u0921 \u0916\u094b\u091c\u0947\u0902..." : "Search background..."} aria-label={selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21 \u0A32\u0A71\u0A2D\u0A4B" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093e\u0909\u0902\u0921 \u0916\u094b\u091c\u0947\u0902" : "Search background"} className="mb-3 w-full rounded-xl border px-4 py-3 text-sm" />
          <div className="grid max-h-80 grid-cols-2 gap-3 overflow-y-auto">
            {filteredBackgrounds.map((background) => {
              const locked = !canUseBackground(background);
              return (
                <button key={background.id} type="button" disabled={locked} onClick={() => { setSelectedBackgroundId(background.id); setBackgroundMode("solid"); }} className="relative overflow-hidden rounded-xl border-2 p-1 text-left disabled:cursor-not-allowed" style={{ borderColor: selectedBackgroundId === background.id ? accent : "#e5e7eb", opacity: locked ? 0.65 : 1 }}>
                  <div className="h-20 w-full rounded-lg bg-slate-100 bg-cover bg-center" style={{ backgroundImage: `url("${background.file}")` }} />
                  <div className="px-1 pb-1 pt-2"><div className="text-xs font-black">{background.name}</div><div className="mt-1 text-[10px] font-bold text-slate-500">{locked ? "Pro" : background.category}</div></div>
                  {locked && <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-black text-white">Pro</span>}
                </button>
              );
            })}
          </div>
        </div>
      </div>
    )}
    {item.id === "background-remover" && mobileActiveControl === "background-remover" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] space-y-3">
        <p className="text-sm leading-6 text-slate-600">
          Remove the background from your main photo and uploaded leader photos.
        </p>
        <button
          type="button"
          onClick={handleRemoveBackgroundForPhotos}
          disabled={isRemovingPhotoBackground || (!photo && multiLeaderPhotos.length === 0)}
          className="w-full rounded-xl px-4 py-3 text-center font-black text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60"
          style={{ background: accent }}
        >
          {isRemovingPhotoBackground ? (selectedLanguage === "pa" ? "\u0A15\u0A3E\u0A30\u0A35\u0A3E\u0A08 \u0A1C\u0A3E\u0A30\u0A40 \u0A39\u0A48..." : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u091C\u093E\u0930\u0940 \u0939\u0948..." : "Processing...") : (selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A0A\u0A02\u0A21 \u0A39\u0A1F\u0A3E\u0A13" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921 \u0939\u091F\u093E\u090F\u0901" : "Remove Background")}
        </button>
        <p className="text-xs leading-5 text-slate-600">
          {selectedLanguage === "pa" ? "\u0A38\u0A3C\u0A30\u0A24\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A28\u0A3F\u0A2F\u0A2E: \u0A2B\u0A4B\u0A1F\u0A4B \u0A26\u0A47 \u0A06\u0A15\u0A3E\u0A30, \u0A07\u0A70\u0A1F\u0A30\u0A28\u0A48\u0A71\u0A1F \u0A15\u0A28\u0A48\u0A15\u0A38\u0A3C\u0A28 \u0A05\u0A24\u0A47 \u0A21\u0A3F\u0A35\u0A3E\u0A08\u0A38 \u0A26\u0A40 \u0A15\u0A3E\u0A30\u0A17\u0A41\u0A1C\u0A3C\u0A3E\u0A30\u0A40 \u0A05\u0A28\u0A41\u0A38\u0A3E\u0A30 \u0A38\u0A2E\u0A3E\u0A02 \u0A32\u0A71\u0A17 \u0A38\u0A15\u0A26\u0A3E \u0A39\u0A48\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A2A\u0A4D\u0A30\u0A15\u0A3F\u0A30\u0A3F\u0A06 \u0A2A\u0A42\u0A30\u0A40 \u0A39\u0A4B\u0A23 \u0A24\u0A71\u0A15 \u0A09\u0A21\u0A40\u0A15 \u0A15\u0A30\u0A4B\u0964" : selectedLanguage === "hi" ? "\u0936\u0930\u094D\u0924\u0947\u0902 \u0914\u0930 \u0928\u093F\u092F\u092E: \u092B\u094B\u091F\u094B \u0915\u0947 \u0906\u0915\u093E\u0930, \u0907\u0902\u091F\u0930\u0928\u0947\u091F \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0914\u0930 \u0921\u093F\u0935\u093E\u0907\u0938 \u0915\u0940 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0937\u092E\u0924\u093E \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0938\u092E\u092F \u0932\u0917 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0915\u0943\u092A\u092F\u093E \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u092A\u0942\u0930\u0940 \u0939\u094B\u0928\u0947 \u0924\u0915 \u0907\u0902\u0924\u091C\u093E\u0930 \u0915\u0930\u0947\u0902\u0964" : "Terms &amp; Conditions: Background removal may take some time depending on photo size, internet connection, and device performance. Please wait until processing is complete."}
        </p>
      </div>
    )}
    {item.id === "user-details" && mobileActiveControl === "user-details" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] space-y-4">
        <div>
          <label className="mb-2 block text-sm font-bold">{t.uploadPhoto}</label>
          <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => handlePhoto(e.target.files?.[0], "main")} className="block w-full text-sm" />
          {photo && <button type="button" onClick={removeMainPhoto} className="mt-2 rounded-lg border px-3 py-2 text-sm font-bold">{t.removePhoto}</button>}
        </div>
        <div id="mobile-menu-shared-remove-background" className="rounded-xl border border-amber-200 bg-amber-50/50 p-3">
          <button
            type="button"
            onClick={handleRemoveBackgroundForPhotos}
            disabled={isRemovingPhotoBackground || (!photo && multiLeaderPhotos.length === 0)}
            className="w-full rounded-xl px-4 py-3 text-center font-black text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60"
            style={{ background: accent }}
          >
            {isRemovingPhotoBackground ? (selectedLanguage === "pa" ? "\u0A15\u0A3E\u0A30\u0A35\u0A3E\u0A08 \u0A1C\u0A3E\u0A30\u0A40 \u0A39\u0A48..." : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u091C\u093E\u0930\u0940 \u0939\u0948..." : "Processing...") : (selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A0A\u0A02\u0A21 \u0A39\u0A1F\u0A3E\u0A13" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921 \u0939\u091F\u093E\u090F\u0901" : "Remove Background")}
          </button>
          <p className="mt-2 text-xs leading-5 text-slate-600">
            {selectedLanguage === "pa" ? "\u0A38\u0A3C\u0A30\u0A24\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A28\u0A3F\u0A2F\u0A2E: \u0A2B\u0A4B\u0A1F\u0A4B \u0A26\u0A47 \u0A06\u0A15\u0A3E\u0A30, \u0A07\u0A70\u0A1F\u0A30\u0A28\u0A48\u0A71\u0A1F \u0A15\u0A28\u0A48\u0A15\u0A38\u0A3C\u0A28 \u0A05\u0A24\u0A47 \u0A21\u0A3F\u0A35\u0A3E\u0A08\u0A38 \u0A26\u0A40 \u0A15\u0A3E\u0A30\u0A17\u0A41\u0A1C\u0A3C\u0A3E\u0A30\u0A40 \u0A05\u0A28\u0A41\u0A38\u0A3E\u0A30 \u0A38\u0A2E\u0A3E\u0A02 \u0A32\u0A71\u0A17 \u0A38\u0A15\u0A26\u0A3E \u0A39\u0A48\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A2A\u0A4D\u0A30\u0A15\u0A3F\u0A30\u0A3F\u0A06 \u0A2A\u0A42\u0A30\u0A40 \u0A39\u0A4B\u0A23 \u0A24\u0A71\u0A15 \u0A09\u0A21\u0A40\u0A15 \u0A15\u0A30\u0A4B\u0964" : selectedLanguage === "hi" ? "\u0936\u0930\u094D\u0924\u0947\u0902 \u0914\u0930 \u0928\u093F\u092F\u092E: \u092B\u094B\u091F\u094B \u0915\u0947 \u0906\u0915\u093E\u0930, \u0907\u0902\u091F\u0930\u0928\u0947\u091F \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0914\u0930 \u0921\u093F\u0935\u093E\u0907\u0938 \u0915\u0940 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0937\u092E\u0924\u093E \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0938\u092E\u092F \u0932\u0917 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0915\u0943\u092A\u092F\u093E \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u092A\u0942\u0930\u0940 \u0939\u094B\u0928\u0947 \u0924\u0915 \u0907\u0902\u0924\u091C\u093E\u0930 \u0915\u0930\u0947\u0902\u0964" : "Terms &amp; Conditions: Background removal may take some time depending on photo size, internet connection, and device performance. Please wait until processing is complete."}
          </p>
        </div>
        <p className="text-xs leading-5 text-slate-600">{selectedLanguage === "pa" ? "\u0A07\u0A25\u0A47 \u0A06\u0A2A\u0A23\u0A40 \u0A2E\u0A41\u0A71\u0A16 \u0A2B\u0A4B\u0A1F\u0A4B \u0A05\u0A2A\u0A32\u0A4B\u0A21 \u0A15\u0A30\u0A4B\u0964 \u0A09\u0A2A\u0A30 \u0A06\u0A2A\u0A23\u0A3E \u0A28\u0A3E\u0A2E \u0A05\u0A24\u0A47 \u0A05\u0A39\u0A41\u0A26\u0A3E \u0A26\u0A30\u0A1C \u0A15\u0A30\u0A4B; \u0A35\u0A3E\u0A27\u0A42 \u0A2B\u0A4B\u0A1F\u0A4B\u0A06\u0A02 \u0A05\u0A24\u0A47 \u0A15\u0A38\u0A1F\u0A2E \u0A1F\u0A48\u0A15\u0A38\u0A1F \u0A32\u0A08 Additional Photos \u0A26\u0A40 \u0A35\u0A30\u0A24\u0A4B \u0A15\u0A30\u0A4B\u0964" : selectedLanguage === "hi" ? "\u092F\u0939\u093E\u0901 \u0905\u092A\u0928\u0940 \u092E\u0941\u0916\u094D\u092F \u092B\u094B\u091F\u094B \u0905\u092A\u0932\u094B\u0921 \u0915\u0930\u0947\u0902\u0964 \u090A\u092A\u0930 \u0905\u092A\u0928\u093E \u0928\u093E\u092E \u0914\u0930 \u092A\u0926 \u0926\u0930\u094D\u091C \u0915\u0930\u0947\u0902; \u0905\u0924\u093F\u0930\u093F\u0915\u094D\u0924 \u092B\u094B\u091F\u094B \u0914\u0930 \u0915\u0938\u094D\u091F\u092E \u091F\u0947\u0915\u094D\u0938\u094D\u091F \u0915\u0947 \u0932\u093F\u090F Additional Photos \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902\u0964" : "Upload your main photo here. Add your name and designation above; use Additional Photos only for extra photos and custom text."}</p>
        {selectedTemplate !== "festival" && (
          <div>
            <label className="mb-2 block text-sm font-bold">{t.posterTitle}</label>
            <input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
          </div>
        )}
        <div>
          <label className="mb-2 block text-sm font-bold">{t.leaderName}</label>
          <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">{t.position}</label>
          <input value={position} onChange={(e) => setPosition(e.target.value)} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
        </div>
        {selectedTemplate === "festival" ? (
          <div>
            <label className="mb-2 block text-sm font-bold">{t.matterMessage}</label>
            <textarea value={festivalMatter} onChange={(e) => setFestivalMatter(e.target.value)} rows={5} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
          </div>
        ) : (
          <div>
            <label className="mb-2 block text-sm font-bold">{t.slogan}</label>
            <textarea value={slogan} onChange={(e) => setSlogan(e.target.value)} rows={5} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
          </div>
        )}
        <div className="border-t pt-4">
          <label className="mb-2 block text-sm font-bold">{t.customText}</label>
          <input value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder={t.customText} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Text Size: {customTextSize}%</label>
          <input type="range" min="1" max="10" step="0.5" value={customTextSize} onChange={(e) => setCustomTextSize(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Horizontal Position: {customTextX}%</label>
          <input type="range" min="5" max="95" step="1" value={customTextX} onChange={(e) => setCustomTextX(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Vertical Position: {customTextY}%</label>
          <input type="range" min="5" max="95" step="1" value={customTextY} onChange={(e) => setCustomTextY(Number(e.target.value))} className="w-full" />
        </div>
        {selectedTemplate !== "festival" && (
          <button type="button" onClick={saveLeader} className="w-full rounded-xl px-4 py-3 font-bold text-white" style={{ background: accent }}>
            {t.saveLeader}
          </button>
        )}
      </div>
    )}
    {item.id === "matter-message" && mobileActiveControl === "matter-message" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
        <label className="mb-2 block text-sm font-bold">{t.slogan}</label>
        <textarea value={slogan} onChange={(e) => setSlogan(e.target.value)} rows={5} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
      </div>
    )}
    {item.id === "additional-photos-text" && mobileActiveControl === "additional-photos-text" && (
      <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)] space-y-5">
        <div>
          <label className="mb-2 block text-sm font-bold">{t.extraPhoto}</label>
          <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => handlePhoto(e.target.files?.[0], "extra")} className="block w-full text-sm" />
          {extraPhoto && <button type="button" onClick={removeExtraPhoto} className="mt-2 rounded-lg border px-3 py-2 text-sm font-bold">{t.removePhoto}</button>}
        </div>
        <div className="border-t pt-4">
          <label className="mb-2 block text-sm font-bold">{t.customText}</label>
          <input value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder={t.customText} className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Text Size: {customTextSize}</label>
          <input type="range" min="1" max="10" step="0.5" value={customTextSize} onChange={(e) => setCustomTextSize(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Horizontal Position: {customTextX}</label>
          <input type="range" min="5" max="95" step="1" value={customTextX} onChange={(e) => setCustomTextX(Number(e.target.value))} className="w-full" />
        </div>
        <div>
          <label className="mb-2 block text-sm font-bold">Vertical Position: {customTextY}</label>
          <input type="range" min="5" max="95" step="1" value={customTextY} onChange={(e) => setCustomTextY(Number(e.target.value))} className="w-full" />
        </div>
      </div>
    )}    {item.id === "occasion" && mobileActiveControl === "occasion" && (
      <div className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
        <label className="mb-2 block text-sm font-black text-slate-800">
          {t.festival}
        </label>
        <input
          value={occasionSearch}
          onChange={(e) => {
            const value = e.target.value;
            setOccasionSearch(value);
            const match = festivalOccasions.find((occasion) =>
              matchesOccasionSearch(occasion, value)
            );
            if (match) {
              setFestivalOccasion(match.id);
              setSelectedBackgroundId("");
              setBackgroundMode("solid");
            }
          }}
          placeholder={t.searchOccasion}
          className="mb-3 w-full rounded-xl border border-amber-200 px-4 py-3 font-semibold"
        />


        <div className="max-h-64 overflow-y-auto rounded-xl border border-amber-200 p-1">
          {filteredOccasions.map((occasion) => {
            const locked = isOccasionPremium(occasion, dbOccasions) && !isPro;
            return (
              <button
                key={occasion.id}
                type="button"
                disabled={locked}
                onClick={() => {
                  setFestivalOccasion(occasion.id);
                                setSelectedTemplate("festival");
                  setSelectedBackgroundId("");
                  setBackgroundMode("solid");
                  setOccasionSearch("");
                  setOccasionOpen(false);
                  setMobileActiveControl("");
                  setMobileControlsOpen(false);

                }}
                className="w-full rounded-lg px-3 py-2 text-left font-bold text-slate-800 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {locked ? "[PRO] " : ""}
                {occasion.icon} {getOccasionDisplayName(occasion, selectedLanguage)}
              </button>
            );
          })}
        </div>
      </div>
    )}
    </div>
  ))}
</nav>


            <div className="hidden">
<div className="mb-1 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3">
              <h2 className="text-sm font-black uppercase tracking-wide text-amber-900">3. Poster Details</h2>
              <p className="mt-1 text-xs text-slate-600">Title, leader name, position and slogan</p>
            </div>
            <div id="mobile-user-details" />
            {/* DETAILS */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.posterDetails}
              </h2>

              <div className="mb-4 rounded-xl border border-amber-100 bg-amber-50/50 p-4">
                <label className="mb-2 block text-sm font-bold">{t.uploadPhoto}</label>
                {photo && (
                  <div className="mb-3 flex items-center gap-3">
                    <img src={photo} alt="Main poster photo preview" className="h-16 w-16 rounded-xl border border-slate-200 bg-white object-cover" />
                    <span className="text-xs font-semibold text-emerald-700">{t.mainPhotoSelected}</span>
                  </div>
                )}
                <input type="file" accept="image/*" onChange={(e: ChangeEvent<HTMLInputElement>) => handlePhoto(e.target.files?.[0], "main")} className="block w-full rounded-lg border border-slate-200 bg-white p-2 text-sm" />
                {photo && <button type="button" onClick={removeMainPhoto} className="mt-2 rounded-lg border border-red-200 bg-white px-3 py-2 text-xs font-bold text-red-600">{t.removePhoto}</button>}
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {selectedTemplate !== "festival" && (
<div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.posterTitle}
                  </label>

                  <input
                    value={title}
                    onChange={(e) =>
                      setTitle(e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>


)}<div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.leaderName}
                  </label>

                  <input
                    value={name}
                    onChange={(e) =>
                      setName(e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.position}
                  </label>

                  <input
                    value={position}
                    onChange={(e) =>
                      setPosition(e.target.value)
                    }
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>

                {selectedTemplate === "festival" && (
                  <div>
                    <label className="mb-1 block text-sm font-bold">{t.matterMessage}</label>
                    <textarea value={festivalMatter} onChange={(e) => setFestivalMatter(e.target.value)} rows={3} className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm" />
                  </div>
                )}
                {selectedTemplate !== "festival" && (
<div>
                  <label className="mb-1 block text-sm font-bold">
                    {t.slogan}
                  </label>

                  <textarea
                    value={slogan}
                    onChange={(e) =>
                      setSlogan(e.target.value)
                    }
                    rows={3}
                    className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                  />
                </div>


)}

                <div className="border-t border-slate-200 pt-4 sm:col-span-2">
                  <h3 className="mb-3 text-sm font-black">{t.customText}</h3>
                  <label className="mb-1 block text-sm font-bold">{t.customText}</label>
                  <input value={customText} onChange={(e) => setCustomText(e.target.value)} placeholder={t.customText} className="mb-3 w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm" />
                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-bold"><span>{t.customTextSize}</span><span>{customTextSize}%</span></div>
                      <input type="range" min="1" max="10" step="0.5" value={customTextSize} onChange={(e) => setCustomTextSize(Number(e.target.value))} className="w-full" />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-bold"><span>{t.textX}</span><span>{customTextX}%</span></div>
                      <input type="range" min="5" max="95" step="1" value={customTextX} onChange={(e) => setCustomTextX(Number(e.target.value))} className="w-full" />
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-xs font-bold"><span>{t.textY}</span><span>{customTextY}%</span></div>
                      <input type="range" min="5" max="95" step="1" value={customTextY} onChange={(e) => setCustomTextY(Number(e.target.value))} className="w-full" />
                    </div>
                  </div>
                </div>
                {selectedTemplate !== "festival" && (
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
)}
              </div>
            </div>



            <div id="mobile-language-state" />
            {/* LANGUAGE / STATE */}
            <div className="space-y-3">

              <div className="grid grid-cols-1 gap-3">
                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
                  <label className="mb-2 block text-sm font-bold">
                    {t.language}
                  </label>

                  <select
                    value={selectedLanguage}
                    onChange={(e) =>
                      setSelectedLanguage(
                        e.target.value as LanguageId
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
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

                <div className="rounded-2xl border border-slate-200/90 bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.045)]">
                  <label className="mb-2 block text-sm font-bold">
                    {t.state}
                  </label>
                  <input
                    value={stateSearch}
                    onChange={(e) => setStateSearch(e.target.value)}
                    placeholder={t.searchState}
                    aria-label={t.searchState}
                    className="mb-2 w-full rounded-xl border border-slate-200 px-4 py-3 font-medium outline-none lg:hidden"
                  />
                  <select
                    value={selectedStateId}
                    onChange={(e) => handleStateChange(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
                  >
                    {filteredStates.map((state) => (
                      <option key={state.id} value={state.id}>
                        {stateTranslations[state.id]?.[selectedLanguage] || state.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.locationLabel}
              </h2>

              <div className="flex gap-2">
                <input
                  type="text"
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  placeholder={t.locationPlaceholder}
                  className="min-w-0 flex-1 rounded-xl border border-slate-200 px-4 py-3 font-semibold outline-none"
                />

                <button
                  type="button"
                  onClick={() => {
                    if (!navigator.geolocation) {
                      alert(t.locationNotSupported);
                      return;
                    }

                    navigator.geolocation.getCurrentPosition(
                      async (position) => {
                        try {
                          const { latitude, longitude } = position.coords;

                          const response = await fetch(
                            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&zoom=10&addressdetails=1`,
                            {
                              headers: {
                                Accept: "application/json",
                              },
                            }
                          );

                          if (!response.ok) {
                            throw new Error("Location lookup failed");
                          }

                          const data = await response.json();
                          const address = data.address || {};

                          const city =
                            address.city ||
                            address.town ||
                            address.village ||
                            address.municipality ||
                            address.county ||
                            "";

                          const state =
                            address.state || "";

                          setLocation(
                            city
                              ? state && state !== city
                                ? `${city}, ${state}`
                                : city
                              : `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`
                          );
                        } catch (error) {
                          console.error(
                            "Reverse geocoding failed:",
                            error
                          );

                          alert(
                            "City name could not be detected. Please enter it manually."
                          );
                        }
                      },
                      () => {
                        alert(
                          t.locationPermissionDenied
                        );
                      },
                      {
                        enableHighAccuracy: true,
                        timeout: 10000,
                        maximumAge: 60000,
                      }
                    );
                  }}
                  className="rounded-xl bg-slate-900 px-4 py-3 font-bold text-white"
                  title={t.useMyLocationTitle}
                >
                  {selectedLanguage === "pa" ? "\u0A2E\u0A47\u0A30\u0A40 \u0A32\u0A4B\u0A15\u0A47\u0A38\u0A3C\u0A28 \u0A35\u0A30\u0A24\u0A4B" : selectedLanguage === "hi" ? "\u092E\u0947\u0930\u0940 \u0932\u094B\u0915\u0947\u0936\u0928 \u0915\u093E \u0909\u092A\u092F\u094B\u0917 \u0915\u0930\u0947\u0902" : "Use my location"}
                </button>
              </div>
            </div>
            <div id="mobile-party" />
            {/* PARTY */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.selectParty}
              </h2>

              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input type="search" value={partySearch} onChange={(e) => setPartySearch(e.target.value)} placeholder={t.searchParty} aria-label={t.searchParty} className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500" />
                {filteredParties.map(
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
                          className="relative flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl"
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
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                Select Leader {t.selectLeader}
              </h2>

              {filteredLeaders.length > 0 ? (
                <>
                  <select
                    value={selectedLeaderId}
                    onChange={(e) =>
                      handleLeaderChange(
                        e.target.value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 font-semibold outline-none transition focus:border-amber-400 focus:ring-4 focus:ring-amber-500/10"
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
                          {leader.name} -
                          {leader.position}
                        </option>
                      )
                    )}
                  </select>

                  <div className="mt-2 space-y-1">
                    {filteredLeaders.map(
                      (leader) => (
                        <div
                          key={leader.id}
                          className="flex items-center justify-between rounded-xl bg-slate-50 px-3 py-2"
                        >
                          <div className="min-w-0">
                            <div className="truncate text-sm font-bold">
                              {leader.name}
                            </div>

                            <div className="text-xs text-slate-500">
                              {leader.position}
                            </div>
                          </div>

                          <button
                            type="button"
                            onClick={() =>
                              deleteLeader(
                                leader.id
                              )
                            }
                            className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                          >
                            {t.delete}
                          </button>
                        </div>
                      )
                    )}
                  </div>
                </>
              ) : (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-4 text-center text-sm font-semibold text-slate-500">
                  {t.noLeaders}
                </div>
              )}
            </div>

            <div className="mb-1 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3">
              <h2 className="text-sm font-black uppercase tracking-wide text-amber-900">2. Design &amp; Template</h2>
              <p className="mt-1 text-xs text-slate-600">Choose your poster layout and design</p>
            </div>
            <div id="mobile-template" />
            {/* DESIGN */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.chooseDesign}
              </h2>

              <div className="grid grid-cols-2 gap-3">
              <input type="search" value={templateSearch} onChange={(e) => setTemplateSearch(e.target.value)} placeholder={t.searchTemplate} aria-label={t.searchTemplate} className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500" />
                {filteredTemplates.map(
                  (template) => {
                    const active =
                      selectedTemplate ===
                      template.id;

                    const dbTemplateItem = dbTemplates.find((item) =>
                      item.template_data?.templateId === template.id
                    );
                    const templateLocked = dbTemplateItem?.is_premium === true && !isPro;

                    return (
                      <button
                        key={template.id}
                        type="button"
                        onClick={() => {
                          if (templateLocked) return;
                          setSelectedTemplate(template.id);
                        }}
                        className="rounded-xl border-2 p-2.5 text-left transition-shadow hover:shadow-sm"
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
                          {template.name}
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

            <div className={selectedTemplate === "festival" ? "rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg" : "hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg"}>
              <h2 className="mb-4 text-lg font-black">Occasion</h2>
              <div className="mt-4 rounded-2xl bg-amber-50 p-4">
                  <label className="mb-2 block text-sm font-black text-slate-800">
                    {t.festival}
                  </label>

                  <input
                    value={occasionSearch}
                    onChange={(e) => { const value = e.target.value; setOccasionSearch(value); const match = festivalOccasions.find((occasion) => matchesOccasionSearch(occasion, value)); if (match) { setFestivalOccasion(match.id); setSelectedBackgroundId(""); setBackgroundMode("solid"); } }}
                    placeholder={t.searchOccasion}
                    className="mb-3 w-full rounded-xl border border-amber-200 bg-white px-4 py-3 font-semibold text-slate-800 outline-none"
                  />

        <div className="relative">
                    <button
                      type="button"
                      onClick={() => setOccasionOpen((prev) => !prev)}
                      className="flex w-full items-center justify-between rounded-xl border border-amber-200 bg-white px-4 py-3 text-left font-bold text-slate-800 outline-none"
                    >
                      <span>
                        {(() => {
                          const selected = festivalOccasions.find(
                            (item) => item.id === festivalOccasion
                          );
                          return selected
                            ? `${isOccasionPremium(selected, dbOccasions) && !isPro ? "[PRO] " : ""}${selected.icon} ${getOccasionDisplayName(selected, selectedLanguage)}`
                            : "Select occasion";
                        })()}
                      </span>
                      <span className="ml-3">v</span>
                    </button>

                    {occasionOpen && (
                      <div className="absolute left-0 top-full z-50 mt-1 max-h-72 w-full overflow-y-auto rounded-xl border border-amber-200 bg-white p-1 shadow-xl">
                        {filteredOccasions.map((occasion) => {
                          const locked = isOccasionPremium(occasion, dbOccasions) && !isPro;

                          return (
                            <button
                              key={occasion.id}
                              type="button"
                              disabled={locked}
                              onClick={() => {
                                setFestivalOccasion(occasion.id);
                                setSelectedTemplate("festival");
                                setSelectedBackgroundId("");
                                setBackgroundMode("solid");
                                setOccasionSearch("");
                                setOccasionOpen(false);

                              }}
                              className="w-full rounded-lg px-3 py-2 text-left font-bold text-slate-800 hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {locked ? "[PRO] " : ""}
                              {occasion.icon} {getOccasionDisplayName(occasion, selectedLanguage)}
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
              </div>
              <div id="mobile-leader-photos" className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <div className="mb-2 text-sm font-black">
                  6 Leaders
                </div>

                <input
                  id="multi-leader-photo-picker"
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    handleMultiLeaderPhotos(e.target.files)
                  }
                  className="hidden"
                />

                <label
                  htmlFor="multi-leader-photo-picker"
                  className="block cursor-pointer rounded-xl px-4 py-3 text-center font-black text-white shadow-lg"
                  style={{ background: accent }}
                >
                  6 Leaders
                </label>

                {multiLeaderPhotos.length > 0 && (
                  <div className="mt-3 grid grid-cols-3 gap-2">
                    {multiLeaderPhotos.map((leaderPhoto, index) => (
                      <div
                        key={`${leaderPhoto}-${index}`}
                        className="aspect-square overflow-hidden rounded-lg border border-slate-200 bg-white"
                      >
                        <img
                          src={leaderPhoto}
                          alt={`Leader ${index + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            <div id="mobile-shared-remove-background" className="rounded-2xl border border-amber-200 bg-white p-4 shadow-sm">
              <button
                type="button"
                onClick={handleRemoveBackgroundForPhotos}
                disabled={isRemovingPhotoBackground || (!photo && multiLeaderPhotos.length === 0)}
                className="w-full rounded-xl px-4 py-3 text-center font-black text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                style={{ background: accent }}
              >
                {isRemovingPhotoBackground ? (selectedLanguage === "pa" ? "\u0A15\u0A3E\u0A30\u0A35\u0A3E\u0A08 \u0A1C\u0A3E\u0A30\u0A40 \u0A39\u0A48..." : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u091C\u093E\u0930\u0940 \u0939\u0948..." : "Processing...") : (selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A0A\u0A02\u0A21 \u0A39\u0A1F\u0A3E\u0A13" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921 \u0939\u091F\u093E\u090F\u0901" : "Remove Background")}
              </button>
              <p className="mt-2 text-xs leading-5 text-slate-600">
                {selectedLanguage === "pa" ? "\u0A38\u0A3C\u0A30\u0A24\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A28\u0A3F\u0A2F\u0A2E: \u0A2B\u0A4B\u0A1F\u0A4B \u0A26\u0A47 \u0A06\u0A15\u0A3E\u0A30, \u0A07\u0A70\u0A1F\u0A30\u0A28\u0A48\u0A71\u0A1F \u0A15\u0A28\u0A48\u0A15\u0A38\u0A3C\u0A28 \u0A05\u0A24\u0A47 \u0A21\u0A3F\u0A35\u0A3E\u0A08\u0A38 \u0A26\u0A40 \u0A15\u0A3E\u0A30\u0A17\u0A41\u0A1C\u0A3C\u0A3E\u0A30\u0A40 \u0A05\u0A28\u0A41\u0A38\u0A3E\u0A30 \u0A38\u0A2E\u0A3E\u0A02 \u0A32\u0A71\u0A17 \u0A38\u0A15\u0A26\u0A3E \u0A39\u0A48\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A2A\u0A4D\u0A30\u0A15\u0A3F\u0A30\u0A3F\u0A06 \u0A2A\u0A42\u0A30\u0A40 \u0A39\u0A4B\u0A23 \u0A24\u0A71\u0A15 \u0A09\u0A21\u0A40\u0A15 \u0A15\u0A30\u0A4B\u0964" : selectedLanguage === "hi" ? "\u0936\u0930\u094D\u0924\u0947\u0902 \u0914\u0930 \u0928\u093F\u092F\u092E: \u092B\u094B\u091F\u094B \u0915\u0947 \u0906\u0915\u093E\u0930, \u0907\u0902\u091F\u0930\u0928\u0947\u091F \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0914\u0930 \u0921\u093F\u0935\u093E\u0907\u0938 \u0915\u0940 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0937\u092E\u0924\u093E \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0938\u092E\u092F \u0932\u0917 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0915\u0943\u092A\u092F\u093E \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u092A\u0942\u0930\u0940 \u0939\u094B\u0928\u0947 \u0924\u0915 \u0907\u0902\u0924\u091C\u093E\u0930 \u0915\u0930\u0947\u0902\u0964" : "Terms &amp; Conditions: Background removal may take some time depending on photo size, internet connection, and device performance. Please wait until processing is complete."}
              </p>
            </div>

            <div className="mb-1 rounded-xl border border-amber-100 bg-amber-50/70 px-4 py-3">
              <h2 className="text-sm font-black uppercase tracking-wide text-amber-900">4. Photos &amp; Message</h2>
              <p className="mt-1 text-xs text-slate-600">{selectedLanguage === "pa" ? "\u0A32\u0A40\u0A21\u0A30\u0A3E\u0A02 \u0A26\u0A40\u0A06\u0A02 \u0A2B\u0A4B\u0A1F\u0A4B\u0A06\u0A02 \u0A05\u0A71\u0A2A\u0A32\u0A4B\u0A21 \u0A15\u0A30\u0A4B \u0A05\u0A24\u0A47 \u0A2A\u0A4B\u0A38\u0A1F\u0A30 \u0A26\u0A40\u0A06\u0A02 \u0A24\u0A38\u0A35\u0A40\u0A30\u0A3E\u0A02 \u0A2E\u0A48\u0A28\u0A47\u0A1C \u0A15\u0A30\u0A4B" : selectedLanguage === "hi" ? "\u0928\u0947\u0924\u093e\u0913\u0902 \u0915\u0940 \u092b\u094b\u091f\u094b \u0905\u092a\u0932\u094b\u0921 \u0915\u0930\u0947\u0902 \u0914\u0930 \u092a\u094b\u0938\u094d\u091f\u0930 \u0915\u0947 \u0935\u093f\u091c\u0941\u0905\u0932 \u092e\u0948\u0928\u0947\u091c \u0915\u0930\u0947\u0902" : "Upload leader photos and manage poster visuals"}</p>
            </div>
            <div id="mobile-additional-photos" />
            {/* PHOTOS */}
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-2 text-lg font-black">
                Additional Photos
              </h2>
              <p className="mb-4 text-xs leading-5 text-slate-500">{selectedLanguage === "pa" ? "\u0924\u0941\u0939\u093E\u0921\u0940 \u092E\u0941\u0916 \u092A\u094B\u0938\u094D\u091F\u0930 \u092B\u094B\u091F\u094B \u0909\u092A\u0930 User Details \u0935\u093F\u091A \u092E\u0948\u0928\u0947\u091C \u0939\u0941\u0902\u0926\u0940 \u0939\u0948\u0964" : selectedLanguage === "hi" ? "\u0906\u092A\u0915\u0940 \u092E\u0941\u0916\u094D\u092F \u092A\u094B\u0938\u094D\u091F\u0930 \u092B\u094B\u091F\u094B \u090A\u092A\u0930 User Details \u092E\u0947\u0902 \u092E\u0948\u0928\u0947\u091C \u0939\u094B\u0924\u0940 \u0939\u0948\u0964" : "Your main poster photo is managed in User Details above."}</p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    Main Photo
                  </label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={(e: ChangeEvent<HTMLInputElement>) =>
                      handlePhoto(e.target.files?.[0], "main")
                    }
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />
                  {photo && (
                    <div className="mt-2 flex items-center gap-3">
                      <img
                        src={photo}
                        alt="Main photo preview"
                        className="h-16 w-16 rounded-xl border border-slate-200 object-cover"
                      />
                      <button
                        type="button"
                        onClick={removeMainPhoto}
                        className="rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                      >
                        {t.removePhoto}
                      </button>
                    </div>
                  )}
                </div>
                <div>
                  <label className="mb-2 block text-sm font-bold">
                    {t.extraPhoto}
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={(
                      e: ChangeEvent<HTMLInputElement>
                    ) =>
                      handlePhoto(
                        e.target.files?.[0],
                        "extra"
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 p-2.5 text-sm"
                  />

                  {extraPhoto && (
                    <button
                      type="button"
                      onClick={removeExtraPhoto}
                      className="mt-2 rounded-lg bg-red-50 px-3 py-2 text-xs font-bold text-red-600"
                    >
                      {t.removePhoto}
                    </button>
                  )}
                </div>
              </div>

              <div className="mt-4 border-t border-slate-200 pt-4">
                <button
                  type="button"
                  onClick={handleRemoveBackgroundForPhotos}
                  disabled={isRemovingPhotoBackground || (!photo && multiLeaderPhotos.length === 0)}
                  className="w-full rounded-xl px-4 py-3 text-center font-black text-white shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                  style={{ background: accent }}
                >
                  {isRemovingPhotoBackground ? (selectedLanguage === "pa" ? "\u0A15\u0A3E\u0A30\u0A35\u0A3E\u0A08 \u0A1C\u0A3E\u0A30\u0A40 \u0A39\u0A48..." : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u091C\u093E\u0930\u0940 \u0939\u0948..." : "Processing...") : (selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A0A\u0A02\u0A21 \u0A39\u0A1F\u0A3E\u0A13" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921 \u0939\u091F\u093E\u090F\u0901" : "Remove Background")}
                </button>
                <p className="mt-2 text-xs leading-5 text-slate-600">
                  {selectedLanguage === "pa" ? "\u0A38\u0A3C\u0A30\u0A24\u0A3E\u0A02 \u0A05\u0A24\u0A47 \u0A28\u0A3F\u0A2F\u0A2E: \u0A2B\u0A4B\u0A1F\u0A4B \u0A26\u0A47 \u0A06\u0A15\u0A3E\u0A30, \u0A07\u0A70\u0A1F\u0A30\u0A28\u0A48\u0A71\u0A1F \u0A15\u0A28\u0A48\u0A15\u0A38\u0A3C\u0A28 \u0A05\u0A24\u0A47 \u0A21\u0A3F\u0A35\u0A3E\u0A08\u0A38 \u0A26\u0A40 \u0A15\u0A3E\u0A30\u0A17\u0A41\u0A1C\u0A3C\u0A3E\u0A30\u0A40 \u0A05\u0A28\u0A41\u0A38\u0A3E\u0A30 \u0A38\u0A2E\u0A3E\u0A02 \u0A32\u0A71\u0A17 \u0A38\u0A15\u0A26\u0A3E \u0A39\u0A48\u0964 \u0A15\u0A3F\u0A30\u0A2A\u0A3E \u0A15\u0A30\u0A15\u0A47 \u0A2A\u0A4D\u0A30\u0A15\u0A3F\u0A30\u0A3F\u0A06 \u0A2A\u0A42\u0A30\u0A40 \u0A39\u0A4B\u0A23 \u0A24\u0A71\u0A15 \u0A09\u0A21\u0A40\u0A15 \u0A15\u0A30\u0A4B\u0964" : selectedLanguage === "hi" ? "\u0936\u0930\u094D\u0924\u0947\u0902 \u0914\u0930 \u0928\u093F\u092F\u092E: \u092B\u094B\u091F\u094B \u0915\u0947 \u0906\u0915\u093E\u0930, \u0907\u0902\u091F\u0930\u0928\u0947\u091F \u0915\u0928\u0947\u0915\u094D\u0936\u0928 \u0914\u0930 \u0921\u093F\u0935\u093E\u0907\u0938 \u0915\u0940 \u0915\u093E\u0930\u094D\u092F\u0915\u094D\u0937\u092E\u0924\u093E \u0915\u0947 \u0905\u0928\u0941\u0938\u093E\u0930 \u0938\u092E\u092F \u0932\u0917 \u0938\u0915\u0924\u093E \u0939\u0948\u0964 \u0915\u0943\u092A\u092F\u093E \u092A\u094D\u0930\u0915\u094D\u0930\u093F\u092F\u093E \u092A\u0942\u0930\u0940 \u0939\u094B\u0928\u0947 \u0924\u0915 \u0907\u0902\u0924\u091C\u093E\u0930 \u0915\u0930\u0947\u0902\u0964" : "Terms &amp; Conditions: Background removal may take some time depending on photo size, internet connection, and device performance. Please wait until processing is complete."}
                </p>
              </div>

            </div>

            <div id="mobile-background" />
            {/* BACKGROUND DESIGNER */}
            <div className="hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                {t.background}
              </h2>

              {selectedTemplate === "festival" && selectedFestivalBackground && (
                <div className="mb-4 rounded-xl border border-amber-200 bg-amber-50 p-3">
                  <div className="mb-2 text-sm font-black text-amber-900">
                    Occasion Background
                  </div>
                  <button type="button" onClick={() => { setSelectedBackgroundId(""); setBackgroundMode("solid"); }} className="w-full overflow-hidden rounded-xl border-2 bg-white p-1 text-left" style={{ borderColor: !selectedBackgroundId ? accent : "#e5e7eb" }}>
                    <div className="h-24 w-full rounded-lg" style={{ backgroundImage: `url("${selectedFestivalBackground}")`, backgroundSize: "cover", backgroundPosition: "center" }} />
                    <div className="px-2 pb-1 pt-2 text-xs font-black">
                      {festivalOccasions.find((occasion) => occasion.id === festivalOccasion)?.name || "Occasion"}
                    </div>
                  </button>
                </div>
              )}
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    ["solid", t.solid],
                    ["gradient", t.gradient],
                    ["pattern", t.pattern],
                  ] as const
                ).map(([mode, label]) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => {
                      setBackgroundMode(mode);
                      setSelectedBackgroundId("");
                    }}
                    className="rounded-xl border-2 px-3 py-2.5 text-sm font-black"
                    style={{
                      borderColor:
                        backgroundMode === mode
                          ? accent
                          : "#e5e7eb",
                      background:
                        backgroundMode === mode
                          ? `${accent}12`
                          : "white",
                    }}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-2 gap-4">
                <div>
                  <label className="mb-2 block text-xs font-bold">
                    {t.backgroundColor}
                  </label>

                  <input
                    type="color"
                    value={backgroundColor}
                    onChange={(e) =>
                      setBackgroundColor(
                        e.target.value
                      )
                    }
                    className="h-10 w-full cursor-pointer rounded-xl border"
                  />
                </div>

                {backgroundMode !==
                  "solid" && (
                  <div>
                    <label className="mb-2 block text-xs font-bold">
                      {t.secondColor}
                    </label>

                    <input
                      type="color"
                      value={backgroundColor2}
                      onChange={(e) =>
                        setBackgroundColor2(
                          e.target.value
                        )
                      }
                      className="h-10 w-full cursor-pointer rounded-xl border"
                    />
                  </div>
                )}
              </div>

              {selectedTemplate ===
                "festival" &&
                selectedFestivalBackground && (
                  <button
                    type="button"
                    onClick={() => {
                      /* Festival background is automatic */
                    }}
                    className="mt-4 w-full rounded-xl bg-amber-100 px-4 py-3 text-sm font-black text-amber-800"
                  >
                    {t.photoSettings}
                  </button>
                )}
            </div>

            {/* PREMIUM BACKGROUNDS */}
            <div className="hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <div className="mb-4 flex items-center justify-between">
                <h2 className="text-lg font-black">
                  {selectedLanguage === "pa" ? "\u0A2A\u0A4D\u0A30\u0A40\u0A2E\u0A40\u0A05\u0A2E \u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21" : selectedLanguage === "hi" ? "\u092A\u094D\u0930\u0940\u092E\u093F\u092F\u092E \u092C\u0948\u0915\u0917\u094D\u0930\u093E\u0909\u0902\u0921" : "Premium Backgrounds"}
                </h2>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-black">
                  {isPro ? "Pro" : "Free + Pro"}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
              <input
                type="search"
                value={backgroundSearch}
                onChange={(e) => setBackgroundSearch(e.target.value)}
                placeholder={selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21 \u0A32\u0A71\u0A2D\u0A4B..." : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093e\u0909\u0902\u0921 \u0916\u094b\u091c\u0947\u0902..." : "Search background..."}
                aria-label={selectedLanguage === "pa" ? "\u0A2C\u0A48\u0A15\u0A17\u0A4D\u0A30\u0A3E\u0A09\u0A02\u0A21 \u0A32\u0A71\u0A2D\u0A4B" : selectedLanguage === "hi" ? "\u092C\u0948\u0915\u0917\u094D\u0930\u093e\u0909\u0902\u0921 \u0916\u094b\u091c\u0947\u0902" : "Search background"}
                className="mb-3 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-amber-500"
              />
                {filteredBackgrounds.map((background) => {
                  const locked = !canUseBackground(background);

                  return (
                    <button
                      key={background.id}
                      type="button"
                      disabled={locked}
                      onClick={() => {
                        setSelectedBackgroundId(background.id);
                        setBackgroundMode("solid");
                      }}
                      aria-label={`${background.name}${locked ? ", Pro background" : ", available background"}`} className="group relative overflow-hidden rounded-2xl border-2 bg-white p-1.5 text-left shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-amber-500/20 disabled:cursor-not-allowed"
                      style={{
                        borderColor:
                          selectedBackgroundId === background.id
                            ? accent
                            : "#e5e7eb",
                        opacity: locked ? 0.65 : 1,
                      }}
                    >
                      <div
                        className="h-20 w-full rounded-lg bg-slate-100"
                        style={{
                          backgroundImage: `url("${background.file}")`,
                          backgroundSize: "cover",
                          backgroundPosition: "center",
                        }}
                      />

                      <div className="px-1 pb-1 pt-2">
                        <div className="text-xs font-black">
                          {background.name}
                        </div>
                        <div className="mt-1 text-[10px] font-bold text-slate-500">
                          {locked ? "Pro" : background.category}
                        </div>
                      </div>

                      {locked && (
                        <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-1 text-[10px] font-black text-white">
                          Pro
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.zoom}</span>
                    <span>
                      {photoZoom.toFixed(2)}x
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0.7"
                    max="2.5"
                    step="0.05"
                    value={photoZoom}
                    onChange={(e) =>
                      setPhotoZoom(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.photoX}</span>
                    <span>{photoX}</span>
                  </div>

                  <input
                    type="range"
                    min="-30"
                    max="30"
                    step="1"
                    value={photoX}
                    onChange={(e) =>
                      setPhotoX(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.photoY}</span>
                    <span>{photoY}</span>
                  </div>

                  <input
                    type="range"
                    min="-30"
                    max="30"
                    step="1"
                    value={photoY}
                    onChange={(e) =>
                      setPhotoY(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>

                <button
                  type="button"
                  onClick={resetPhotoSettings}
                  className="w-full rounded-xl bg-slate-100 px-4 py-3 text-sm font-black"
                >
                  Reset Photo Position
                </button>
              </div>
            </div>

            <div id="mobile-additional-text" />
            {/* CUSTOM TEXT */}
            <div className="hidden rounded-2xl border border-slate-200/90 bg-white p-5 shadow-md ring-1 ring-slate-200/70 transition-all duration-200 hover:border-amber-200 hover:shadow-lg">
              <h2 className="mb-4 text-lg font-black">
                Custom Text {t.customText}
              </h2>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <input
                  value={customText}
                  onChange={(e) =>
                    setCustomText(
                      e.target.value
                    )
                  }
                  placeholder={t.customText}
                  className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-medium text-slate-800 shadow-sm outline-none transition focus:border-amber-500 focus:ring-4 focus:ring-amber-500/10"
                />

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.customTextSize}</span>
                    <span>
                      {customTextSize}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="1"
                    max="10"
                    step="0.5"
                    value={customTextSize}
                    onChange={(e) =>
                      setCustomTextSize(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.textX}</span>
                    <span>
                      {customTextX}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="5"
                    max="95"
                    step="1"
                    value={customTextX}
                    onChange={(e) =>
                      setCustomTextX(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>{t.textY}</span>
                    <span>
                      {customTextY}%
                    </span>
                  </div>

                  <input
                    type="range"
                    min="5"
                    max="95"
                    step="1"
                    value={customTextY}
                    onChange={(e) =>
                      setCustomTextY(
                        Number(e.target.value)
                      )
                    }
                    className="w-full"
                  />
                </div>
              </div>
            </div>
</div>
          <button
              type="button"
              onClick={() => setMobilePosterStep("preview")}
              className="w-full rounded-xl bg-amber-600 px-5 py-4 text-base font-black text-white shadow-lg lg:hidden"
            >
              Create Poster
            </button>
          </section>

          {/* RIGHT PREVIEW */}
          <section className={`relative order-1 min-w-0 lg:order-2 ${mobilePosterStep === "preview" ? "block" : "hidden"} lg:block`}>
<div className="mb-3 flex items-center gap-2 lg:hidden">
  <button type="button" onClick={() => setMobilePosterStep("details")} className="flex h-11 flex-1 items-center justify-center rounded-xl bg-amber-600 px-4 text-sm font-black text-white shadow-md">
    Edit Details
  </button>
  <a href="/dashboard" className="flex h-11 items-center rounded-xl bg-red-700 px-4 text-sm font-bold text-white shadow-md">
    Dashboard
  </a>
</div>

            <div className="lg:sticky lg:top-4 rounded-2xl border border-slate-200 bg-white p-2 shadow-[0_14px_40px_rgba(15,23,42,0.09)] sm:p-3 md:rounded-3xl md:p-5">
              <div className="hidden mb-4 flex-col gap-3 md:flex md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-black">
                    {t.posterPreview}
                  </h2>

                  <p className="text-sm text-slate-500">
                    {selectedTemplateData.name}
                    {" - "}
                    {localizedStateName}
                  </p>
                </div>

                <div className="relative">
                  <button
                    type="button"
                    onClick={sharePoster}
                    disabled={
                      sharing ||
                      downloading
                    }
                    className="rounded-xl bg-slate-900 px-4 py-2.5 font-black text-white shadow-lg disabled:opacity-50"
                  >
                    {sharing
                      ? "Sharing..."
                      : `${t.share}`}
                  </button>

                  {shareMenuOpen && (
                    <div className="absolute right-0 z-[100] mt-2 w-64 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xl">
                      <button
                        type="button"
                        onClick={
                          shareWhatsApp
                        }
                        className="w-full rounded-xl px-4 py-3 text-left font-bold hover:bg-green-50"
                      >
                        {t.whatsapp}
                      </button>

                      <button
                        type="button"
                        onClick={
                          shareFacebook
                        }
                        className="w-full rounded-xl px-4 py-3 text-left font-bold hover:bg-blue-50"
                      >
                        {t.facebook}
                      </button>

                      <button
                        type="button"
                        onClick={
                          shareInstagram
                        }
                        className="w-full rounded-xl px-4 py-3 text-left font-bold hover:bg-pink-50"
                      >
                        {t.instagram}
                      </button>

                      <button
                        type="button"
                        onClick={
                          copyPosterLink
                        }
                        className="w-full rounded-xl px-4 py-3 text-left font-bold hover:bg-slate-100"
                      >{t.copyLink}</button>
                    </div>
                  )}
                </div>
              </div>


              <div className="mx-auto w-full max-w-none overflow-hidden rounded-xl bg-slate-100 shadow-sm ring-1 ring-slate-200 sm:max-w-[720px] sm:rounded-2xl sm:shadow-xl">
                <div ref={posterRef}>
                  <Poster
  party={selectedParty}
  state={localizedStateName}
  language={selectedLanguage}
  location={location}
  title={title}
  name={name}
  position={position}
  slogan={slogan}
greeting={selectedTemplate === "festival" && aiStudioMode === "festival" ? festivalGreeting : ""}
                    photo={photo}
                    extraPhoto={extraPhoto}
                    festivalPersonalityImage={selectedFestivalPersonalityImage}
                    leaders={filteredLeaders}
                    multiLeaderPhotos={multiLeaderPhotos}
                    occasion={festivalOccasion}
                    templateId={selectedTemplate === "festival" && aiStudioMode === "political" ? "ai-political" : selectedTemplate}
                    background={posterBackground}
                    accent={accent}
                    customText={selectedTemplate === "festival" && aiStudioMode === "festival" ? "" : customText}
                    festivalMatter={festivalMatter}
                    designPlan={selectedTemplate === "festival" && aiStudioMode === "festival" ? festivalDesignPlan : null}
                    customTextX={customTextX}
                    customTextY={customTextY}
                    customTextSize={
                      customTextSize
                    }
                    photoZoom={photoZoom}
                    photoX={photoX}
                    photoY={photoY}
                    t={t}
                  />
                </div>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <button
                  type="button"
                  onClick={downloadPoster}
                  disabled={
                    downloading ||
                    sharing
                  }
                  className="rounded-2xl px-5 py-3.5 text-base font-black text-white shadow-xl disabled:opacity-50"
                  style={{
                    background: accent,
                  }}
                >
                  {downloading
                    ? "Generating PNG..."
                    : `${t.download}`}
                </button>                <button
                  type="button"
                  onClick={savePoster}
                  disabled={
                    savingPoster ||
                    downloading ||
                    sharing
                  }
                  className="rounded-2xl bg-emerald-600 px-5 py-3.5 text-base font-black text-white shadow-xl disabled:opacity-50"
                >
                  {savingPoster
                    ? "Saving..."
                    : "Save Poster"}
                </button>

                <button
                  type="button"
                  onClick={shareNative}
                  disabled={
                    downloading ||
                    sharing
                  }
                  className="rounded-2xl bg-slate-900 px-5 py-3.5 text-base font-black text-white shadow-xl disabled:opacity-50"
                >
                  {sharing
                    ? "Preparing..."
                    : `${t.share}`}
                </button>
              </div>

              <div className="mt-3 rounded-2xl bg-slate-50 p-3 text-center">
                <div className="text-xs font-black uppercase tracking-wider text-slate-400">
                  Poster Size
                </div>

                <div className="mt-1 text-lg font-black text-slate-800">
                  1080 x 1350
                </div>

                <div className="mt-1 text-xs text-slate-500">
                  High-quality social media poster
                </div>
              </div>
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
