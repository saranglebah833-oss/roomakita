import { NextResponse } from "next/server";
import { listBanners } from "@/lib/content";
export async function GET() {
  const banners = await listBanners({ activeOnly: true });
  return NextResponse.json({ banners: banners.map(({ id, projectId, projectName, headline, imageUrl, ctaLabel }) =>
    ({ id, projectId, projectName, headline, imageUrl, ctaLabel })) });
}
