import { NextRequest, NextResponse } from "next/server";
import { ConvexHttpClient } from "convex/browser";
import { api } from "../../../../convex/_generated/api";
import { Id } from "../../../../convex/_generated/dataModel";

const convex = new ConvexHttpClient(process.env.NEXT_PUBLIC_CONVEX_URL!);

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ linkId: string }> }
) {
  try {
    const { linkId } = await params;
    const url = await convex.mutation(api.clicks.record, {
      linkId: linkId as Id<"links">,
    });
    return NextResponse.redirect(url);
  } catch {
    return NextResponse.redirect(new URL("/", _req.url));
  }
}
