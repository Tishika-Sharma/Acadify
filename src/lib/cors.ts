import { NextResponse } from "next/server";

export function applyCorsHeaders(response: NextResponse, origin?: string | null): NextResponse {
  const allowedOrigin = process.env.CORS_ORIGIN || origin || "*";
  
  response.headers.set("Access-Control-Allow-Origin", allowedOrigin);
  response.headers.set("Access-Control-Allow-Credentials", "true");
  response.headers.set("Access-Control-Allow-Methods", "GET, POST, PUT, DELETE, OPTIONS");
  response.headers.set("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");

  return response;
}

export function handleCorsPreflight(origin?: string | null): NextResponse {
  const response = new NextResponse(null, { status: 204 });
  return applyCorsHeaders(response, origin);
}
