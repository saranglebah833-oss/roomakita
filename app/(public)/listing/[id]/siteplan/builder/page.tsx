import { redirect } from "next/navigation";

// Siteplan tidak lagi sketch/drawing manual (revisi 2026-12-14):
// developer upload foto siteplan + kode unit di /developer/rumah.
export default function SitePlanBuilderPage() {
  redirect("/developer/rumah");
}
