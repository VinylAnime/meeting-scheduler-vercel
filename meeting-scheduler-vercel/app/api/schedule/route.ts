import { NextRequest, NextResponse } from "next/server";

type Attendee = {
  name: string;
  email: string;
  timezone: string;
};

type ScheduleRequest = {
  title: string;
  date: string;
  durationMinutes: number;
  location: string;
  timezone: string;
  preferredWindow: "morning" | "afternoon" | "late";
  description: string;
  attendees: Attendee[];
};

const seededBusyTimes: Record<string, string[]> = {
  "alex@example.com": ["10:00", "13:00", "16:00"],
  "sam@example.com": ["09:00", "11:00", "15:00"],
  "jordan@example.com": ["10:00", "14:00", "16:00"],
};

function timeToMinutes(t: string): number {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function minutesToTime(v: number): string {
  const h = Math.floor(v / 60);
  const m = v % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

function generateSlots(start = "09:00", end = "18:00", interval = 30): string[] {
  const slots: string[] = [];
  for (let current = timeToMinutes(start); current < timeToMinutes(end); current += interval) {
    slots.push(minutesToTime(current));
  }
  return slots;
}

function scoreSlot(start: string, duration: number, preferredWindow: string): number {
  const startMinutes = timeToMinutes(start);
  let score = 100;
  if (preferredWindow === "morning" && startMinutes >= 12 * 60) score -= 20;
  if (preferredWindow === "afternoon" && startMinutes < 12 * 60) score -= 20;
  if (preferredWindow === "late" && startMinutes < 15 * 60) score -= 10;
  if (start === "12:00") score -= 8;
  if (start === "17:00") score -= 6;
  score -= duration > 60 ? 4 : 0;
  return score;
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as ScheduleRequest;

    if (!body.title || !body.date || !body.durationMinutes || !Array.isArray(body.attendees) || body.attendees.length === 0) {
      return NextResponse.json({ error: "Missing required scheduling fields." }, { status: 400 });
    }

    const allSlots = generateSlots();
    const duration = body.durationMinutes;

    const slots = allSlots
      .map((start) => {
        const end = minutesToTime(timeToMinutes(start) + duration);
        if (timeToMinutes(end) > timeToMinutes("18:00")) return null;

        const conflicts = body.attendees.flatMap((attendee) => {
          const busy = seededBusyTimes[attendee.email.toLowerCase()] || [];
          return busy.includes(start) ? [attendee.name] : [];
        });

        if (conflicts.length > 0) {
          return null;
        }

        return {
          start,
          end,
          score: scoreSlot(start, duration, body.preferredWindow),
          reasoning: `No direct seeded conflicts found for ${body.attendees.length} attendee(s).`,
        };
      })
      .filter(Boolean)
      .sort((a, b) => (b!.score - a!.score))
      .slice(0, 6);

    return NextResponse.json({
      slots,
      payload: body,
      webhook: {
        endpoint: "/api/schedule",
        method: "POST",
      },
    });
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }
}
