import { NextResponse, type NextRequest } from "next/server";
import { getCaseStudy } from "@/data/case-studies";

/**
 * With Cache Components the page streams, so calling notFound() there is too late
 * to change the 200 status. Unknown ids are sent to an unmatched path instead,
 * which renders not-found.tsx with a real 404.
 */
export function proxy(request: NextRequest) {
  const id = request.nextUrl.pathname.split("/")[2] ?? "";
  if (getCaseStudy(id)) return NextResponse.next();
  return NextResponse.rewrite(new URL("/case-studies/not-found/404", request.url));
}

export const config = { matcher: "/case-studies/:id" };
