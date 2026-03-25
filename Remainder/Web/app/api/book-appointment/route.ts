import { NextResponse } from "next/server";
import { z } from "zod";
import { google } from "googleapis";

const payloadSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  reason: z.string().min(1),
  start: z.string().min(1),
  end: z.string().min(1),
});

type MaybeGaxiosError = {
  code?: number | string;
  message?: string;
  response?: { status?: number; data?: unknown };
};

function requireEnv(name: string) {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

function toIsoString(input: string) {
  const d = new Date(input);
  if (Number.isNaN(d.getTime())) throw new Error(`Invalid datetime: ${input}`);
  return d.toISOString();
}

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const payload = payloadSchema.parse(json);

    const startIso = toIsoString(payload.start);
    const endIso = toIsoString(payload.end);

    if (new Date(endIso).getTime() <= new Date(startIso).getTime()) {
      return NextResponse.json(
        { error: "End time must be after start time" },
        { status: 400 }
      );
    }

    const clientEmail = requireEnv("GOOGLE_CLIENT_EMAIL");
    const privateKey = requireEnv("GOOGLE_PRIVATE_KEY").replace(/\\n/g, "\n");
    const calendarId = requireEnv("GOOGLE_CALENDAR_ID");

    const auth = new google.auth.GoogleAuth({
      credentials: {
        client_email: clientEmail,
        private_key: privateKey,
      },
      scopes: ["https://www.googleapis.com/auth/calendar.events"],
    });

    const calendar = google.calendar({ version: "v3", auth });

    const description =
      `Name: ${payload.fullName}\n` +
      `Email: ${payload.email}\n` +
      `Phone: ${payload.phone}\n` +
      `Reason: ${payload.reason}`;

    const event = await calendar.events.insert({
      calendarId,
      requestBody: {
        summary: `Appointment: ${payload.fullName}`,
        start: { dateTime: startIso },
        end: { dateTime: endIso },
        description,
      },
    });

    return NextResponse.json({
      ok: true,
      eventId: event.data.id ?? null,
      htmlLink: event.data.htmlLink ?? null,
    });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json(
        { error: err.issues.map((i) => i.message).join(", ") },
        { status: 400 }
      );
    }

    const e = err as MaybeGaxiosError;
    const status = e?.response?.status;
    const apiMessage =
      typeof e?.response?.data === "object" &&
      e.response?.data &&
      "error" in e.response.data
        ? // googleapis often returns { error: { message, status, ... } }
          String((e.response.data as { error?: { message?: unknown } })?.error?.message ?? "")
        : "";

    if (status === 404) {
      return NextResponse.json(
        {
          error:
            "Calendar not found for this service account. Double-check GOOGLE_CALENDAR_ID and make sure the calendar is shared with the service account email (with 'Make changes to events').",
          details: apiMessage || (e?.message ?? "Not Found"),
        },
        { status: 404 }
      );
    }

    const message = apiMessage || (err instanceof Error ? err.message : "Unknown error");
    return NextResponse.json({ error: message }, { status: status ?? 500 });
  }
}

