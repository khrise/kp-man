import { SpieltageClient } from "../spieltage-client"
import { validateAccessCode } from "@/app/actions/public"
import { redirect } from "next/navigation"
import type { Metadata } from "next"
import { getSeasonByAccessCode } from "@/lib/db"
import { buildMetadata } from "@/lib/server/page-metadata"

interface TiesPageProps {
  params: Promise<{
    accessCode: string
  }>
}

export async function generateMetadata({ params }: TiesPageProps): Promise<Metadata> {
  const { accessCode } = await params
  const season = await getSeasonByAccessCode(accessCode.toUpperCase())
  return buildMetadata("public", season?.name)
}

export default async function TiesAccessCodePage({ params }: TiesPageProps) {
  const { accessCode } = await params
  
  // Validate the access code
  const result = await validateAccessCode(accessCode.toUpperCase())
  
  if (!result.valid || !result.seasonId) {
    // Redirect to home with error
    redirect("/?error=invalid")
  }

  
  
  return <SpieltageClient 
    accessCode={accessCode.toUpperCase()} seasonId={result.seasonId}  />
}