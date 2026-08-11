import jwt from "jsonwebtoken";
import { cookies } from "next/headers";

const JWT_SECRET = process.env.JWT_SECRET || "acadify_secret_key_jwt_2026_super_secure";

export interface JWTPayload {
  userId: string;
  email: string;
  userType: "school" | "college" | "certification";
}

export function signToken(payload: JWTPayload): string {
  return jwt.sign(payload, JWT_SECRET, { expiresIn: "30d" });
}

export function verifyToken(token: string): JWTPayload | null {
  try {
    return jwt.verify(token, JWT_SECRET) as JWTPayload;
  } catch {
    return null;
  }
}

export async function getSessionUser(): Promise<JWTPayload | null> {
  try {
    const cookieStore = await cookies();
    const token = cookieStore.get("acadify_session")?.value;
    if (!token) return null;
    return verifyToken(token);
  } catch {
    return null;
  }
}
