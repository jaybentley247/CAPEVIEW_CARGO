import { useEffect, useState } from "react";
import { adminFetch } from "./api";

// Dashboard form for the number behind the site's WhatsApp button.
export default function WhatsAppSettings() {
  const [number, setNumber] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null); // { ok, text }

  useEffect(() => {
    adminFetch("/api/settings")
      .then(async (res) => {
        if (!res.ok) throw new Error();
        const data = await res.json();
        setNumber(data.whatsappNumber ? `+${data.whatsappNumber}` : "");
        setLoaded(true);
      })
      .catch(() =>
        setMessage({ ok: false, text: "Couldn't load the current number. Refresh to try again." }),
      );
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    try {
      const res = await adminFetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ whatsappNumber: number }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error || "Couldn't save the number");
      setNumber(data.whatsappNumber ? `+${data.whatsappNumber}` : "");
      setMessage({
        ok: true,
        text: data.whatsappNumber ? "Saved." : "Saved. The WhatsApp button is now hidden.",
      });
    } catch (err) {
      setMessage({ ok: false, text: err.message });
    }
    setSaving(false);
  };

  return (
    <form className="ad-card" style={{ padding: 24, maxWidth: 520 }} onSubmit={save}>
      <div className="ad-form-title">WhatsApp Button</div>
      <div className="ad-form-field">
        <label className="ad-form-label" htmlFor="whatsapp-number">
          WhatsApp number (with country code)
        </label>
        <input
          id="whatsapp-number"
          className="input"
          type="tel"
          placeholder="+1 862 292 0271"
          value={number}
          onChange={(e) => setNumber(e.target.value)}
          disabled={!loaded}
        />
      </div>
      <p style={{ fontSize: 13, color: "var(--text-3)", marginBottom: 16 }}>
        Leave it empty to hide the button from the website.
      </p>
      {message && (
        <p role="status" style={{ marginBottom: 16, fontWeight: 600, color: message.ok ? "var(--success)" : "var(--danger)" }}>
          {message.text}
        </p>
      )}
      <button type="submit" className="btn btn-primary" disabled={!loaded || saving}>
        {saving ? "Saving..." : "Save Number"}
      </button>
    </form>
  );
}
