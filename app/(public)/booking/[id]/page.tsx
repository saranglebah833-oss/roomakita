import { redirect } from "next/navigation";

// Booking unit asli lewat alur KPR member; halaman booking dummy lama ditutup.
export default function BookingPage() {
  redirect("/dashboard/kpr");
}
