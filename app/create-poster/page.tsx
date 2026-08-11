"use client";

import { useEffect, useRef, useState } from "react";
import { toPng } from "html-to-image";
import type { ChangeEvent, ReactNode } from "react";

type LanguageId = "en" | "pa" | "hi";

type TextKey =
  | "title"
  | "name"
  | "position"
  | "slogan"
  | "eventTitle"
  | "date"
  | "location";

type BackgroundMode = "solid" | "gradient" | "pattern";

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

type TextStyle = {
  size: number;
  bold: boolean;
  align: "left" | "center" | "right";
  color: string;
  x: number;
  y: number;
};

type BackgroundSettings = {
  mode: BackgroundMode;
  color1: string;
  color2: string;
  opacity: number;
};

type PhotoSettings = {
  zoom: number;
  x: number;
  y: number;
};

const parties: Party[] = [
  {
    id: "ljp",
    name: "Lok Janshakti Party (Ram Vilas)",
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

const states = [
  ["punjab", "Punjab"],
  ["haryana", "Haryana"],
  ["himachal", "Himachal Pradesh"],
  ["delhi", "Delhi"],
  ["rajasthan", "Rajasthan"],
  ["uttar-pradesh", "Uttar Pradesh"],
  ["uttarakhand", "Uttarakhand"],
  ["jammu-kashmir", "Jammu & Kashmir"],
  ["ladakh", "Ladakh"],
  ["chandigarh", "Chandigarh"],
  ["maharashtra", "Maharashtra"],
  ["gujarat", "Gujarat"],
  ["madhya-pradesh", "Madhya Pradesh"],
  ["bihar", "Bihar"],
  ["jharkhand", "Jharkhand"],
  ["west-bengal", "West Bengal"],
  ["odisha", "Odisha"],
  ["chhattisgarh", "Chhattisgarh"],
  ["goa", "Goa"],
  ["karnataka", "Karnataka"],
  ["kerala", "Kerala"],
  ["tamil-nadu", "Tamil Nadu"],
  ["telangana", "Telangana"],
  ["andhra-pradesh", "Andhra Pradesh"],
  ["assam", "Assam"],
  ["arunachal-pradesh", "Arunachal Pradesh"],
  ["manipur", "Manipur"],
  ["meghalaya", "Meghalaya"],
  ["mizoram", "Mizoram"],
  ["nagaland", "Nagaland"],
  ["sikkim", "Sikkim"],
  ["tripura", "Tripura"],
  ["puducherry", "Puducherry"],
  ["andaman", "Andaman & Nicobar Islands"],
  [
    "dadra-nagar-haveli",
    "Dadra & Nagar Haveli and Daman & Diu",
  ],
  ["lakshadweep", "Lakshadweep"],
].map(([id, name]) => ({
  id,
  name,
}));

const statePartyMap: Record<string, string[]> = {};

states.forEach((state) => {
  statePartyMap[state.id] =
    state.id === "punjab"
      ? ["ljp", "sad", "bjp", "congress", "aap"]
      : ["ljp", "bjp", "congress", "aap"];
});

const templates = [
  {
    id: "red-campaign",
    name: "LJP Red Campaign",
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
  {
    id: "youth",
    name: "LJP Youth Punjab",
    description: "Professional youth campaign design",
  },
];

const translations = {
  en: {
    appTitle: "India Political Poster Studio",
    createPoster: "Create Professional Poster",
    languageState: "Language & State",
    selected: "Selected",
    selectParty: "1. Select Party",
    chooseDesign: "2. Choose Design",
    posterDetails: "3. Poster Details",
    posterTitle: "Poster Title",
    leaderName: "Leader Name",
    position: "Position",
    slogan: "Slogan",
    eventTitle: "Event Title",
    date: "Date",
    location: "Location",
    uploadPhoto: "Upload Leader Photo",
    saveLeader: "+ Save Leader",
    selectLeader: "Select Leader",
    savedLeaders: "Saved Leaders",
    noLeaders: "No leader saved for this State + Party yet.",
    delete: "Delete",
    posterPreview: "Poster Preview",
    download: "Download PNG",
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
    textEditor: "Professional Text Editor",
    fontSize: "Font Size",
    bold: "Bold",
    alignment: "Alignment",
    color: "Text Color",
    positionX: "Horizontal",
    positionY: "Vertical",
    reset: "Reset Text",
    resetAll: "Reset All Text",
    backgroundDesigner: "Background Designer",
    backgroundStyle: "Background Style",
    solid: "Solid",
    gradient: "Gradient",
    pattern: "Pattern",
    backgroundColor: "Background Color",
    secondColor: "Second Color",
    opacity: "Background Opacity",
    resetBackground: "Reset Background",
    photoEditor: "Photo Position",
    photoZoom: "Photo Zoom",
    photoHorizontal: "Photo Horizontal",
    photoVertical: "Photo Vertical",
    resetPhoto: "Reset Photo",
    downloading: "Preparing PNG...",
    resetAllDesign: "Reset Design",
    downloadSuccess: "Poster downloaded successfully!",
    whatsappShare: "WhatsApp Share",
    instagramShare: "Instagram",
    facebookShare: "Facebook",
    copyLink: "Copy Poster Link",
    linkCopied: "Poster link copied!",
    shareError: "Sharing is not supported on this device.",
  },

  pa: {
    appTitle: "ਇੰਡੀਆ ਪੋਲੀਟੀਕਲ ਪੋਸਟਰ ਸਟੂਡੀਓ",
    createPoster: "ਪ੍ਰੋਫੈਸ਼ਨਲ ਪੋਸਟਰ ਬਣਾਓ",
    languageState: "ਭਾਸ਼ਾ ਅਤੇ ਰਾਜ",
    selected: "ਚੁਣਿਆ ਗਿਆ",
    selectParty: "1. ਪਾਰਟੀ ਚੁਣੋ",
    chooseDesign: "2. ਡਿਜ਼ਾਈਨ ਚੁਣੋ",
    posterDetails: "3. ਪੋਸਟਰ ਵੇਰਵੇ",
    posterTitle: "ਪੋਸਟਰ ਦਾ ਸਿਰਲੇਖ",
    leaderName: "ਆਗੂ ਦਾ ਨਾਮ",
    position: "ਅਹੁਦਾ",
    slogan: "ਨਾਅਰਾ",
    eventTitle: "ਇਵੈਂਟ ਦਾ ਸਿਰਲੇਖ",
    date: "ਮਿਤੀ",
    location: "ਸਥਾਨ",
    uploadPhoto: "ਆਗੂ ਦੀ ਫੋਟੋ ਅੱਪਲੋਡ ਕਰੋ",
    saveLeader: "+ ਆਗੂ ਸੇਵ ਕਰੋ",
    selectLeader: "ਆਗੂ ਚੁਣੋ",
    savedLeaders: "ਸੇਵ ਕੀਤੇ ਆਗੂ",
    noLeaders:
      "ਇਸ ਰਾਜ ਅਤੇ ਪਾਰਟੀ ਲਈ ਹਾਲੇ ਕੋਈ ਆਗੂ ਸੇਵ ਨਹੀਂ ਹੈ।",
    delete: "ਮਿਟਾਓ",
    posterPreview: "ਪੋਸਟਰ ਪ੍ਰੀਵਿਊ",
    download: "PNG ਡਾਊਨਲੋਡ ਕਰੋ",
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
    downloadError:
      "ਪੋਸਟਰ ਡਾਊਨਲੋਡ ਨਹੀਂ ਹੋ ਸਕਿਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    textEditor: "ਪ੍ਰੋਫੈਸ਼ਨਲ ਟੈਕਸਟ ਐਡੀਟਰ",
    fontSize: "ਫੌਂਟ ਸਾਈਜ਼",
    bold: "ਬੋਲਡ",
    alignment: "ਅਲਾਈਨਮੈਂਟ",
    color: "ਟੈਕਸਟ ਰੰਗ",
    positionX: "ਲੇਟਵਾਂ",
    positionY: "ਖੜ੍ਹਵਾਂ",
    reset: "ਟੈਕਸਟ ਰੀਸੈੱਟ",
    resetAll: "ਸਾਰੇ ਟੈਕਸਟ ਰੀਸੈੱਟ",
    backgroundDesigner: "ਬੈਕਗ੍ਰਾਊਂਡ ਡਿਜ਼ਾਈਨਰ",
    backgroundStyle: "ਬੈਕਗ੍ਰਾਊਂਡ ਸਟਾਈਲ",
    solid: "ਸਾਲਿਡ",
    gradient: "ਗ੍ਰੇਡੀਐਂਟ",
    pattern: "ਪੈਟਰਨ",
    backgroundColor: "ਬੈਕਗ੍ਰਾਊਂਡ ਰੰਗ",
    secondColor: "ਦੂਜਾ ਰੰਗ",
    opacity: "ਬੈਕਗ੍ਰਾਊਂਡ ਓਪੈਸਿਟੀ",
    resetBackground: "ਬੈਕਗ੍ਰਾਊਂਡ ਰੀਸੈੱਟ",
    photoEditor: "ਫੋਟੋ ਪੋਜ਼ੀਸ਼ਨ",
    photoZoom: "ਫੋਟੋ ਜ਼ੂਮ",
    photoHorizontal: "ਫੋਟੋ ਲੇਟਵੀਂ",
    photoVertical: "ਫੋਟੋ ਖੜ੍ਹਵੀਂ",
    resetPhoto: "ਫੋਟੋ ਰੀਸੈੱਟ",
    downloading: "PNG ਤਿਆਰ ਹੋ ਰਿਹਾ ਹੈ...",
    resetAllDesign: "ਡਿਜ਼ਾਈਨ ਰੀਸੈੱਟ",
    downloadSuccess:
      "ਪੋਸਟਰ ਸਫਲਤਾਪੂਰਵਕ ਡਾਊਨਲੋਡ ਹੋ ਗਿਆ!",
    whatsappShare: "ਵਟਸਐਪ ਸ਼ੇਅਰ",
    instagramShare: "ਇੰਸਟਾਗ੍ਰਾਮ",
    facebookShare: "ਫੇਸਬੁੱਕ",
    copyLink: "ਪੋਸਟਰ ਲਿੰਕ ਕਾਪੀ ਕਰੋ",
    linkCopied: "ਪੋਸਟਰ ਲਿੰਕ ਕਾਪੀ ਹੋ ਗਿਆ!",
    shareError:
      "ਇਸ ਡਿਵਾਈਸ 'ਤੇ ਸ਼ੇਅਰਿੰਗ ਉਪਲਬਧ ਨਹੀਂ ਹੈ।",
  },

  hi: {
    appTitle: "इंडिया पॉलिटिकल पोस्टर स्टूडियो",
    createPoster: "प्रोफेशनल पोस्टर बनाएं",
    languageState: "भाषा और राज्य",
    selected: "चयनित",
    selectParty: "1. पार्टी चुनें",
    chooseDesign: "2. डिज़ाइन चुनें",
    posterDetails: "3. पोस्टर विवरण",
    posterTitle: "पोस्टर शीर्षक",
    leaderName: "नेता का नाम",
    position: "पद",
    slogan: "नारा",
    eventTitle: "इवेंट शीर्षक",
    date: "दिनांक",
    location: "स्थान",
    uploadPhoto: "नेता की फोटो अपलोड करें",
    saveLeader: "+ नेता सेव करें",
    selectLeader: "नेता चुनें",
    savedLeaders: "सेव किए गए नेता",
    noLeaders:
      "इस राज्य और पार्टी के लिए अभी कोई नेता सेव नहीं है।",
    delete: "हटाएं",
    posterPreview: "पोस्टर प्रीव्यू",
    download: "PNG डाउनलोड करें",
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
    downloadError:
      "पोस्टर डाउनलोड नहीं हो सका। कृपया दोबारा कोशिश करें।",
    textEditor: "प्रोफेशनल टेक्स्ट एडिटर",
    fontSize: "फॉन्ट साइज",
    bold: "बोल्ड",
    alignment: "अलाइनमेंट",
    color: "टेक्स्ट रंग",
    positionX: "क्षैतिज",
    positionY: "ऊर्ध्वाधर",
    reset: "टेक्स्ट रीसेट",
    resetAll: "सभी टेक्स्ट रीसेट",
    backgroundDesigner: "बैकग्राउंड डिज़ाइनर",
    backgroundStyle: "बैकग्राउंड स्टाइल",
    solid: "सॉलिड",
    gradient: "ग्रेडिएंट",
    pattern: "पैटर्न",
    backgroundColor: "बैकग्राउंड रंग",
    secondColor: "दूसरा रंग",
    opacity: "बैकग्राउंड ओपेसिटी",
    resetBackground: "बैकग्राउंड रीसेट",
    photoEditor: "फोटो पोजीशन",
    photoZoom: "फोटो ज़ूम",
    photoHorizontal: "फोटो क्षैतिज",
    photoVertical: "फोटो ऊर्ध्वाधर",
    resetPhoto: "फोटो रीसेट",
    downloading: "PNG तैयार हो रहा है...",
    resetAllDesign: "डिज़ाइन रीसेट",
    downloadSuccess:
      "पोस्टर सफलतापूर्वक डाउनलोड हो गया!",
    whatsappShare: "व्हाट्सऐप शेयर",
    instagramShare: "इंस्टाग्राम",
    facebookShare: "फेसबुक",
    copyLink: "पोस्टर लिंक कॉपी करें",
    linkCopied: "पोस्टर लिंक कॉपी हो गया!",
    shareError:
      "इस डिवाइस पर शेयरिंग उपलब्ध नहीं है।",
  },
};

type T = (typeof translations)["en"];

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
    pa: "ਮਿਜੋਰਮ",
    hi: "मिजोरम",
  },
  nagaland: {
    en: "Nagaland",
    pa: "ਨਾਗਾਲੈਂਡ",
    hi: "नागालैंड",
  },
  sikkim: {
    en: "Sikkim",
    pa: "ਸਿੱਕਿਮ",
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
    hi: "लक्षद्वीਪ",
  },
};

const defaultStyles: Record<TextKey, TextStyle> = {
  title: {
    size: 100,
    bold: true,
    align: "center",
    color: "#ffffff",
    x: 0,
    y: 0,
  },
  name: {
    size: 100,
    bold: true,
    align: "center",
    color: "#111827",
    x: 0,
    y: -20,
  },
  position: {
    size: 100,
    bold: true,
    align: "center",
    color: "#475569",
    x: 0,
    y: 5,
  },
  slogan: {
    size: 100,
    bold: false,
    align: "center",
    color: "#475569",
    x: 0,
    y: 25,
  },
  eventTitle: {
    size: 100,
    bold: true,
    align: "center",
    color: "#ffffff",
    x: 0,
    y: 0,
  },
  date: {
    size: 100,
    bold: true,
    align: "center",
    color: "#111827",
    x: 0,
    y: 0,
  },
  location: {
    size: 100,
    bold: true,
    align: "center",
    color: "#475569",
    x: 0,
    y: 0,
  },
};

function baseTextSize(key: TextKey) {
  switch (key) {
    case "title":
      return 4.1;
    case "name":
      return 3.4;
    case "position":
      return 1.45;
    case "slogan":
      return 1.55;
    case "eventTitle":
      return 3;
    case "date":
      return 1.45;
    case "location":
      return 1.45;
    default:
      return 1.5;
  }
}

function PartyLogo({
  party,
  className = "",
}: {
  party: Party;
  className?: string;
}) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [party.logo]);

  return (
    <div
      className={`relative flex items-center justify-center overflow-hidden rounded-full bg-white ${className}`}
    >
      {!failed ? (
        <img
          src={party.logo}
          alt={party.fallback}
          className="h-full w-full object-contain p-1"
          crossOrigin="anonymous"
          onError={() => setFailed(true)}
        />
      ) : (
        <span
          className="font-black"
          style={{ color: party.color }}
        >
          {party.fallback}
        </span>
      )}
    </div>
  );
}

