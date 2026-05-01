"use client";

import { useMemo, useState } from "react";

type Attendee = {
  id: number;
  name: string;
  email: string;
  timezone: string;
};

type Slot = {
  start: string;
  end: string;
  score: number;
  reasoning: string;
};

const timezones = [
  "UTC",
  "America/New_York",
  "America/Chicago",
  "America/Denver",
  "America/Los_Angeles",
  "Europe/London",
  "Europe/Paris",
  "Asia/Tokyo",
];

const seededAttendees: Attendee[] = [
  { id: 1, name: "Alex Rivera", email: "alex@example.com", timezone: "America/New_York" },
  { id: 2, name: "Sam Lee", email: "sam@example.com", timezone: "America/Chicago" },
  { id: 3, name: "Jordan Kim", email: "jordan@example.com", timezone: "America/Los_Angeles" },
];

export default function Page() {
  const [title, setTitle] = useState("Project Planning Sync");
  const [date, setDate] = useState("2026-05-05");
  const [duration, setDuration] = useState("60");
  const [location, setLocation] = useState("Google Meet");
  const [timezone, setTimezone] = useState("America/New_York");
  const [preferredWindow, setPreferredWindow] = useState("afternoon");
  const [description, setDescription] = useState("Discuss owners, blockers, next actions, and timeline risk.");
  const [attendees, setAttendees] = useState<Attendee[]>(seededAttendees);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newTimezone, setNewTimezone] = useState("UTC");
  const [result, setResult] = useState<{ slots: Slot[]; payload: unknown } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const payload = useMemo(() => ({
    title,
    date,
    durationMinutes: Number(duration),
    location,
    timezone,
    preferredWindow,
    description,
    attendees,
  }), [title, date, duration, location, timezone, preferredWindow, description, attendees]);

  async function getSuggestions() {
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/schedule", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Request failed");
      setResult(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something failed");
    } finally {
      setLoading(false);
    }
  }

  function addAttendee() {
    if (!newName.trim() || !newEmail.trim()) return;
    setAttendees((prev) => [
      ...prev,
      {
        id: Date.now(),
        name: newName.trim(),
        email: newEmail.trim().toLowerCase(),
        timezone: newTimezone,
      },
    ]);
    setNewName("");
    setNewEmail("");
    setNewTimezone("UTC");
  }

  function removeAttendee(id: number) {
    setAttendees((prev) => prev.filter((a) => a.id !== id));
  }

  return (
    <main className="page">
      <section className="hero">
        <div className="card pad">
          <h1>Meeting Scheduler with Frontend + Webhook</h1>
          <p className="muted">
            This is a deployable Next.js version for free hosting on Vercel. The frontend calls a real API route at
            <strong> /api/schedule</strong>, so you get UI plus webhook logic in one project.
          </p>
          <div className="badgeRow">
            <span className="badge">Frontend included</span>
            <span className="badge">Webhook/API included</span>
            <span className="badge">Free-host ready</span>
          </div>
        </div>
        <div className="card pad">
          <h2 className="sectionTitle">Deploy Fast</h2>
          <div className="small">1. Upload this project to GitHub.</div>
          <div className="small">2. Import it into Vercel.</div>
          <div className="small">3. Deploy.</div>
          <hr className="sep" />
          <div className="small">No n8n. No extra backend server. No fake mockup.</div>
        </div>
      </section>

      <section className="layout">
        <div className="card pad">
          <h2 className="sectionTitle">Meeting Setup</h2>
          <div className="formGrid">
            <div className="field">
              <label>Meeting title</label>
              <input value={title} onChange={(e) => setTitle(e.target.value)} />
            </div>
            <div className="field">
              <label>Date</label>
              <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="field">
              <label>Duration</label>
              <select value={duration} onChange={(e) => setDuration(e.target.value)}>
                <option value="30">30 minutes</option>
                <option value="45">45 minutes</option>
                <option value="60">60 minutes</option>
                <option value="90">90 minutes</option>
              </select>
            </div>
            <div className="field">
              <label>Preferred window</label>
              <select value={preferredWindow} onChange={(e) => setPreferredWindow(e.target.value)}>
                <option value="morning">Morning</option>
                <option value="afternoon">Afternoon</option>
                <option value="late">Late day</option>
              </select>
            </div>
            <div className="field">
              <label>Timezone</label>
              <select value={timezone} onChange={(e) => setTimezone(e.target.value)}>
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Location</label>
              <input value={location} onChange={(e) => setLocation(e.target.value)} />
            </div>
            <div className="field full">
              <label>Description</label>
              <textarea value={description} onChange={(e) => setDescription(e.target.value)} />
            </div>
          </div>
          <div className="toolbar">
            <button className="primary" onClick={getSuggestions} disabled={loading}>
              {loading ? "Generating..." : "Get time suggestions"}
            </button>
            <button className="secondary" onClick={() => setResult(null)}>Clear result</button>
          </div>
          {error ? <p className="warn small">{error}</p> : null}
        </div>

        <div className="card pad">
          <h2 className="sectionTitle">Attendees</h2>
          <div className="formGrid">
            <div className="field full">
              <label>Name</label>
              <input value={newName} onChange={(e) => setNewName(e.target.value)} placeholder="Taylor Smith" />
            </div>
            <div className="field full">
              <label>Email</label>
              <input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} placeholder="taylor@example.com" />
            </div>
            <div className="field full">
              <label>Timezone</label>
              <select value={newTimezone} onChange={(e) => setNewTimezone(e.target.value)}>
                {timezones.map((tz) => (
                  <option key={tz} value={tz}>{tz}</option>
                ))}
              </select>
            </div>
          </div>
          <div className="toolbar">
            <button className="primary" onClick={addAttendee}>Add attendee</button>
          </div>
          <hr className="sep" />
          <div className="attendees">
            {attendees.map((attendee) => (
              <div className="attendee" key={attendee.id}>
                <div className="attendeeMeta">
                  <strong>{attendee.name}</strong>
                  <span className="small">{attendee.email}</span>
                  <span className="pill">{attendee.timezone}</span>
                </div>
                <button className="danger" onClick={() => removeAttendee(attendee.id)}>Remove</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="layout" style={{ marginTop: 20 }}>
        <div className="card pad">
          <h2 className="sectionTitle">Top Suggested Slots</h2>
          {!result ? (
            <p className="muted">Run the scheduler to see ranked meeting times.</p>
          ) : (
            <div className="slotList">
              {result.slots.map((slot) => (
                <div className="slot" key={`${slot.start}-${slot.end}`}>
                  <div className="slotRow">
                    <div>
                      <div className="slotTitle">{slot.start} - {slot.end}</div>
                      <div className="small">{slot.reasoning}</div>
                    </div>
                    <span className="pill">Score {slot.score}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="card pad">
          <h2 className="sectionTitle">Webhook Payload</h2>
          <pre className="code">{JSON.stringify(payload, null, 2)}</pre>
          {result ? (
            <>
              <hr className="sep" />
              <h3 className="sectionTitle" style={{ fontSize: 18 }}>API Response</h3>
              <pre className="code">{JSON.stringify(result, null, 2)}</pre>
            </>
          ) : null}
        </div>
      </section>
    </main>
  );
}
