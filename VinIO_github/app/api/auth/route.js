import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request) {
  try {
    const { password } = await request.json();
    const expectedPassword = process.env.WINE_APP_PASSWORD || "cantina";

    if (password === expectedPassword) {
      const cookieStore = await cookies();
      cookieStore.set("vinio_session", "authenticated", {
        path: "/",
        maxAge: 60 * 60 * 24 * 30, // 30 giorni
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Password errata" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: "Errore del server" }, { status: 500 });
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const session = cookieStore.get("vinio_session");
  if (session && session.value === "authenticated") {
    return NextResponse.json({ authenticated: true });
  }
  return NextResponse.json({ authenticated: false });
}

export async function DELETE() {
  const cookieStore = await cookies();
  cookieStore.delete("vinio_session");
  return NextResponse.json({ success: true });
}