function LeaderPhoto({
  photo,
  name,
  className,
  photoSettings,
  t,
}: {
  photo: string;
  name: string;
  className: string;
  photoSettings: PhotoSettings;
  t: T;
}) {
  if (photo) {
    return (
      <img
        src={photo}
        alt={name || t.leader}
        crossOrigin="anonymous"
        className={className}
        style={{
          transform: `translate(${photoSettings.x}%, ${photoSettings.y}%) scale(${photoSettings.zoom})`,
          transformOrigin: "center center",
        }}
      />
    );
  }

  return (
    <div
      className={`${className} flex items-center justify-center bg-slate-200 text-center font-bold text-slate-500`}
    >
      {t.leaderPhoto}
    </div>
  );
}

function DraggableText({
  textKey,
  text,
  style,
  posterWidth,
  onSelect,
  onMove,
  children,
}: {
  textKey: TextKey;
  text: string;
  style: TextStyle;
  posterWidth: number;
  onSelect: (key: TextKey) => void;
  onMove: (key: TextKey, x: number, y: number) => void;
  children?: ReactNode;
}) {
  const dragging = useRef(false);

  const start = useRef({
    x: 0,
    y: 0,
    sx: 0,
    sy: 0,
  });

  const begin = (clientX: number, clientY: number) => {
    dragging.current = true;

    start.current = {
      x: clientX,
      y: clientY,
      sx: style.x,
      sy: style.y,
    };

    onSelect(textKey);
  };

  const move = (clientX: number, clientY: number) => {
    if (!dragging.current) return;

    const dx =
      ((clientX - start.current.x) / posterWidth) * 100;

    const dy =
      ((clientY - start.current.y) / posterWidth) * 100;

    const nextX = Math.max(
      -45,
      Math.min(45, start.current.sx + dx)
    );

    const nextY = Math.max(
      -45,
      Math.min(45, start.current.sy + dy)
    );

    onMove(textKey, nextX, nextY);
  };

  const end = () => {
    dragging.current = false;
  };

  return (
    <div
      data-text-element={textKey}
      className="absolute cursor-move select-none"
      style={{
        left: `${50 + style.x}%`,
        top: `${50 + style.y}%`,
        transform: "translate(-50%, -50%)",
        fontSize: `${(baseTextSize(textKey) * style.size) / 100}cqw`,
        fontWeight: style.bold ? 900 : 600,
        color: style.color,
        textAlign: style.align,
        width: "88%",
        lineHeight: 1.05,
        touchAction: "none",
        zIndex: 50,
      }}
      onMouseDown={(e) => {
        e.preventDefault();

        begin(e.clientX, e.clientY);

        const handleMove = (event: MouseEvent) => {
          move(event.clientX, event.clientY);
        };

        const handleUp = () => {
          end();

          window.removeEventListener(
            "mousemove",
            handleMove
          );

          window.removeEventListener(
            "mouseup",
            handleUp
          );
        };

        window.addEventListener(
          "mousemove",
          handleMove
        );

        window.addEventListener(
          "mouseup",
          handleUp
        );
      }}
      onTouchStart={(e) => {
        const point = e.touches[0];

        if (!point) return;

        begin(point.clientX, point.clientY);
      }}
      onTouchMove={(e) => {
        const point = e.touches[0];

        if (!point) return;

        move(point.clientX, point.clientY);
      }}
      onTouchEnd={end}
    >
      {children ?? text}
    </div>
  );
}

