import { NextRequest } from "next/server";
import { getUserByEmail, createUser } from "@/lib/auth-db";

export async function POST(req: NextRequest) {
  try {
    const { email, name, password } = await req.json() as {
      email: string;
      name: string;
      password: string;
    };

    if (!email || !name || !password) {
      return Response.json({ error: "All fields are required." }, { status: 400 });
    }
    if (password.length < 8) {
      return Response.json({ error: "Password must be at least 8 characters." }, { status: 400 });
    }

    const existing = await getUserByEmail(email);
    if (existing) {
      return Response.json({ error: "An account with that email already exists." }, { status: 409 });
    }

    const user = await createUser(email, name, password);
    return Response.json({ id: user.id, email: user.email, name: user.name }, { status: 201 });
  } catch (err) {
    console.error("Register error:", err);
    return Response.json({ error: "Registration failed. Please try again." }, { status: 500 });
  }
}
