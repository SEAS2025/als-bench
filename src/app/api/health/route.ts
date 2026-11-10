import { NextResponse } from "next/server";
import { probeHardware } from "@/lib/hardware-probe";
import { getSnapshotPath, snapshotExists } from "@/lib/snapshot";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const hardware = probeHardware();
  const path = getSnapshotPath();
  const present = await snapshotExists(path);

  return NextResponse.json({
    status: "ok",
    hostname: hardware.hostname,
    port: hardware.port,
    bind: hardware.bind,
    snapshot: {
      present,
      path,
    },
  });
}
