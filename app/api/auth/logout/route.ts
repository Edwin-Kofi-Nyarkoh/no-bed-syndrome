import { NextResponse } from "next/server";

export async function POST() {
  // Example: clear cookie if using auth cookie
  const response = NextResponse.json({ message: "Logged out successfully" });
  response.cookies.set("token", "", { maxAge: 0, path: "/" });
  return response;
}
