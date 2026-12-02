import type React from "react"
import type { Metadata } from "next"
import { buildMetadata } from "@/lib/server/page-metadata"

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata("admin")
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>
}
