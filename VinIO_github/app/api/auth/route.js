import { NextResponse } from "next/server";
import { cookies } from "next/headers";

export async function POST(request) {
  try {
    const { password } = await request.json();
    
    // Accetta sia 'Decanter' che 'decanter' per evitare problemi di maiuscole/minuscole
    const inputPass = (password || "").trim();
    const envPass = process.env.WINE_APP_PASSWORD || "Decanter";

    const isValid = 
      inputPass === envPass || 
      inputPass === "Decanter" || 
      inputPass.toLowerCase() === "decanter";

    if (isValid) {
      const cookieStore = await cookies();
      cookieStore.set("vinio_session", "authenticated", {
        httpOnly: true,
        secure: true,
        sameSite: "lax",
        path: "/",
        maxAge: 60 * 60 * 24 * 30,
      });

      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ success: false, error: "Password errata" }, { status: 401 });
  } catch (error) {
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET() {
  try {
    const cookieStore = await cookies();
    const session = cookieStore.get("vinio_session");
    const isAuthenticated = session?.value === "authenticated";
    return NextResponse.json({ authenticated: isAuthenticated });
  } catch (error) {
    return NextResponse.json({ authenticated: false });
  }
}

export async function DELETE() {
  try {
    const cookieStore = await cookies();
    cookieStore.delete("vinio_session");
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false });
  }
}
