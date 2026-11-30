
"use client";

import Link from "next/link";
import Image from "next/image";
import Header from "../components/Header";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { useAppLanguage } from "../components/AppLanguageProvider";

const dashboardTranslations = {
  pa: {
    workspaceLabel: "ਤੁਹਾਡਾ ਕ੍ਰੀਏਟਰ ਵਰਕਸਪੇਸ",
    welcome: "ਜੀ ਆਇਆਂ ਨੂੰ",
    accountStatus: "ਖਾਤੇ ਦੀ ਸਥਿਤੀ",
    proActive: "ਪ੍ਰੋ ਸਰਗਰਮ ਹੈ",
    freeTrial: "ਮੁਫ਼ਤ ਟ੍ਰਾਇਲ",
    trialEnded: "ਟ੍ਰਾਇਲ ਸਮਾਪਤ",
    proActiveDesc: "ਤੁਹਾਡੀ ਪ੍ਰੋ ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਸਰਗਰਮ ਹੈ।",
    trialDaysRemaining: "ਦਿਨ ਤੁਹਾਡੇ ਟ੍ਰਾਇਲ ਵਿੱਚ ਬਾਕੀ ਹਨ।",
    subscribeDesc: "ਪ੍ਰੋ ਦੀ ਵਰਤੋਂ ਜਾਰੀ ਰੱਖਣ ਲਈ ਸਬਸਕ੍ਰਾਈਬ ਕਰੋ।",
    proMembership: "ਪ੍ਰੋ ਮੈਂਬਰਸ਼ਿਪ",
    membershipDesc: "ਮੈਂਬਰਸ਼ਿਪ ਅਤੇ ਯੋਗ ਪ੍ਰੋ ਵਿਸ਼ੇਸ਼ਤਾਵਾਂ।",
    openingCheckout: "ਚੈਕਆਉਟ ਖੁੱਲ੍ਹ ਰਿਹਾ ਹੈ...",
    subscribeToPro: "ਪ੍ਰੋ ਲਈ ਸਬਸਕ੍ਰਾਈਬ ਕਰੋ",
    quickAccess: "ਤੁਰੰਤ ਪਹੁੰਚ",
    quickAccessDesc: "ਅੱਗੇ ਜਾਣ ਲਈ ਚੁਣੋ।",
    myProfile: "ਮੇਰੀ ਪ੍ਰੋਫ਼ਾਈਲ",
    myProfileDesc: "ਆਪਣੀ ਫੋਟੋ, ਨਾਮ ਅਤੇ ਅਹੁਦਾ ਆਪਣੇ ਪੋਸਟਰਾਂ ਲਈ ਇੱਕ ਵਾਰ ਸੇਵ ਕਰੋ।",
    posterTemplates: "ਪੋਸਟਰ ਟੈਂਪਲੇਟ",
    exploreTemplates: "ਉਪਲਬਧ ਟੈਂਪਲੇਟ ਵੇਖੋ",
    politicalDesc: "ਸਿਆਸੀ ਅਤੇ ਤਿਉਹਾਰਾਂ ਦੇ ਪੋਸਟਰ ਬਣਾਓ",
    spsDesc: "ਕਾਰੋਬਾਰ, ਜਨਮਦਿਨ, ਸਮਾਗਮਾਂ ਅਤੇ ਹੋਰ ਮੌਕਿਆਂ ਲਈ ਪੋਸਟਰ",
    adminPanel: "ਐਡਮਿਨ ਪੈਨਲ",
    adminDesc: "ਮਨਜ਼ੂਰਸ਼ੁਦਾ ਐਡਮਿਨ ਟੂਲ ਪ੍ਰਬੰਧਿਤ ਕਰੋ",
    footerTagline: "ਭਾਰਤ ਭਰ ਦੇ ਕ੍ਰੀਏਟਰਾਂ ਲਈ ਬਣਾਇਆ ਗਿਆ",
    subscriptionCreateFailed: "ਸਬਸਕ੍ਰਿਪਸ਼ਨ ਬਣਾਈ ਨਹੀਂ ਜਾ ਸਕੀ",
    razorpayNotLoaded: "Razorpay ਚੈਕਆਉਟ ਲੋਡ ਨਹੀਂ ਹੋਇਆ। ਦੁਬਾਰਾ ਕੋਸ਼ਿਸ਼ ਕਰੋ।",
    paymentVerificationFailed: "ਭੁਗਤਾਨ ਦੀ ਪੁਸ਼ਟੀ ਨਹੀਂ ਹੋ ਸਕੀ।",
    paymentSuccess: "ਭੁਗਤਾਨ ਸਫਲ ਰਿਹਾ। ਤੁਹਾਡੀ ਪ੍ਰੋ ਮੈਂਬਰਸ਼ਿਪ ਸਰਗਰਮ ਹੈ।",
    paymentVerificationPending: "ਭੁਗਤਾਨ ਮਿਲ ਗਿਆ, ਪਰ ਪੁਸ਼ਟੀ ਪੂਰੀ ਨਹੀਂ ਹੋ ਸਕੀ।",
    paymentStartFailed: "ਭੁਗਤਾਨ ਸ਼ੁਰੂ ਨਹੀਂ ਕੀਤਾ ਜਾ ਸਕਿਆ।",
    checkingAccountAccess: "ਖਾਤੇ ਦੀ ਪਹੁੰਚ ਜਾਂਚੀ ਜਾ ਰਹੀ ਹੈ...",
    preparingDashboard: "ਤੁਹਾਡਾ ਡੈਸ਼ਬੋਰਡ ਤਿਆਰ ਕੀਤਾ ਜਾ ਰਿਹਾ ਹੈ",
    heroDescription: "ਇੱਕੋ ਥਾਂ ਤੋਂ ਪੇਸ਼ੇਵਰ ਸਿਆਸੀ ਪੋਸਟਰ ਬਣਾਓ, ਸੋਧੋ ਅਤੇ ਸਾਂਝੇ ਕਰੋ।",
    freeCreatePoster: "ਮੁਫ਼ਤ ਪੋਸਟਰ ਬਣਾਓ",
    politicalPro: "ਸਿਆਸੀ ਪ੍ਰੋ"
  },
  hi: {
    workspaceLabel: "आपका क्रिएटर वर्कस्पेस",
    welcome: "आपका स्वागत है",
    accountStatus: "खाते की स्थिति",
    proActive: "प्रो सक्रिय है",
    freeTrial: "मुफ़्त ट्रायल",
    trialEnded: "ट्रायल समाप्त",
    proActiveDesc: "आपकी प्रो सदस्यता सक्रिय है।",
    trialDaysRemaining: "दिन आपकी ट्रायल अवधि में शेष हैं।",
    subscribeDesc: "प्रो का उपयोग जारी रखने के लिए सदस्यता लें।",
    proMembership: "प्रो सदस्यता",
    membershipDesc: "सदस्यता और पात्र प्रो सुविधाएँ।",
    openingCheckout: "चेकआउट खुल रहा है...",
    subscribeToPro: "प्रो की सदस्यता लें",
    quickAccess: "त्वरित पहुँच",
    quickAccessDesc: "आगे जाने के लिए चुनें।",
    myProfile: "मेरी प्रोफ़ाइल",
    myProfileDesc: "अपने पोस्टरों के लिए अपनी फ़ोटो, नाम और पद एक बार सेव करें।",
    posterTemplates: "पोस्टर टेम्पलेट",
    exploreTemplates: "उपलब्ध टेम्पलेट देखें",
    politicalDesc: "राजनीतिक और त्योहारों के पोस्टर बनाएँ",
    spsDesc: "व्यापार, जन्मदिन, कार्यक्रमों और अन्य अवसरों के पोस्टर",
    adminPanel: "एडमिन पैनल",
    adminDesc: "अनुमत एडमिन टूल प्रबंधित करें",
    footerTagline: "भारत भर के क्रिएटर्स के लिए बनाया गया",
    subscriptionCreateFailed: "सब्सक्रिप्शन नहीं बनाया जा सका",
    razorpayNotLoaded: "Razorpay चेकआउट लोड नहीं हुआ। फिर से कोशिश करें।",
    paymentVerificationFailed: "भुगतान सत्यापन विफल रहा।",
    paymentSuccess: "भुगतान सफल रहा। आपकी प्रो सदस्यता सक्रिय है।",
    paymentVerificationPending: "भुगतान प्राप्त हुआ, लेकिन सत्यापन पूरा नहीं हो सका।",
    paymentStartFailed: "भुगतान शुरू नहीं हो सका।",
    checkingAccountAccess: "खाते की पहुँच जाँची जा रही है...",
    preparingDashboard: "आपका डैशबोर्ड तैयार किया जा रहा है",
    heroDescription: "एक ही जगह से पेशेवर राजनीतिक पोस्टर बनाएँ, कस्टमाइज़ करें और साझा करें।",
    freeCreatePoster: "मुफ़्त पोस्टर बनाएँ",
    politicalPro: "पॉलिटिकल प्रो"
  },
  en: {
    workspaceLabel: "YOUR CREATOR WORKSPACE",
    welcome: "Welcome to",
    accountStatus: "Account status",
    proActive: "Pro Active",
    freeTrial: "Free Trial",
    trialEnded: "Trial Ended",
    proActiveDesc: "Your Pro subscription is active.",
    trialDaysRemaining: "days remaining in your trial.",
    subscribeDesc: "Subscribe to continue with Pro access.",
    proMembership: "Pro membership",
    membershipDesc: "Membership access and eligible Pro features.",
    openingCheckout: "Opening checkout...",
    subscribeToPro: "Subscribe to Pro",
    quickAccess: "Quick access",
    quickAccessDesc: "Choose where you want to go next.",
    myProfile: "My Profile",
    myProfileDesc: "Save your photo, name and designation once for your posters.",
    posterTemplates: "Poster Templates",
    exploreTemplates: "Explore available templates",
    politicalDesc: "Political and festival poster creation",
    spsDesc: "Posters for business, birthdays, events and more",
    adminPanel: "Admin Panel",
    adminDesc: "Manage authorized admin tools",
    footerTagline: "Made for creators across India",
    subscriptionCreateFailed: "Unable to create subscription",
    razorpayNotLoaded: "Razorpay Checkout is not loaded. Please try again.",
    paymentVerificationFailed: "Payment verification failed.",
    paymentSuccess: "Payment successful. Your Pro subscription is now active.",
    paymentVerificationPending: "Payment was received, but verification could not be completed.",
    paymentStartFailed: "Unable to start payment.",
    checkingAccountAccess: "Checking account access...",
    preparingDashboard: "Preparing your dashboard",
    heroDescription: "Create, customize and share professional political posters from one place.",
    freeCreatePoster: "Free Create Poster",
    politicalPro: "Political Pro"
  }
} as const;
export default function Dashboard() {
  const router = useRouter();
  const language = useAppLanguage();
  const t = (key: keyof typeof dashboardTranslations.en) => dashboardTranslations[language][key];
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [trialDaysLeft, setTrialDaysLeft] = useState(0);
  const [subscriptionStatus, setSubscriptionStatus] = useState("trial");
  const [isAdmin, setIsAdmin] = useState(false);
  const [subscribing, setSubscribing] = useState(false);

  useEffect(() => {
    let cancelled = false;

    fetch("/api/admin/access", { cache: "no-store" })
      .then(async (response) => {
        if (!response.ok) return false;
        const result = await response.json();
        return result.authorized === true;
      })
      .then((authorized) => {
        if (!cancelled) setIsAdmin(authorized);
      })
      .catch(() => {
        if (!cancelled) setIsAdmin(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleSubscribe() {
    if (subscribing) return;
    setSubscribing(true);

    try {
      const response = await fetch("/api/razorpay/create-subscription", {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        alert(data.error || t("subscriptionCreateFailed"));
        return;
      }

      const RazorpayCheckout = (window as any).Razorpay;

      if (!RazorpayCheckout) {
        alert(t("razorpayNotLoaded"));
        return;
      }

      const options = {
        key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
        subscription_id: data.id,
        name: "India Political Poster Studio",
        description: "Pro Subscription",
        handler: async function (paymentResponse: any) {
          try {
            const verifyResponse = await fetch(
              "/api/razorpay/verify-payment",
              {
                method: "POST",
                headers: {
                  "Content-Type": "application/json",
                },
                body: JSON.stringify({
                  razorpay_payment_id:
                    paymentResponse.razorpay_payment_id,
                  razorpay_subscription_id:
                    paymentResponse.razorpay_subscription_id,
                  razorpay_signature: paymentResponse.razorpay_signature,
                }),
              }
            );

            const verifyData = await verifyResponse.json();

            if (!verifyResponse.ok) {
              alert(verifyData.error || t("paymentVerificationFailed"));
              return;
            }

            alert(t("paymentSuccess"));
            window.location.reload();
          } catch (error) {
            console.error("Payment verification error:", error);
            alert(
              t("paymentVerificationPending")
            );
          }
        },
        modal: {
          ondismiss: () => setSubscribing(false),
        },
        theme: {
          color: "#b91c1c",
        },
      };

      const razorpay = new RazorpayCheckout(options);
      razorpay.open();
    } catch (error) {
      console.error("Checkout error:", error);
      alert(t("paymentStartFailed"));
    } finally {
      setSubscribing(false);
    }
  }

  useEffect(() => {
    async function checkAccess() {
      const { data } = await supabase.auth.getSession();

      if (!data.session) {
        router.push("/login");
        return;
      }

      const { data: profile, error } = await supabase
        .from("profiles")
        .select("trial_ends_at, subscription_status")
        .eq("id", data.session.user.id)
        .single();

      if (error || !profile) {
        router.push("/login");
        return;
      }

      setSubscriptionStatus(profile.subscription_status);

      if (profile.subscription_status === "active") {
        setTrialDaysLeft(0);
        setCheckingAccess(false);
        return;
      }

      if (profile.subscription_status === "trial") {
        const remainingMs =
          new Date(profile.trial_ends_at).getTime() - Date.now();

        const remainingDays = Math.max(
          0,
          Math.ceil(remainingMs / (1000 * 60 * 60 * 24))
        );

        setTrialDaysLeft(remainingDays);
        setCheckingAccess(false);
        return;
      }

      setTrialDaysLeft(0);
      setCheckingAccess(false);
    }

    checkAccess();
  }, [router]);

  if (checkingAccess) {
    return (
      <main className="flex min-h-[70vh] items-center justify-center bg-gray-50 px-4">
        <div className="w-full max-w-sm rounded-2xl border border-gray-100 bg-white p-7 text-center shadow-lg">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-4 border-red-100 border-t-red-700" />
          <p className="font-semibold text-gray-800">
            {t("checkingAccountAccess")}
          </p>
          <p className="mt-2 text-sm text-gray-500">
            {t("preparingDashboard")}
          </p>
        </div>
      </main>
    );
  }


  return (
    <>
      <Header />

      <main className="min-h-screen bg-gradient-to-b from-slate-100 via-gray-50 to-white px-4 py-7 pb-28 sm:px-6 sm:py-12 sm:pb-28 lg:pb-12">
        <div className="mx-auto w-full max-w-5xl">
          <section className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-gradient-to-br from-[#101D3A] via-[#17294B] to-[#243B63] px-5 py-9 text-white shadow-2xl shadow-slate-900/15 sm:px-10 sm:py-12">
            <div className="pointer-events-none absolute -right-12 -top-16 h-48 w-48 rounded-full bg-orange-400/20 blur-3xl" />

            <div className="relative">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-slate-100">
                <span className="h-2 w-2 rounded-full bg-green-400" />
                {t("workspaceLabel")}
              </div>

              <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight sm:text-4xl lg:text-5xl">
                {t("welcome")}{" "}
                <span className="block text-amber-300">
                  SAFRI POSTER STUDIO
                </span>
              </h1>

              <p className="mt-4 max-w-xl text-sm leading-6 text-slate-200 sm:text-base">
                {t("heroDescription")}
                from one place.
              </p>

              <Link
                href="/create-poster"
                className="mt-7 inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-amber-400 px-5 py-3.5 font-extrabold text-[#101D3A] shadow-lg transition hover:bg-amber-300 active:scale-[0.99] sm:w-auto"
              >
                <span aria-hidden="true">＋</span>
                {t("freeCreatePoster")}
                <span aria-hidden="true">→</span>
              </Link>

              <div className="mt-7 flex h-1 w-28 overflow-hidden rounded-full">
                <span className="flex-1 bg-orange-400" />
                <span className="flex-1 bg-white" />
                <span className="flex-1 bg-green-500" />
              </div>
            </div>
          </section>

          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-emerald-100/80 bg-white p-5 shadow-md shadow-emerald-900/5 transition-shadow hover:shadow-lg sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {t("accountStatus")}
                  </p>

                  <h2 className="mt-2 text-xl font-extrabold text-gray-900">
                    {subscriptionStatus === "active"
                      ? t("proActive")
                      : subscriptionStatus === "trial" && trialDaysLeft > 0
                        ? t("freeTrial")
                        : t("trialEnded")}
                  </h2>

                  <p className="mt-2 text-sm leading-5 text-gray-500">
                    {subscriptionStatus === "active"
                      ? t("proActiveDesc")
                      : subscriptionStatus === "trial" && trialDaysLeft > 0
                        ? `${trialDaysLeft} ${t("trialDaysRemaining")}`
                        : t("subscribeDesc")}
                  </p>
                </div>

                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-green-50 text-xl text-green-700">
                  ✓
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-br from-white via-white to-amber-50/70 p-5 shadow-md shadow-amber-900/5 transition-shadow hover:shadow-lg sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-gray-500">
                    {t("proMembership")}
                  </p>
                  <h2 className="mt-2 text-xl font-extrabold text-gray-900">
                    ₹99 / month
                  </h2>
                  <p className="mt-2 text-sm leading-5 text-gray-500">
                    {t("membershipDesc")}
                  </p>
                </div>

                <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-amber-50 text-xl text-amber-700">
                  ★
                </span>
              </div>

              {subscriptionStatus !== "active" && (
                <button
                  type="button"
                  onClick={handleSubscribe}
                  disabled={subscribing}
                  className="mt-5 flex min-h-11 w-full items-center justify-center rounded-xl bg-red-700 px-4 py-3 font-bold text-white transition hover:bg-red-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {subscribing ? t("openingCheckout") : t("subscribeToPro")}
                </button>
              )}
            </div>
          </section>

          <section className="mt-8">
            <div className="mb-4">
              <h2 className="text-xl font-extrabold text-gray-900 sm:text-2xl">
                {t("quickAccess")}
              </h2>
              <p className="mt-1 text-sm text-gray-500">
                {t("quickAccessDesc")}
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              <Link
                href="/profile"
                className="group flex min-h-32 items-center gap-4 rounded-2xl border border-indigo-100/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-300 hover:shadow-xl hover:shadow-indigo-900/5 sm:p-6"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-lg font-black text-indigo-700">
                  ME
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-gray-900">
                    {t("myProfile")}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    {t("myProfileDesc")}
                  </span>
                </span>
                <span className="text-xl text-gray-400 transition group-hover:translate-x-1">
                  &rarr;
                </span>
              </Link>
              <Link
                href="/templates"
                className="group flex min-h-32 items-center gap-4 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-blue-200 hover:shadow-xl hover:shadow-slate-900/5 sm:p-6"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-blue-50 text-2xl">
                  🖼️
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-gray-900">
                    {t("posterTemplates")}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    {t("exploreTemplates")}
                  </span>
                </span>
                <span className="text-xl text-gray-400 transition group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/political-pro"
                className="group flex min-h-32 items-center gap-4 rounded-2xl border border-amber-200/70 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/5 sm:p-6"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm"><Image src="/sps-logo.png" alt="SPS Studio" width={96} height={96} className="h-full w-full object-contain" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-gray-900">
                    {t("politicalPro")}
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    {t("politicalDesc")}
                  </span>
                </span>
                <span className="text-xl text-gray-400 transition group-hover:translate-x-1">
                  →
                </span>
              </Link>

              <Link
                href="/poster-maker"
                className="group flex min-h-32 items-center gap-4 rounded-2xl border border-amber-200/70 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-amber-400 hover:shadow-xl hover:shadow-amber-900/5 sm:p-6"
              >
                <span className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-sm"><Image src="/sps-logo.png" alt="SPS Studio" width={96} height={96} className="h-full w-full object-contain" /></span>
                <span className="min-w-0 flex-1">
                  <span className="block font-extrabold text-gray-900">
                    SPS Studio
                  </span>
                  <span className="mt-1 block text-sm leading-5 text-gray-500">
                    {t("spsDesc")}
                  </span>
                </span>
                <span className="text-xl text-gray-400 transition group-hover:translate-x-1">
                  →
                </span>
              </Link>
              {isAdmin && (
                <Link
                  href="/admin"
                  className="group flex min-h-32 items-center gap-4 rounded-2xl border border-green-100/80 bg-white p-5 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-green-300 hover:shadow-xl hover:shadow-green-900/5 sm:p-6"
                >
                  <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-green-50 text-2xl">
                    ⚙️
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-extrabold text-gray-900">
                      {t("adminPanel")}
                    </span>
                    <span className="mt-1 block text-sm leading-5 text-gray-500">
                      {t("adminDesc")}
                    </span>
                  </span>
                  <span className="text-xl text-gray-400 transition group-hover:translate-x-1">
                    →
                  </span>
                </Link>
              )}
            </div>
          </section>

          <footer className="pb-4 pt-8 text-center text-xs text-gray-400">
            SAFRI POSTER STUDIO
            <span className="mx-2">•</span>
            {t("footerTagline")}
          </footer>
        </div>
      </main>
    </>
  );
}
