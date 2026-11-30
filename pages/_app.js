import KeyboardViewport from "@/V1.1/components/KeyboardViewport";

import "@/styles/globals.css";
import { Toaster } from "react-hot-toast";

import { useRouter } from "next/router";
import "@/styles/app-fonts.css";
import dynamic from "next/dynamic";

const Layout = dynamic(() => import("@/components/Layout"));
const V11Toaster = dynamic(() => import("@/V1.1/components/Notifications").then(m=>m.V11Toaster), {ssr:false});
const SmartAssistant = dynamic(
  () => import("@/components/SmartAssistant/SmartAssistant"),
  {
    ssr: false,
  },
);

// Font assets are served locally, independent of build-time Google responses.
const plusJakarta = {className:"bundled-jakarta"};

export default function App({ Component, pageProps }) {
  const router = useRouter();

  // These are Mytiklink-owned domains.
  // Any other hostname is treated as a customer's custom storefront domain.
  const platformDomains = [
    "mytiklink.com",
    "www.mytiklink.com",
    "mytik.link",
    "www.mytik.link",
    "localhost",
    "127.0.0.1",
  ];

  // window is only available in the browser, so guard it for Next.js rendering.
  const currentHost =
    typeof window !== "undefined" ? window.location.hostname.toLowerCase() : "";

  // Custom domains load through the homepage route,
  // but they should behave like public storefront pages.
  const isCustomDomain =
    currentHost &&
    !platformDomains.includes(currentHost) &&
    !currentHost.endsWith(".vercel.app");

  // Route groups that should not use the main app Layout.
  // These pages either have their own design or are public/customer-facing pages.
  const isRedirectPage = router.pathname.startsWith("/r/");
  const isPageRoute = router.pathname.startsWith("/p/");
  const isPublicStoreRoute = router.pathname.startsWith("/s/");
  const isCourseRoute = router.pathname.startsWith("/course");
  const isDashboardPage = router.pathname.startsWith("/dashboard");
  const isTermsPage = router.pathname === "/terms";
  const isPrivacyPage = router.pathname === "/privacy";
  const isAdminRoute = router.pathname.startsWith("/admin");
  const isHomePage = router.pathname === "/home";
  const isStorePage = router.pathname.startsWith("/store");
  const isBlogPage = router.pathname.startsWith("/blog");
  const showSmartAssistant = isDashboardPage || isStorePage;
  const isV2Route = router.pathname.startsWith("/v2");
  const isV2DashboardRoute = router.pathname.startsWith("/v2.1");

  // The public referral signup URL uses the same standalone shell as V1.1.
  if (isRedirectPage) return <main className={plusJakarta.className}><Component {...pageProps}/></main>;
  const publicV11 = /^\/v1-1\/(?:p|s|store-receipt)\//.test(router.pathname);
  if (router.pathname === "/register" || router.pathname === "/v1-1" || router.pathname.startsWith("/v1-1/")) {
    return <main className={plusJakarta.className} style={{ minHeight: "100dvh", background: "#fff" }}>
      <KeyboardViewport /><Component {...pageProps} />{!isCustomDomain&&!publicV11&&<SmartAssistant hideLauncher />}<V11Toaster />
    </main>;
  }

  if (router.pathname.startsWith("/staff") || router.pathname === "/crm-inbox") {
    return <main className={plusJakarta.className}><Component {...pageProps}/><V11Toaster/></main>;
  }

  // Public pages, dashboards, admin pages, stores, and custom domains
  // should render without the global marketing Layout/menu.
  if (
    router.pathname.startsWith("/made-with/") ||
    isRedirectPage ||
    isPageRoute ||
    isPublicStoreRoute ||
    isCourseRoute ||
    isCustomDomain ||
    isDashboardPage ||
    isTermsPage ||
    isPrivacyPage ||
    isAdminRoute ||
    isHomePage ||
    isStorePage ||
    isBlogPage ||
    isV2Route ||
    isV2DashboardRoute
  ) {
    return (
      <main className={plusJakarta.className}>
        <Component {...pageProps} />

        {showSmartAssistant && <SmartAssistant />}

        {router.pathname.startsWith("/v1-1") ? <V11Toaster/> : <Toaster position="top-center" />}
      </main>
    );
  }

  // Default site pages use the shared Layout.
  return (
    <main className={plusJakarta.className}>
      <Layout>
        <Component {...pageProps} />

        {router.pathname.startsWith("/v1-1") ? <V11Toaster/> : <Toaster position="top-center" />}
      </Layout>
    </main>
  );
}