function BackgroundLayer({
  background,
}: {
  background: BackgroundSettings;
}) {
  let backgroundImage = `linear-gradient(135deg, ${background.color1}, ${background.color2})`;

  if (background.mode === "solid") {
    backgroundImage = `linear-gradient(${background.color1}, ${background.color1})`;
  }

  if (background.mode === "pattern") {
    backgroundImage = `repeating-linear-gradient(
      45deg,
      ${background.color1},
      ${background.color1} 20px,
      ${background.color2} 20px,
      ${background.color2} 40px
    )`;
  }

  return (
    <div
      className="absolute inset-0"
      style={{
        backgroundImage,
        opacity: background.opacity / 100,
        zIndex: 0,
      }}
    />
  );
}

type PosterProps = {
  party: Party;
  state: string;
  title: string;
  name: string;
  position: string;
  slogan: string;
  eventTitle: string;
  date: string;
  location: string;
  photo: string;
  photoSettings: PhotoSettings;
  t: T;
  textStyles: Record<TextKey, TextStyle>;
  onSelectText: (key: TextKey) => void;
  onMoveText: (key: TextKey, x: number, y: number) => void;
};

function RedCampaignPoster(p: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden"
      style={{
        background: "#111827",
        zIndex: 1,
      }}
    >
      <div
        className="absolute inset-x-0 top-0 h-[42%]"
        style={{
          background: `linear-gradient(135deg, ${p.party.color}, #064e3b 65%, #111827)`,
        }}
      />

      <div className="absolute inset-x-0 bottom-0 h-[55%] bg-white" />

      <div className="relative z-10 flex h-[17%] shrink-0 items-start justify-between px-[6%] py-[4%] text-white">
        <div className="flex items-center gap-[3%]">
          <PartyLogo
            party={p.party}
            className="h-[12cqw] w-[12cqw] shadow-xl"
          />

          <div>
            <div className="text-[1.8cqw] font-black">
              {p.party.fallback}
            </div>

            <div className="max-w-[38cqw] text-[0.95cqw] font-bold leading-tight">
              {p.party.name}
            </div>
          </div>
        </div>

        <PartyLogo
          party={p.party}
          className="h-[12cqw] w-[12cqw] shadow-xl"
        />
      </div>

      <div className="relative z-10 h-[18%] shrink-0">
        <DraggableText
          textKey="title"
          text={p.title || p.t.yourTitle}
          style={p.textStyles.title}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />
      </div>

      <div className="relative z-10 flex h-[40%] shrink-0 items-end justify-center">
        <div className="absolute bottom-0 h-[92%] w-[49%] rounded-t-[48%] bg-white/15" />

        <div className="relative z-10 h-[94%] w-[48%] overflow-hidden rounded-t-[48%] border-[5px] border-white/30 bg-white/10 shadow-2xl">
          <LeaderPhoto
            photo={p.photo}
            name={p.name}
            t={p.t}
            photoSettings={p.photoSettings}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="relative z-20 h-[25%] shrink-0 bg-white px-[6%] py-[3%]">
        <DraggableText
          textKey="name"
          text={p.name || p.t.leaderName}
          style={p.textStyles.name}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="position"
          text={p.position || p.t.leader}
          style={p.textStyles.position}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="slogan"
          text={p.slogan || p.t.yourSlogan}
          style={p.textStyles.slogan}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.eventTitle && (
          <DraggableText
            textKey="eventTitle"
            text={p.eventTitle}
            style={{
              ...p.textStyles.eventTitle,
              color:
                p.textStyles.eventTitle.color === "#ffffff"
                  ? "#334155"
                  : p.textStyles.eventTitle.color,
              y: 38,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        {p.date && (
          <DraggableText
            textKey="date"
            text={`📅 ${p.date}`}
            style={{
              ...p.textStyles.date,
              y: 43,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        {p.location && (
          <DraggableText
            textKey="location"
            text={`📍 ${p.location}`}
            style={{
              ...p.textStyles.location,
              y: 47,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        <div
          className="absolute bottom-[5%] left-[6%] text-[1.15cqw] font-black uppercase tracking-widest"
          style={{
            color: p.party.color,
          }}
        >
          {p.state}
        </div>

        <div className="absolute bottom-[5%] right-[6%]">
          <PartyLogo
            party={p.party}
            className="h-[9cqw] w-[9cqw]"
          />
        </div>
      </div>
    </div>
  );
}

function ProfessionalPoster(p: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-white"
      style={{ zIndex: 1 }}
    >
      <div
        className="relative z-10 h-[2%] shrink-0"
        style={{
          background: p.party.color,
        }}
      />

      <div className="relative z-10 h-[13%] shrink-0 bg-white/95">
        <div className="flex items-center justify-between px-[6%] py-[3%]">
          <div>
            <div
              className="text-[1.8cqw] font-black"
              style={{
                color: p.party.color,
              }}
            >
              {p.party.fallback}
            </div>

            <div className="text-[1.05cqw] font-bold text-slate-800">
              {p.party.name}
            </div>
          </div>

          <div className="text-right text-[1.2cqw] font-black uppercase">
            {p.state}
          </div>
        </div>

        <div className="absolute bottom-[2%] right-[6%]">
          <PartyLogo
            party={p.party}
            className="h-[9cqw] w-[9cqw] shadow-md"
          />
        </div>
      </div>

      <div className="relative z-10 h-[19%] shrink-0">
        <DraggableText
          textKey="title"
          text={p.title || p.t.posterTitleDefault}
          style={{
            ...p.textStyles.title,
            color:
              p.textStyles.title.color === "#ffffff"
                ? p.party.color
                : p.textStyles.title.color,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.eventTitle && (
          <DraggableText
            textKey="eventTitle"
            text={p.eventTitle}
            style={{
              ...p.textStyles.eventTitle,
              color: "#475569",
              y: 38,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}
      </div>

      <div className="relative z-10 flex h-[41%] shrink-0 items-end justify-center">
        <div
          className="h-[90%] w-[48%] overflow-hidden rounded-t-[40%] border-[5px] bg-white shadow-2xl"
          style={{
            borderColor: `${p.party.color}40`,
          }}
        >
          <LeaderPhoto
            photo={p.photo}
            name={p.name}
            t={p.t}
            photoSettings={p.photoSettings}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div
        className="relative z-20 h-[25%] shrink-0 bg-white/95 px-[7%] py-[3%]"
        style={{
          borderTop: `4px solid ${p.party.color}`,
        }}
      >
        <DraggableText
          textKey="name"
          text={p.name || p.t.leaderName}
          style={p.textStyles.name}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="position"
          text={p.position || p.t.leader}
          style={p.textStyles.position}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="slogan"
          text={p.slogan || p.t.yourSlogan}
          style={p.textStyles.slogan}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.date && (
          <DraggableText
            textKey="date"
            text={`📅 ${p.date}`}
            style={{
              ...p.textStyles.date,
              y: 40,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        {p.location && (
          <DraggableText
            textKey="location"
            text={`📍 ${p.location}`}
            style={{
              ...p.textStyles.location,
              y: 45,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        <div
          className="absolute bottom-[5%] right-[7%] text-[1.2cqw] font-black uppercase tracking-widest"
          style={{
            color: p.party.color,
          }}
        >
          {p.state}
        </div>
      </div>
    </div>
  );
}

function MeetingPoster(p: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden bg-slate-900"
      style={{ zIndex: 1 }}
    >
      <div
        className="relative z-10 h-[30%] shrink-0 px-[7%] py-[5%] text-white"
        style={{
          background: `linear-gradient(135deg, ${p.party.color}, #111827)`,
        }}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="text-[1.8cqw] font-black">
              {p.party.fallback}
            </div>

            <div className="text-[1.1cqw] font-bold">
              {p.party.name}
            </div>

            <div className="mt-[2%] text-[1.4cqw] font-bold">
              {p.state}
            </div>
          </div>

          <PartyLogo
            party={p.party}
            className="h-[13cqw] w-[13cqw] shadow-xl"
          />
        </div>

        <DraggableText
          textKey="title"
          text={p.title || p.t.publicMeetingDefault}
          style={{
            ...p.textStyles.title,
            y: 10,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.eventTitle && (
          <DraggableText
            textKey="eventTitle"
            text={p.eventTitle}
            style={{
              ...p.textStyles.eventTitle,
              y: 32,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}
      </div>

      <div className="relative z-10 flex h-[39%] shrink-0 items-end justify-center bg-slate-900">
        <div className="absolute bottom-0 h-[94%] w-[46%] overflow-hidden rounded-t-[50%] bg-white/80 shadow-2xl">
          <LeaderPhoto
            photo={p.photo}
            name={p.name}
            t={p.t}
            photoSettings={p.photoSettings}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="relative z-20 h-[31%] shrink-0 bg-white/95 px-[7%] py-[4%]">
        <div
          className="text-[1.25cqw] font-black uppercase tracking-widest"
          style={{
            color: p.party.color,
          }}
        >
          {p.t.chiefSpeaker}
        </div>

        <DraggableText
          textKey="name"
          text={p.name || p.t.leaderName}
          style={{
            ...p.textStyles.name,
            y: -12,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="position"
          text={p.position || p.t.leader}
          style={{
            ...p.textStyles.position,
            y: 12,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="slogan"
          text={p.slogan || p.t.yourSlogan}
          style={{
            ...p.textStyles.slogan,
            y: 30,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.date && (
          <DraggableText
            textKey="date"
            text={`📅 ${p.date}`}
            style={{
              ...p.textStyles.date,
              y: 40,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        {p.location && (
          <DraggableText
            textKey="location"
            text={`📍 ${p.location}`}
            style={{
              ...p.textStyles.location,
              y: 45,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        <div className="absolute bottom-[5%] right-[7%]">
          <PartyLogo
            party={p.party}
            className="h-[8cqw] w-[8cqw]"
          />
        </div>
      </div>
    </div>
  );
}

function SocialPoster(p: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden"
      style={{
        background: "#020617",
        zIndex: 1,
      }}
    >
      <div
        className="absolute inset-0"
        style={{
          background: `linear-gradient(135deg, ${p.party.color}, transparent 65%)`,
          opacity: 0.8,
        }}
      />

      <div className="relative z-10 flex h-[16%] shrink-0 items-start justify-between px-[7%] py-[5%] text-white">
        <div>
          <div className="text-[1.8cqw] font-black">
            {p.party.fallback}
          </div>

          <div className="text-[1.15cqw] font-bold">
            {p.party.name}
          </div>

          <div className="text-[1.15cqw] font-bold">
            {p.state}
          </div>
        </div>

        <PartyLogo
          party={p.party}
          className="h-[13cqw] w-[13cqw] shadow-xl"
        />
      </div>

      <div className="relative z-10 h-[23%] shrink-0 px-[7%] text-white">
        <DraggableText
          textKey="title"
          text={p.title || p.t.yourStory}
          style={{
            ...p.textStyles.title,
            y: -5,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="slogan"
          text={p.slogan || p.t.yourSlogan}
          style={{
            ...p.textStyles.slogan,
            color: "#e2e8f0",
            y: 28,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.eventTitle && (
          <DraggableText
            textKey="eventTitle"
            text={p.eventTitle}
            style={{
              ...p.textStyles.eventTitle,
              color: "#ffffff",
              y: 42,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}
      </div>

      <div className="relative z-10 flex h-[38%] shrink-0 items-end justify-center">
        <div className="h-[94%] w-[48%] overflow-hidden rounded-[25%] border-4 border-white/30 bg-white/10 shadow-2xl">
          <LeaderPhoto
            photo={p.photo}
            name={p.name}
            t={p.t}
            photoSettings={p.photoSettings}
            className="h-full w-full object-cover"
          />
        </div>
      </div>

      <div className="relative z-10 h-[23%] shrink-0 px-[7%] py-[3%] text-white">
        <DraggableText
          textKey="name"
          text={p.name || p.t.leaderName}
          style={{
            ...p.textStyles.name,
            color: "#ffffff",
            y: -15,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="position"
          text={p.position || p.t.leader}
          style={{
            ...p.textStyles.position,
            color: "#e2e8f0",
            y: 10,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.date && (
          <DraggableText
            textKey="date"
            text={`📅 ${p.date}`}
            style={{
              ...p.textStyles.date,
              color: "#ffffff",
              y: 32,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        {p.location && (
          <DraggableText
            textKey="location"
            text={`📍 ${p.location}`}
            style={{
              ...p.textStyles.location,
              color: "#e2e8f0",
              y: 39,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}

        <div className="absolute bottom-[7%] right-[7%]">
          <span
            className="rounded-full px-[3%] py-[1.5%] text-[1.2cqw] font-black text-white"
            style={{
              background: p.party.color,
            }}
          >
            {p.t.officialPoster}
          </span>
        </div>
      </div>
    </div>
  );
}

function YouthPoster(p: PosterProps) {
  return (
    <div
      className="absolute inset-0 flex h-full w-full flex-col overflow-hidden"
      style={{
        background: "#fff7f7",
        zIndex: 1,
      }}
    >
      {/* Premium red header */}
      <div
        className="absolute inset-x-0 top-0 h-[25%]"
        style={{
          background: `linear-gradient(135deg, ${p.party.color}, #991b1b 70%, #450a0a)`,
        }}
      />

      {/* White curved separator */}
      <div
        className="absolute -left-[8%] top-[19%] h-[12%] w-[116%] rounded-[50%] bg-white"
        style={{ zIndex: 2 }}
      />

      {/* Brand */}
      <div className="relative z-10 flex h-[19%] shrink-0 items-start justify-between px-[6%] pt-[4%] text-white">
        <div className="flex items-center gap-[2.5%]">
          <PartyLogo
            party={p.party}
            className="h-[11cqw] w-[11cqw] border-2 border-white shadow-xl"
          />
          <div>
            <div className="text-[4.2cqw] font-black leading-none">
              {p.party.fallback || "LJP"}
            </div>
            <div className="mt-[1cqw] text-[2cqw] font-bold">
              {p.party.name}
            </div>
            <div className="text-[2cqw] font-bold">{p.state}</div>
          </div>
        </div>

        <div className="rounded-full bg-white px-[4cqw] py-[2cqw] text-center shadow-xl">
          <div className="text-[4.2cqw] font-black leading-none text-red-700">
            YOUTH
          </div>
          <div className="mt-[0.6cqw] text-[2.1cqw] font-black text-slate-900">
            PUNJAB
          </div>
        </div>
      </div>

      {/* Title */}
      <div className="relative z-10 h-[16%] shrink-0 px-[6%]">
        <DraggableText
          textKey="title"
          text={p.title || "LJP YOUTH PUNJAB"}
          style={{
            ...p.textStyles.title,
            color: "#991b1b",
            y: -2,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.eventTitle && (
          <DraggableText
            textKey="eventTitle"
            text={p.eventTitle}
            style={{
              ...p.textStyles.eventTitle,
              color: "#374151",
              y: 18,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          />
        )}
      </div>

      {/* Main original photo */}
      <div className="relative z-10 flex h-[38%] shrink-0 items-center justify-center px-[7%]">
        <div className="relative h-full w-[86%] overflow-hidden rounded-[5cqw] border-[0.9cqw] border-white bg-slate-200 shadow-2xl">
          <LeaderPhoto
            photo={p.photo}
            name={p.name}
            t={p.t}
            photoSettings={p.photoSettings}
            className="h-full w-full object-cover"
          />

          <div
            className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/85 to-transparent px-[5%] pb-[4%] pt-[12%]"
          >
            <div className="text-[2.2cqw] font-black text-white">
              {p.position || p.t.leader}
            </div>
          </div>
        </div>
      </div>

      {/* Leader details */}
      <div className="relative z-10 h-[21%] shrink-0 px-[7%] pt-[2%] text-center">
        <DraggableText
          textKey="name"
          text={p.name || p.t.leaderName}
          style={{
            ...p.textStyles.name,
            color: "#991b1b",
            y: -10,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        <DraggableText
          textKey="position"
          text={p.position || p.t.leader}
          style={{
            ...p.textStyles.position,
            color: "#374151",
            y: 9,
          }}
          posterWidth={1080}
          onSelect={p.onSelectText}
          onMove={p.onMoveText}
        />

        {p.slogan && (
          <DraggableText
            textKey="slogan"
            text={p.slogan}
            style={{
              ...p.textStyles.slogan,
              color: "#ffffff",
              y: 27,
            }}
            posterWidth={1080}
            onSelect={p.onSelectText}
            onMove={p.onMoveText}
          >
            <span
              className="rounded-full px-[5%] py-[1.8%] shadow-lg"
              style={{ background: p.party.color }}
            >
              {p.slogan}
            </span>
          </DraggableText>
        )}
      </div>

      {/* Footer */}
      <div className="relative z-10 flex h-[6%] shrink-0 items-center justify-center gap-[4cqw] px-[5%] text-[1.8cqw] font-bold text-slate-600">
        {p.date && <span>📅 {p.date}</span>}
        {p.location && <span>📍 {p.location}</span>}
      </div>

      <div
        className="absolute bottom-0 left-0 right-0 h-[1.2%]"
        style={{ background: p.party.color, zIndex: 20 }}
      />
    </div>
  );
}

export default function CreatePosterPage() {
  const posterRef =
    useRef<HTMLDivElement | null>(null);

  const [selectedPartyId, setSelectedPartyId] =
    useState("ljp");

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

  const [name, setName] =
    useState("");

  const [position, setPosition] =
    useState("ਸੂਬਾ ਆਗੂ");

  const [slogan, setSlogan] =
    useState("Seva • Sangharsh • Samarpan");

  const [eventTitle, setEventTitle] =
    useState("");

  const [date, setDate] =
    useState("");

  const [location, setLocation] =
    useState("");

  const [photo, setPhoto] =
    useState("");

  const [photoSettings, setPhotoSettings] =
    useState<PhotoSettings>({
      zoom: 1,
      x: 0,
      y: 0,
    });

  const [leaders, setLeaders] =
    useState<Leader[]>([]);

  const [downloading, setDownloading] =
    useState(false);

  const [successMessage, setSuccessMessage] =
    useState("");

  const [selectedText, setSelectedText] =
    useState<TextKey>("title");

  const [textStyles, setTextStyles] =
    useState<Record<TextKey, TextStyle>>(
      defaultStyles
    );

  const [background, setBackground] =
    useState<BackgroundSettings>({
      mode: "gradient",
      color1: "#16a34a",
      color2: "#111827",
      opacity: 100,
    });

  const t =
    translations[selectedLanguage];

  const availablePartyIds =
    statePartyMap[selectedStateId] || [
      "ljp",
      "sad",
      "bjp",
      "congress",
      "aap",
    ];

  const availableParties =
    parties.filter((party) =>
      availablePartyIds.includes(party.id)
    );

  const selectedParty =
    availableParties.find(
      (party) =>
        party.id === selectedPartyId
    ) ||
    availableParties[0] ||
    parties[0];

  const selectedState =
    states.find(
      (state) =>
        state.id === selectedStateId
    ) || states[0];

  const localizedStateName =
    stateTranslations[
      selectedState.id
    ]?.[selectedLanguage] ||
    selectedState.name;

  const filteredLeaders =
    leaders.filter(
      (leader) =>
        leader.stateId ===
          selectedStateId &&
        leader.partyId ===
          selectedParty.id
    );

  useEffect(() => {
    try {
      const saved =
        localStorage.getItem(
          "ljp-leaders"
        );

      if (saved) {
        const parsed =
          JSON.parse(saved);

        if (Array.isArray(parsed)) {
          setLeaders(parsed);
        }
      }
    } catch {
      // Ignore localStorage errors.
    }
  }, []);

  useEffect(() => {
    setBackground((prev) => ({
      ...prev,
      color1: selectedParty.color,
    }));
  }, [selectedParty.color]);

  useEffect(() => {
    if (
      !availablePartyIds.includes(
        selectedPartyId
      )
    ) {
      setSelectedPartyId(
        availablePartyIds[0] || "ljp"
      );
    }
  }, [
    selectedStateId,
    selectedPartyId,
    availablePartyIds,
  ]);

  const handleMoveText = (
    key: TextKey,
    x: number,
    y: number
  ) => {
    setTextStyles((prev) => ({
      ...prev,
      [key]: {
        ...prev[key],
        x,
        y,
      },
    }));
  };

  const resetSelectedText = () => {
    setTextStyles((prev) => ({
      ...prev,
      [selectedText]: {
        ...defaultStyles[selectedText],
      },
    }));
  };

  const resetAllText = () => {
    setTextStyles({
      ...defaultStyles,
    });
  };

  const resetPhoto = () => {
    setPhotoSettings({
      zoom: 1,
      x: 0,
      y: 0,
    });
  };

  const saveLeader = () => {
    if (!name.trim()) {
      alert(t.enterName);
      return;
    }

    const newLeader: Leader = {
      id: Date.now(),
      name: name.trim(),
      position: position.trim(),
      photo,
      stateId: selectedStateId,
      partyId: selectedParty.id,
    };

    const updated = [
      ...leaders,
      newLeader,
    ];

    setLeaders(updated);

    setSelectedLeaderId(
      String(newLeader.id)
    );

    try {
      localStorage.setItem(
        "ljp-leaders",
        JSON.stringify(updated)
      );
    } catch {
      // Ignore localStorage errors.
    }

    setSuccessMessage(
      t.saveSuccess
    );

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  const loadLeader = (
    leaderId: string
  ) => {
    setSelectedLeaderId(
      leaderId
    );

    const leader =
      leaders.find(
        (item) =>
          String(item.id) ===
          leaderId
      );

    if (!leader) return;

    setName(leader.name);
    setPosition(leader.position);
    setPhoto(leader.photo);

    setPhotoSettings({
      zoom: 1,
      x: 0,
      y: 0,
    });
  };

  const deleteLeader = (
    leaderId: string
  ) => {
    const updated =
      leaders.filter(
        (leader) =>
          String(leader.id) !==
          leaderId
      );

    setLeaders(updated);

    if (
      selectedLeaderId ===
      leaderId
    ) {
      setSelectedLeaderId("");
    }

    try {
      localStorage.setItem(
        "ljp-leaders",
        JSON.stringify(updated)
      );
    } catch {
      // Ignore localStorage errors.
    }
  };

  const handlePhoto = (
    e: ChangeEvent<HTMLInputElement>
  ) => {
    const file =
      e.target.files?.[0];

    if (!file) return;

    if (
      !file.type.startsWith("image/")
    ) {
      alert(t.imageError);
      return;
    }

    const reader =
      new FileReader();

    reader.onload = () => {
      if (
        typeof reader.result ===
        "string"
      ) {
        setPhoto(
          reader.result
        );

        setPhotoSettings({
          zoom: 1,
          x: 0,
          y: 0,
        });
      }
    };

    reader.readAsDataURL(file);
  };

  const createPosterDataUrl =
    async () => {
      if (!posterRef.current) {
        throw new Error(
          "Poster element not found."
        );
      }

      await document.fonts.ready;

      await new Promise<void>(
        (resolve) => {
          requestAnimationFrame(
            () => {
              requestAnimationFrame(
                () => resolve()
              );
            }
          );
        }
      );

      const node =
        posterRef.current;

      return await toPng(
        node,
        {
          cacheBust: true,
          pixelRatio: 2,
          backgroundColor:
            "#ffffff",
          skipFonts: false,
          style: {
            transform: "none",
          },
        }
      );
    };

  const showSuccess = (
    message: string
  ) => {
    setSuccessMessage(message);

    window.setTimeout(() => {
      setSuccessMessage("");
    }, 3000);
  };

  const downloadPoster =
    async () => {
      if (!posterRef.current) {
        return;
      }

      try {
        setDownloading(true);
        setSuccessMessage("");

        const dataUrl =
          await createPosterDataUrl();

        const link =
          document.createElement(
            "a"
          );

        link.download =
          `political-poster-${Date.now()}.png`;

        link.href = dataUrl;

        document.body.appendChild(
          link
        );

        link.click();

        link.remove();

        showSuccess(
          t.downloadSuccess
        );
      } catch (error) {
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

  const sharePosterWhatsApp =
    async () => {
      try {
        setDownloading(true);
        setSuccessMessage("");

        const dataUrl =
          await createPosterDataUrl();

        const response =
          await fetch(dataUrl);

        const blob =
          await response.blob();

        const file =
          new File(
            [blob],
            `political-poster-${Date.now()}.png`,
            {
              type: "image/png",
            }
          );

        if (
          typeof navigator.share ===
            "function" &&
          typeof navigator.canShare ===
            "function" &&
          navigator.canShare({
            files: [file],
          })
        ) {
          await navigator.share({
            title:
              title ||
              t.posterTitleDefault,
            text:
              name ||
              t.officialPoster,
            files: [file],
          });

          showSuccess(
            t.downloadSuccess
          );

          return;
        }

        const message =
          encodeURIComponent(
            `${title || t.posterTitleDefault}\n\n${
              name || t.leader
            }\n${
              position || ""
            }\n\n${slogan || ""}`
          );

        window.open(
          `https://wa.me/?text=${message}`,
          "_blank",
          "noopener,noreferrer"
        );
      } catch (error) {
        console.error(
          "WhatsApp share failed:",
          error
        );

        if (
          error instanceof
            DOMException &&
          error.name ===
            "AbortError"
        ) {
          return;
        }

        alert(
          t.shareError
        );
      } finally {
        setDownloading(false);
      }
    };

  const sharePosterInstagram =
    async () => {
      try {
        setDownloading(true);
        setSuccessMessage("");

        const dataUrl =
          await createPosterDataUrl();

        const response =
          await fetch(dataUrl);

        const blob =
          await response.blob();

        const file =
          new File(
            [blob],
            `political-poster-${Date.now()}.png`,
            {
              type: "image/png",
            }
          );

        // On supported mobile browsers, open the native share sheet
        // with the generated PNG so Instagram can be selected.
        if (
          typeof navigator.share ===
            "function" &&
          typeof navigator.canShare ===
            "function" &&
          navigator.canShare({
            files: [file],
          })
        ) {
          await navigator.share({
            title:
              title ||
              t.posterTitleDefault,
            text:
              name ||
              t.officialPoster,
            files: [file],
          });

          showSuccess(
            t.downloadSuccess
          );

          return;
        }

        // Desktop/web fallback: download the PNG and open Instagram.
        const link =
          document.createElement("a");

        link.download =
          `political-poster-${Date.now()}.png`;
        link.href = dataUrl;

        document.body.appendChild(link);
        link.click();
        link.remove();

        window.open(
          "https://www.instagram.com/",
          "_blank",
          "noopener,noreferrer"
        );

        showSuccess(
          t.downloadSuccess
        );
      } catch (error) {
        console.error(
          "Instagram share failed:",
          error
        );

        if (
          error instanceof
            DOMException &&
          error.name ===
            "AbortError"
        ) {
          return;
        }

        alert(
          t.shareError
        );
      } finally {
        setDownloading(false);
      }
    };

  const sharePosterFacebook =
    () => {
      try {
        const shareUrl =
          window.location.href;

        const facebookUrl =
          `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
            shareUrl
          )}`;

        window.open(
          facebookUrl,
          "_blank",
          "width=700,height=650,noopener,noreferrer"
        );
      } catch (error) {
        console.error(
          "Facebook share failed:",
          error
        );

        alert(
          t.shareError
        );
      }
    };

  const copyPosterLink =
    async () => {
      try {
        const link =
          window.location.href;

        if (
          navigator.clipboard &&
          typeof navigator.clipboard
            .writeText ===
            "function"
        ) {
          await navigator.clipboard.writeText(
            link
          );
        } else {
          const textarea =
            document.createElement(
              "textarea"
            );

          textarea.value = link;

          textarea.style.position =
            "fixed";

          textarea.style.opacity =
            "0";

          document.body.appendChild(
            textarea
          );

          textarea.focus();
          textarea.select();

          document.execCommand(
            "copy"
          );

          textarea.remove();
        }

        showSuccess(
          t.linkCopied
        );
      } catch (error) {
        console.error(
          "Copy link failed:",
          error
        );

        alert(
          "Unable to copy link."
        );
      }
    };

  const currentTextStyle =
    textStyles[selectedText];

  const updateCurrentTextStyle =
    (
      changes: Partial<TextStyle>
    ) => {
      setTextStyles((prev) => ({
        ...prev,
        [selectedText]: {
          ...prev[selectedText],
          ...changes,
        },
      }));
    };

  const resetAllDesign = () => {
    setTextStyles({
      ...defaultStyles,
    });

    resetPhoto();

    setBackground({
      mode: "gradient",
      color1:
        selectedParty.color,
      color2: "#111827",
      opacity: 100,
    });
  };

  const posterProps: PosterProps =
    {
      party: selectedParty,
      state: localizedStateName,
      title,
      name,
      position,
      slogan,
      eventTitle,
      date,
      location,
      photo,
      photoSettings,
      t,
      textStyles,
      onSelectText:
        setSelectedText,
      onMoveText:
        handleMoveText,
    };

  return (
    <main className="min-h-screen bg-slate-100">
      <div className="mx-auto max-w-[1500px] px-4 py-6 sm:px-6 lg:px-8">
        <div className="mb-6 rounded-2xl bg-white p-5 shadow-sm">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-black text-slate-900">
                {t.appTitle}
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                {t.createPoster}
              </p>
            </div>

            <div className="flex flex-wrap gap-2">
              {(
                [
                  "pa",
                  "hi",
                  "en",
                ] as LanguageId[]
              ).map(
                (lang) => (
                  <button
                    key={lang}
                    onClick={() =>
                      setSelectedLanguage(
                        lang
                      )
                    }
                    className={`rounded-xl px-4 py-2 text-sm font-bold transition ${
                      selectedLanguage ===
                      lang
                        ? "bg-slate-900 text-white"
                        : "bg-slate-100 text-slate-700"
                    }`}
                  >
                    {lang ===
                    "pa"
                      ? "ਪੰਜਾਬੀ"
                      : lang ===
                        "hi"
                      ? "हिन्दी"
                      : "English"}
                  </button>
                )
              )}
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-[430px_1fr]">
          <div className="space-y-5">
            {/* LANGUAGE / STATE */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {t.languageState}
              </h2>

              <label className="mb-2 block text-sm font-bold text-slate-700">
                State
              </label>

              <select
                value={
                  selectedStateId
                }
                onChange={(e) => {
                  setSelectedStateId(
                    e.target.value
                  );

                  setSelectedLeaderId(
                    ""
                  );
                }}
                className="w-full rounded-xl border border-slate-200 bg-white px-3 py-3 text-sm outline-none"
              >
                {states.map(
                  (state) => (
                    <option
                      key={
                        state.id
                      }
                      value={
                        state.id
                      }
                    >
                      {stateTranslations[
                        state.id
                      ]?.[
                        selectedLanguage
                      ] ||
                        state.name}
                    </option>
                  )
                )}
              </select>

              <div className="mt-3 rounded-xl bg-slate-50 p-3 text-sm">
                <span className="font-bold">
                  {t.selected}:
                </span>{" "}
                {
                  localizedStateName
                }
              </div>
            </section>

            {/* PARTY */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {t.selectParty}
              </h2>

              <div className="grid grid-cols-2 gap-3">
                {availableParties.map(
                  (party) => (
                    <button
                      key={
                        party.id
                      }
                      onClick={() =>
                        setSelectedPartyId(
                          party.id
                        )
                      }
                      className={`rounded-2xl border p-3 text-left transition ${
                        selectedParty.id ===
                        party.id
                          ? "border-slate-900 bg-slate-50 shadow"
                          : "border-slate-200 hover:border-slate-400"
                      }`}
                    >
                      <div className="flex items-center gap-3">
                        <PartyLogo
                          party={
                            party
                          }
                          className="h-12 w-12 shrink-0 border border-slate-100"
                        />

                        <div className="min-w-0">
                          <div
                            className="text-xs font-black"
                            style={{
                              color:
                                party.color,
                            }}
                          >
                            {
                              party.fallback
                            }
                          </div>

                          <div className="line-clamp-2 text-xs font-bold text-slate-700">
                            {
                              party.name
                            }
                          </div>
                        </div>
                      </div>
                    </button>
                  )
                )}
              </div>
            </section>

            {/* TEMPLATE */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {t.chooseDesign}
              </h2>

              <div className="space-y-2">
                {templates.map(
                  (template) => (
                    <button
                      key={
                        template.id
                      }
                      onClick={() =>
                        setSelectedTemplate(
                          template.id
                        )
                      }
                      className={`w-full rounded-xl border p-3 text-left ${
                        selectedTemplate ===
                        template.id
                          ? "border-slate-900 bg-slate-50"
                          : "border-slate-200"
                      }`}
                    >
                      <div className="font-bold text-slate-900">
                        {
                          template.name
                        }
                      </div>

                      <div className="text-xs text-slate-500">
                        {
                          template.description
                        }
                      </div>
                    </button>
                  )
                )}
              </div>
            </section>

            {/* POSTER DETAILS */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {t.posterDetails}
              </h2>

              <div className="space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    {
                      t.posterTitle
                    }
                  </label>

                  <input
                    value={title}
                    onChange={(e) =>
                      setTitle(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      t.posterTitleDefault
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    📝{" "}
                    {
                      t.eventTitle
                    }
                  </label>

                  <input
                    value={
                      eventTitle
                    }
                    onChange={(e) =>
                      setEventTitle(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      selectedLanguage ===
                      "pa"
                        ? "ਜਨ ਸਭਾ / ਮੀਟਿੰਗ / ਵਿਸ਼ੇਸ਼ ਸਮਾਗਮ"
                        : selectedLanguage ===
                          "hi"
                        ? "जनसभा / मीटिंग / विशेष कार्यक्रम"
                        : "Public Meeting / Special Event"
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    {
                      t.leaderName
                    }
                  </label>

                  <input
                    value={name}
                    onChange={(e) =>
                      setName(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      t.leaderName
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    {t.position}
                  </label>

                  <input
                    value={
                      position
                    }
                    onChange={(e) =>
                      setPosition(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      t.position
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    {t.slogan}
                  </label>

                  <input
                    value={
                      slogan
                    }
                    onChange={(e) =>
                      setSlogan(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      t.yourSlogan
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    📅 {t.date}
                  </label>

                  <input
                    type="date"
                    value={date}
                    onChange={(e) =>
                      setDate(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    📍{" "}
                    {
                      t.location
                    }
                  </label>

                  <input
                    value={
                      location
                    }
                    onChange={(e) =>
                      setLocation(
                        e.target
                          .value
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-3 outline-none"
                    placeholder={
                      selectedLanguage ===
                      "pa"
                        ? "ਸਥਾਨ / ਪਿੰਡ / ਸ਼ਹਿਰ"
                        : selectedLanguage ===
                          "hi"
                        ? "स्थान / गांव / शहर"
                        : "Venue / Village / City"
                    }
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold text-slate-600">
                    {
                      t.uploadPhoto
                    }
                  </label>

                  <input
                    type="file"
                    accept="image/*"
                    onChange={
                      handlePhoto
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white p-2 text-sm"
                  />
                </div>

                <button
                  onClick={
                    saveLeader
                  }
                  className="w-full rounded-xl px-4 py-3 font-black text-white shadow-sm"
                  style={{
                    background:
                      selectedParty.color,
                  }}
                >
                  {
                    t.saveLeader
                  }
                </button>
              </div>
            </section>

            {/* PHOTO EDITOR */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {
                  t.photoEditor
                }
              </h2>

              <div className="space-y-5">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-600">
                    <span>
                      {
                        t.photoZoom
                      }
                    </span>

                    <span>
                      {photoSettings.zoom.toFixed(
                        2
                      )}
                      x
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0.7"
                    max="2"
                    step="0.05"
                    value={
                      photoSettings.zoom
                    }
                    onChange={(e) =>
                      setPhotoSettings(
                        (prev) => ({
                          ...prev,
                          zoom: Number(
                            e.target
                              .value
                          ),
                        })
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-600">
                    <span>
                      {
                        t.photoHorizontal
                      }
                    </span>

                    <span>
                      {Math.round(
                        photoSettings.x
                      )}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="-35"
                    max="35"
                    step="1"
                    value={
                      photoSettings.x
                    }
                    onChange={(e) =>
                      setPhotoSettings(
                        (prev) => ({
                          ...prev,
                          x: Number(
                            e.target
                              .value
                          ),
                        })
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold text-slate-600">
                    <span>
                      {
                        t.photoVertical
                      }
                    </span>

                    <span>
                      {Math.round(
                        photoSettings.y
                      )}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="-35"
                    max="35"
                    step="1"
                    value={
                      photoSettings.y
                    }
                    onChange={(e) =>
                      setPhotoSettings(
                        (prev) => ({
                          ...prev,
                          y: Number(
                            e.target
                              .value
                          ),
                        })
                      )
                    }
                    className="w-full"
                  />
                </div>

                <button
                  onClick={
                    resetPhoto
                  }
                  className="w-full rounded-xl bg-slate-100 px-3 py-3 text-sm font-bold"
                >
                  {
                    t.resetPhoto
                  }
                </button>
              </div>
            </section>

            {/* SAVED LEADERS */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {
                  t.savedLeaders
                }
              </h2>

              {filteredLeaders.length ===
              0 ? (
                <p className="text-sm text-slate-500">
                  {
                    t.noLeaders
                  }
                </p>
              ) : (
                <div className="space-y-2">
                  {filteredLeaders.map(
                    (leader) => (
                      <div
                        key={
                          leader.id
                        }
                        className="flex items-center gap-3 rounded-xl border border-slate-200 p-3"
                      >
                        {leader.photo ? (
                          <img
                            src={
                              leader.photo
                            }
                            alt={
                              leader.name
                            }
                            className="h-12 w-12 rounded-full object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-xs font-bold">
                            {leader.name.slice(
                              0,
                              1
                            )}
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="truncate text-sm font-black">
                            {
                              leader.name
                            }
                          </div>

                          <div className="truncate text-xs text-slate-500">
                            {
                              leader.position
                            }
                          </div>
                        </div>

                        <button
                          onClick={() =>
                            loadLeader(
                              String(
                                leader.id
                              )
                            )
                          }
                          className="rounded-lg bg-slate-900 px-3 py-2 text-xs font-bold text-white"
                        >
                          {
                            t.selectLeader
                          }
                        </button>

                        <button
                          onClick={() =>
                            deleteLeader(
                              String(
                                leader.id
                              )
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
              )}
            </section>

            {/* TEXT EDITOR */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {
                  t.textEditor
                }
              </h2>

              <div className="mb-4 grid grid-cols-2 gap-2">
                {(
                  [
                    "title",
                    "eventTitle",
                    "name",
                    "position",
                    "slogan",
                    "date",
                    "location",
                  ] as TextKey[]
                ).map(
                  (key) => (
                    <button
                      key={key}
                      onClick={() =>
                        setSelectedText(
                          key
                        )
                      }
                      className={`rounded-lg px-3 py-2 text-xs font-bold ${
                        selectedText ===
                        key
                          ? "bg-slate-900 text-white"
                          : "bg-slate-100 text-slate-700"
                      }`}
                    >
                      {key ===
                      "eventTitle"
                        ? t.eventTitle
                        : key ===
                          "date"
                        ? t.date
                        : key ===
                          "location"
                        ? t.location
                        : key ===
                          "title"
                        ? t.posterTitle
                        : key ===
                          "name"
                        ? t.leaderName
                        : key ===
                          "position"
                        ? t.position
                        : t.slogan}
                    </button>
                  )
                )}
              </div>

              <div className="space-y-4">
                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>
                      {
                        t.fontSize
                      }
                    </span>

                    <span>
                      {
                        currentTextStyle.size
                      }
                      %
                    </span>
                  </div>

                  <input
                    type="range"
                    min="50"
                    max="180"
                    value={
                      currentTextStyle.size
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          size: Number(
                            e.target
                              .value
                          ),
                        }
                      )
                    }
                    className="w-full"
                  />
                </div>

                <label className="flex items-center gap-2 text-sm font-bold">
                  <input
                    type="checkbox"
                    checked={
                      currentTextStyle.bold
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          bold: e
                            .target
                            .checked,
                        }
                      )
                    }
                  />

                  {t.bold}
                </label>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    {
                      t.alignment
                    }
                  </label>

                  <select
                    value={
                      currentTextStyle.align
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          align:
                            e.target
                              .value as TextStyle["align"],
                        }
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value="left">
                      Left
                    </option>

                    <option value="center">
                      Center
                    </option>

                    <option value="right">
                      Right
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    {t.color}
                  </label>

                  <input
                    type="color"
                    value={
                      currentTextStyle.color
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          color:
                            e.target
                              .value,
                        }
                      )
                    }
                    className="h-10 w-full rounded-lg border border-slate-200"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>
                      {
                        t.positionX
                      }
                    </span>

                    <span>
                      {Math.round(
                        currentTextStyle.x
                      )}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="-40"
                    max="40"
                    value={
                      currentTextStyle.x
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          x: Number(
                            e.target
                              .value
                          ),
                        }
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>
                      {
                        t.positionY
                      }
                    </span>

                    <span>
                      {Math.round(
                        currentTextStyle.y
                      )}
                    </span>
                  </div>

                  <input
                    type="range"
                    min="-40"
                    max="40"
                    value={
                      currentTextStyle.y
                    }
                    onChange={(e) =>
                      updateCurrentTextStyle(
                        {
                          y: Number(
                            e.target
                              .value
                          ),
                        }
                      )
                    }
                    className="w-full"
                  />
                </div>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={
                      resetSelectedText
                    }
                    className="rounded-xl bg-slate-100 px-3 py-3 text-sm font-bold"
                  >
                    {t.reset}
                  </button>

                  <button
                    onClick={
                      resetAllText
                    }
                    className="rounded-xl bg-slate-900 px-3 py-3 text-sm font-bold text-white"
                  >
                    {
                      t.resetAll
                    }
                  </button>
                </div>
              </div>
            </section>

            {/* BACKGROUND */}
            <section className="rounded-2xl bg-white p-5 shadow-sm">
              <h2 className="mb-4 text-lg font-black text-slate-900">
                {
                  t.backgroundDesigner
                }
              </h2>

              <div className="space-y-4">
                <div>
                  <label className="mb-1 block text-xs font-bold">
                    {
                      t.backgroundStyle
                    }
                  </label>

                  <select
                    value={
                      background.mode
                    }
                    onChange={(e) =>
                      setBackground(
                        (prev) => ({
                          ...prev,
                          mode:
                            e.target
                              .value as BackgroundMode,
                        })
                      )
                    }
                    className="w-full rounded-xl border border-slate-200 px-3 py-2"
                  >
                    <option value="solid">
                      {t.solid}
                    </option>

                    <option value="gradient">
                      {t.gradient}
                    </option>

                    <option value="pattern">
                      {t.pattern}
                    </option>
                  </select>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    {
                      t.backgroundColor
                    }
                  </label>

                  <input
                    type="color"
                    value={
                      background.color1
                    }
                    onChange={(e) =>
                      setBackground(
                        (prev) => ({
                          ...prev,
                          color1:
                            e.target
                              .value,
                        })
                      )
                    }
                    className="h-10 w-full rounded-lg"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-bold">
                    {
                      t.secondColor
                    }
                  </label>

                  <input
                    type="color"
                    value={
                      background.color2
                    }
                    onChange={(e) =>
                      setBackground(
                        (prev) => ({
                          ...prev,
                          color2:
                            e.target
                              .value,
                        })
                      )
                    }
                    className="h-10 w-full rounded-lg"
                  />
                </div>

                <div>
                  <div className="mb-1 flex justify-between text-xs font-bold">
                    <span>
                      {t.opacity}
                    </span>

                    <span>
                      {
                        background.opacity
                      }
                      %
                    </span>
                  </div>

                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={
                      background.opacity
                    }
                    onChange={(e) =>
                      setBackground(
                        (prev) => ({
                          ...prev,
                          opacity:
                            Number(
                              e.target
                                .value
                            ),
                        })
                      )
                    }
                    className="w-full"
                  />
                </div>

                <button
                  onClick={() =>
                    setBackground({
                      mode: "gradient",
                      color1:
                        selectedParty.color,
                      color2:
                        "#111827",
                      opacity: 100,
                    })
                  }
                  className="w-full rounded-xl bg-slate-100 px-3 py-3 text-sm font-bold"
                >
                  {
                    t.resetBackground
                  }
                </button>
              </div>
            </section>

            {/* RESET ALL */}
            <button
              onClick={
                resetAllDesign
              }
              className="w-full rounded-2xl bg-slate-900 px-4 py-4 text-sm font-black text-white shadow-sm"
            >
              {
                t.resetAllDesign
              }
            </button>
          </div>

          {/* PREVIEW */}
          <div className="lg:sticky lg:top-4 lg:self-start">
            <div className="rounded-2xl bg-white p-5 shadow-sm">
              <div className="mb-4 flex flex-col gap-3">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <h2 className="text-lg font-black text-slate-900">
                      {
                        t.posterPreview
                      }
                    </h2>

                    <p className="text-xs text-slate-500">
                      1080 × 1350
                    </p>
                  </div>
                </div>

                {successMessage && (
                  <div className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-bold text-green-700">
                    ✅{" "}
                    {
                      successMessage
                    }
                  </div>
                )}

                <div className="flex flex-wrap gap-2">
                  <button
                    onClick={
                      downloadPoster
                    }
                    disabled={
                      downloading
                    }
                    className="rounded-xl px-5 py-3 font-black text-white shadow-sm transition hover:scale-[1.02] disabled:opacity-60"
                    style={{
                      background:
                        selectedParty.color,
                    }}
                  >
                    {downloading
                      ? t.downloading
                      : `🖼️ ${t.download}`}
                  </button>

                  <button
                    onClick={
                      sharePosterWhatsApp
                    }
                    disabled={
                      downloading
                    }
                    className="rounded-xl bg-green-600 px-5 py-3 font-black text-white shadow-sm transition hover:scale-[1.02] disabled:opacity-60"
                  >
                    📱{" "}
                    {
                      t.whatsappShare
                    }
                  </button>

                  <button
                    onClick={
                      sharePosterInstagram
                    }
                    disabled={
                      downloading
                    }
                    className="rounded-xl bg-pink-600 px-5 py-3 font-black text-white shadow-sm transition hover:scale-[1.02] disabled:opacity-60"
                  >
                    📸{" "}
                    {
                      t.instagramShare
                    }
                  </button>

                  <button
                    onClick={
                      sharePosterFacebook
                    }
                    disabled={
                      downloading
                    }
                    className="rounded-xl bg-blue-600 px-5 py-3 font-black text-white shadow-sm transition hover:scale-[1.02] disabled:opacity-60"
                  >
                    🔵{" "}
                    {
                      t.facebookShare
                    }
                  </button>

                  <button
                    onClick={
                      copyPosterLink
                    }
                    disabled={
                      downloading
                    }
                    className="rounded-xl bg-slate-900 px-5 py-3 font-black text-white shadow-sm transition hover:scale-[1.02] disabled:opacity-60"
                  >
                    🔗{" "}
                    {
                      t.copyLink
                    }
                  </button>
                </div>
              </div>

              <div className="flex justify-center">
                <div
                  ref={posterRef}
                  className="relative aspect-[1080/1350] w-full max-w-[560px] overflow-hidden bg-white"
                  style={{
                    containerType:
                      "inline-size",
                  }}
                >
                  <BackgroundLayer
                    background={
                      background
                    }
                  />

                  {selectedTemplate ===
                    "red-campaign" && (
                    <RedCampaignPoster
                      {...posterProps}
                    />
                  )}

                  {selectedTemplate ===
                    "professional" && (
                    <ProfessionalPoster
                      {...posterProps}
                    />
                  )}

                  {selectedTemplate ===
                    "meeting" && (
                    <MeetingPoster
                      {...posterProps}
                    />
                  )}

                  {selectedTemplate ===
                    "social" && (
                    <SocialPoster
                      {...posterProps}
                    />
                  )}

                  {selectedTemplate ===
                    "youth" && (
                    <YouthPoster
                      {...posterProps}
                    />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}