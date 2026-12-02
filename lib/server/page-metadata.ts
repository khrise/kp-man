import type { Metadata } from "next"
import { headers } from "next/headers"
import { getConfigValue } from "@/lib/config-service"
import type { Locale } from "@/lib/i18n"

export type MetadataArea = "public" | "admin"

export function resolveLocale(requestHeaders: Headers): Locale {
  const cookie = requestHeaders.get("cookie")?.match(/(?:^|;\s*)locale=(de|en)(?:;|$)/)?.[1]
  if (cookie === "de" || cookie === "en") return cookie
  const preferred = requestHeaders.get("accept-language")?.trim().slice(0, 2).toLowerCase()
  return preferred === "en" ? "en" : "de"
}

function texts(area: MetadataArea, locale: Locale, clubName: string, seasonName?: string) {
  if (area === "admin") {
    return locale === "en"
      ? {
          title: `${clubName} – Administration`,
          description: `Administration area for ${clubName}: manage seasons, teams, players and ties.`,
        }
      : {
          title: `${clubName} – Verwaltung`,
          description: `Verwaltungsbereich des ${clubName}: Saisons, Mannschaften, Spieler und Spieltage verwalten.`,
        }
  }
  return locale === "en"
    ? {
        title: seasonName ? `${clubName} – Tie Planning ${seasonName}` : `${clubName} – Tie Planning`,
        description: `Upcoming and past ties, teams and lineups for ${clubName}. Check dates and locations and give your availability.`,
      }
    : {
        title: seasonName ? `${clubName} – Spieltagsplanung ${seasonName}` : `${clubName} – Spieltagsplanung`,
        description: `Spieltage, Mannschaften und Aufstellungen des ${clubName}: Termine ansehen und die eigene Verfügbarkeit melden.`,
      }
}

export async function buildMetadata(area: MetadataArea, seasonName?: string): Promise<Metadata> {
  const [clubName, requestHeaders] = await Promise.all([
    getConfigValue("clubName"),
    headers(),
  ])
  const { title, description } = texts(area, resolveLocale(requestHeaders), clubName, seasonName)
  // Proxies must overwrite forwarded headers with the public request origin.
  const host = (requestHeaders.get("x-forwarded-host") ?? requestHeaders.get("host"))
    ?.split(",")[0].trim()
  if (!host) {
    throw new Error("Cannot generate page metadata without a request host")
  }
  const isLocal = /^(localhost|127\.0\.0\.1|\[::1\])(:\d+)?$/i.test(host)
  const protocol = requestHeaders.get("x-forwarded-proto")?.split(",")[0].trim()
    ?? (isLocal ? "http" : "https")
  if (protocol !== "http" && protocol !== "https") {
    throw new Error("Page metadata requires an HTTP or HTTPS request origin")
  }
  const metadataBase = new URL(`${protocol}://${host}`)
  if (metadataBase.username || metadataBase.password || metadataBase.pathname !== "/"
    || metadataBase.search || metadataBase.hash || host.includes("/")) {
    throw new Error("Invalid request host for page metadata")
  }
  const sharingImage = {
    url: new URL("/icons/social-preview.png", metadataBase).href,
    width: 1200,
    height: 630,
    alt: title,
  }

  return {
    metadataBase,
    title,
    description,
    icons: {
      icon: { url: "/icons/icon.png", type: "image/png", sizes: "160x160" },
      shortcut: "/favicon.ico",
      apple: { url: "/icons/apple-touch-icon.png", sizes: "180x180" },
    },
    openGraph: {
      title,
      description,
      type: "website",
      images: [sharingImage],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [sharingImage],
    },
    other: {
      "apple-mobile-web-app-title": title,
    },
  }
}
