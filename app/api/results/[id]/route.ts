import { NextResponse } from "next/server";
import { authorized } from "@/lib/auth";
import { deleteResult } from "@/lib/store";

export async function DELETE(req: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!authorized(req)) return NextResponse.json({ error: "Wrong passcode" }, { status: 401 });
  const { id } = await params;
  const ok = await deleteResult(decodeURIComponent(id));
  return ok ? NextResponse.json({ ok }) : NextResponse.json({ error: "Not found" }, { status: 404 });
}
