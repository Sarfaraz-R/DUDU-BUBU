import { appendFile, mkdir, readFile } from "node:fs/promises";
import path from "node:path";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

type Wish = { name: string; message: string; createdAt: string };

const wishesFile = path.join(process.cwd(), "data", "wishes.jsonl");
const defaultWishRecipient = "sarfrazchowdri07@gmail.com";

async function sendWishNotification(wish: Wish) {
  const apiKey = process.env.RESEND_API_KEY;
  const from = process.env.WISH_EMAIL_FROM;
  const to = process.env.WISH_EMAIL_TO ?? defaultWishRecipient;
  if (!apiKey || !from) {
    return {
      emailSent: false,
      emailError: "Your message was saved, but email delivery is not configured yet.",
    };
  }

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from,
        to: [to],
        subject: `A little message from ${wish.name}`,
        text: `${wish.name} sent you a message:\n\n${wish.message}\n\nReceived ${wish.createdAt}`,
      }),
    });

    if (!response.ok) {
      return {
        emailSent: false,
        emailError: "Your message was saved, but the notification email could not be sent. Check the email settings.",
      };
    }

    return { emailSent: true };
  } catch {
    return {
      emailSent: false,
      emailError: "Your message was saved, but the email provider could not be reached.",
    };
  }
}

export async function GET() {
  try {
    const contents = await readFile(wishesFile, "utf8").catch((error: NodeJS.ErrnoException) => {
      if (error.code === "ENOENT") return "";
      throw error;
    });
    const wishes = contents
      .split("\n")
      .filter(Boolean)
      .map((line) => JSON.parse(line) as Wish);
    return NextResponse.json({ wishes });
  } catch {
    return NextResponse.json({ error: "Wishes could not be loaded." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Please send a valid wish." }, { status: 400 });
  }

  if (!body || typeof body !== "object" || !("name" in body) || !("message" in body)) {
    return NextResponse.json({ error: "Please include your name and message." }, { status: 400 });
  }

  const { name, message } = body as Record<string, unknown>;
  if (typeof name !== "string" || typeof message !== "string") {
    return NextResponse.json({ error: "Name and message must be text." }, { status: 400 });
  }

  const wish = { name: name.trim(), message: message.trim(), createdAt: new Date().toISOString() };
  if (!wish.name || wish.name.length > 60 || !wish.message || wish.message.length > 500) {
    return NextResponse.json({ error: "Please check your name and message length." }, { status: 400 });
  }

  try {
    await mkdir(path.dirname(wishesFile), { recursive: true });
    await appendFile(wishesFile, `${JSON.stringify(wish)}\n`, "utf8");
  } catch {
    return NextResponse.json({ error: "Your wish could not be saved. Please try again." }, { status: 500 });
  }

  const notification = await sendWishNotification(wish);
  return NextResponse.json({ wish, ...notification }, { status: 201 });
}
