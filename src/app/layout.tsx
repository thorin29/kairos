import { StaleReload } from "@/components/stale-reload";
import { APP_VERSION } from "@/lib/version";
import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { headers, cookies } from "next/headers";
import { redirect } from "next/navigation";
import "./globals.css";
import { AdminLock } from "@/components/admin-lock";
import { Sidebar } from "@/components/sidebar";
import { ContentPad } from "@/components/content-pad";
import { TopDate } from "@/components/top-date";
import { DayRollover } from "@/components/day-rollover";
import { isAdmin, adminPinSet } from "@/lib/session";
import { currentUser } from "@/lib/user-session";
import { hiddenNavHrefs } from "@/lib/personal-scope";
import { deviceMode } from "@/lib/device";
import { getFamilyColor, getFamilyAvatar } from "@/lib/settings";
import { loginRequired, isPublicPath } from "@/lib/gate";
import { formatLong } from "@/lib/dates";
import { getAppearance } from "@/lib/settings";
import { todayISO } from "@/lib/dates";

// Self-hosted so the production build never depends on fetching from Google
// Fonts at build time (a flaky, deploy-blocking network step in CI). Same
// families, weights and CSS variables as before.
const bricolage = localFont({
  src: "./fonts/bricolage-grotesque-variable.woff2",
  weight: "200 800",
  variable: "--font-bricolage",
  display: "swap",
});

const plexSans = localFont({
  src: [
    { path: "./fonts/ibm-plex-sans-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-sans-500.woff2", weight: "500", style: "normal" },
    { path: "./fonts/ibm-plex-sans-600.woff2", weight: "600", style: "normal" },
  ],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = localFont({
  src: [
    { path: "./fonts/ibm-plex-mono-400.woff2", weight: "400", style: "normal" },
    { path: "./fonts/ibm-plex-mono-500.woff2", weight: "500", style: "normal" },
  ],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "καιρός",
  description: "Chores, school, and schedules for the whole house",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

// The layout reads the admin lock state (cookie + DB) on each request.
export const dynamic = "force-dynamic";

export default async function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  const [unlocked, pinSet, me, gate, path, appearance, nonce] = await Promise.all([
    isAdmin(),
    adminPinSet(),
    currentUser(),
    loginRequired(),
    headers().then((h) => h.get("x-pathname") ?? "/"),
    getAppearance(),
    headers().then((h) => h.get("x-nonce") ?? undefined),
  ]);
  const sidebarExpanded = (await cookies()).get("sidebar")?.value === "1";

  // The phone app's Places WebView (v0.762): no chrome, and no web sign-in —
  // proxy.ts has already checked the app's Places cookie for these pages.
  if (path.startsWith("/places/embed")) {
    return (
      <html
        lang="en"
        data-theme={appearance.theme}
        data-bg={appearance.background}
        className={appearance.mode === "dark" ? "dark" : undefined}
        suppressHydrationWarning
      >
        {appearance.mode === "system" && (
          <head>
            <script
              nonce={nonce}
              dangerouslySetInnerHTML={{
                __html:
                  "(function(){var q=window.matchMedia('(prefers-color-scheme: dark)');function a(){document.documentElement.classList.toggle('dark',q.matches)}a();q.addEventListener('change',a)})()",
              }}
            />
          </head>
        )}
        <body
          className={`${bricolage.variable} ${plexSans.variable} ${plexMono.variable} min-h-dvh bg-ground text-ink antialiased`}
        >
          <StaleReload version={APP_VERSION} />
          {children}
        </body>
      </html>
    );
  }

  // When login is required, every page but the public ones needs a session.
  // This is a hard-load backstop; proxy.ts enforces it on every navigation.
  if (gate && !me && !isPublicPath(path)) {
    redirect(`/login?next=${encodeURIComponent(path)}`);
  }

  // Chrome (sidebar, top bar, content padding) is ALWAYS rendered here and
  // decides its own visibility on the client via the live path. Deciding it in
  // this server layout was the bug: the layout doesn't re-render on in-app
  // navigation, so a value computed from the request path froze at the last
  // hard load and the sidebar could stay gone until a manual refresh.
  const hiddenNav = await hiddenNavHrefs();
  const mode = me ? await deviceMode() : "personal";
  const personalHome = me && mode === "personal" ? `/person/${me.id}` : "/";
  const shared = Boolean(me) && mode === "shared";
  const [familyColor, familyAvatar] = shared
    ? await Promise.all([getFamilyColor(), getFamilyAvatar()])
    : ["", null];

  return (
    <html
      lang="en"
      data-theme={appearance.theme}
      data-bg={appearance.background}
      className={appearance.mode === "dark" ? "dark" : undefined}
      // "system" sets the dark class in the browser before paint (below).
      suppressHydrationWarning
    >
      {appearance.mode === "system" && (
        <head>
          {/* Follow the device's light/dark setting, live (v0.710). Carries
              the request's CSP nonce, like Next's own scripts. */}
          <script
            nonce={nonce}
            dangerouslySetInnerHTML={{
              __html:
                "(function(){var q=window.matchMedia('(prefers-color-scheme: dark)');function a(){document.documentElement.classList.toggle('dark',q.matches)}a();q.addEventListener('change',a)})()",
            }}
          />
        </head>
      )}
      <body
        className={`${bricolage.variable} ${plexSans.variable} ${plexMono.variable} min-h-dvh bg-ground text-ink antialiased`}
      >
        <StaleReload version={APP_VERSION} />
        <Sidebar
          initialExpanded={sidebarExpanded}
          hiddenHrefs={hiddenNav}
          dashboardHref={personalHome}
          user={
            me
              ? shared
                ? {
                    id: me.id,
                    name: "Family",
                    color: familyColor,
                    avatarPath: familyAvatar?.path ?? null,
                    avatarPosition: familyAvatar?.position ?? null,
                    family: true,
                    pinSet,
                  }
                : {
                    id: me.id,
                    name: me.displayName ?? me.name,
                    color: me.color,
                    avatarPath: me.avatarPath,
                    avatarPosition: me.avatarPosition,
                  }
              : null
          }
        />

        <TopDate label={formatLong(todayISO())} />
        <DayRollover />

        <ContentPad>{children}</ContentPad>

        <AdminLock unlocked={unlocked} pinSet={pinSet} />
      </body>
    </html>
  );
}
