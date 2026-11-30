import { NextResponse } from "next/server";
import {
  getStoreTickets,
  createStoreTicket,
  updateStoreTicketStatus,
  DemoSupportTicket,
} from "@/lib/data";
import { requireApiSession } from "@/lib/server-auth";

export async function GET() {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  try {
    const tickets = getStoreTickets();
    return NextResponse.json({
      success: true,
      data: tickets,
      total: tickets.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memuat tiket bantuan." },
      { status: 500 }
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { userName, userContact, category, subject, description } = body;

    if (!description || description.trim() === "") {
      return NextResponse.json(
        { success: false, error: "Uraian kendala / pesan wajib diisi." },
        { status: 400 }
      );
    }

    const newTicket = createStoreTicket({
      userName: userName?.trim() || "Pengguna RoomaKita",
      userContact: userContact?.trim() || "Kontak Belum Terdaftar",
      category: (category as DemoSupportTicket["category"]) || "Lainnya",
      subject: subject?.trim() || "Permintaan Bantuan CS Manusia",
      description: description.trim(),
    });

    return NextResponse.json({
      success: true,
      message: `Tiket #${newTicket.ticketNumber} berhasil dibuat dan dialihkan ke Admin CS Service.`,
      ticket: newTicket,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal membuat tiket bantuan." },
      { status: 500 }
    );
  }
}

export async function PATCH(req: Request) {
  const auth = await requireApiSession(["ADMIN"]);
  if ("error" in auth) return auth.error;
  try {
    const body = await req.json();
    const { ticketId, status } = body;

    if (!ticketId || !status) {
      return NextResponse.json(
        { success: false, error: "ticketId dan status wajib disertakan." },
        { status: 400 }
      );
    }

    const updated = updateStoreTicketStatus(ticketId, status);
    return NextResponse.json({
      success: true,
      message: `Status tiket #${updated.ticketNumber} berhasil diubah menjadi ${status}.`,
      ticket: updated,
    });
  } catch (error: any) {
    return NextResponse.json(
      { success: false, error: error?.message || "Gagal memperbarui status tiket." },
      { status: 500 }
    );
  }
}
