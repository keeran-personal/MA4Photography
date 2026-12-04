import { useEffect, useState } from "react";
import { PACKAGES } from "../lib/content.js";
import { fmtDate, fmtTime, money, todayIso, validPhone, waLink } from "../lib/format.js";
import { useBookDialog } from "../lib/hooks.js";
import { EVENT_BRAND } from "../lib/settings.js";

const EMPTY = { name: "", phone: "", venue: "", date: "", time: "" };
const SUBTITLE = {
  pkgs: "Select a package for your event",
  form: "Enter your details and send them on WhatsApp",
};

/* Booking flow: 1. choose a package  2. name, phone, location, date and time
   3. send on WhatsApp. The details open in a chat, then the thank-you message shows.
   The window opens, turns its pages and shuts like a book. */
export default function BookingModal({ start, onClose }) {
  const [step, setStep] = useState(start.pkg ? "form" : "pkgs");
  const [pkg, setPkg] = useState(start.pkg);
  const [look, setLook] = useState(start.look);
  const [form, setForm] = useState(EMPTY);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(null);
  const { closing, close } = useBookDialog(onClose);

  /* The page behind the window does not scroll while it is open */
  useEffect(() => {
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "";
    };
  }, []);

  const field = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const pickPackage = (p) => {
    setPkg(p);
    setNote("");
    setStep("form");
  };

  const backToPackages = () => {
    setPkg(null);
    setStep("pkgs");
  };

  const bookAnother = () => {
    setForm(EMPTY);
    setPkg(null);
    setLook(null);
    setNote("");
    setDone(null);
    setStep("pkgs");
  };

  function send(e) {
    e.preventDefault();
    const name = form.name.trim();
    const phone = form.phone.trim();
    const venue = form.venue.trim();
    const { date, time } = form;

    if (!name) return setNote("Please enter your name.");
    if (!validPhone(phone)) return setNote("Please enter a valid phone number.");
    if (venue.length < 3) return setNote("Please enter the event location.");
    if (!date || !time) return setNote("Please choose a date and time.");
    if (new Date(`${date}T${time}`) < new Date()) return setNote("Please choose a later date or time.");

    const dateText = fmtDate(date);
    const timeText = fmtTime(time);

    /* Message to the studio. WhatsApp opens with every detail filled in. */
    const studioText = [
      `*New event booking - ${EVENT_BRAND}*`,
      `Package: ${pkg.name} Package (${money(pkg.price)})`,
      ...(look ? [`Look: ${look}`] : []),
      `Client: ${name}`,
      `Phone: ${phone}`,
      `Location: ${venue}`,
      `Date: ${dateText}`,
      `Time: ${timeText}`,
    ].join("\n");

    const link = waLink(studioText);
    window.open(link, "_blank", "noopener");

    setDone({ text: `${pkg.name} Package · ${dateText} at ${timeText}`, link });
    setStep("done");
  }

  return (
    <div
      className={`book-modal${closing ? " closing" : ""}`}
      role="dialog"
      aria-modal="true"
      aria-labelledby="bookTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div className={`book-panel${closing ? " closing" : ""}`}>
        <button className="book-close" type="button" aria-label="Close" onClick={close}>
          ×
        </button>

        {step !== "done" && (
          <div>
            <span className="tag">BOOK YOUR EVENT ✦</span>
            <h3 id="bookTitle">Book Your Event</h3>
            <p className="book-sub">{SUBTITLE[step]}</p>
          </div>
        )}

        {/* Each step is a page. Changing step turns the page, so the key remounts it. */}
        <div className="book-page" key={step}>
          {step === "pkgs" && (
            <div className="bk-pkgs">
              {look && (
                <p className="bk-look">
                  Selected look: <b>{look}</b>
                </p>
              )}
              {PACKAGES.map((p) => (
                <button key={p.key} className="bk-pkg" type="button" onClick={() => pickPackage(p)}>
                  <span className="bk-medal" aria-hidden="true">
                    {p.medal}
                  </span>
                  <span className="bk-txt">
                    <b>{p.name} Package</b>
                    <span className="bk-p">{money(p.price)}</span>
                    <small>{p.summary}</small>
                  </span>
                  <span className="bk-arrow" aria-hidden="true">
                    →
                  </span>
                </button>
              ))}
            </div>
          )}

          {step === "form" && pkg && (
            <form className="bk-form" noValidate onSubmit={send}>
              <button className="bk-back" type="button" onClick={backToPackages}>
                ← Change package
              </button>
              <div className="bk-sel">
                <span className="bk-medal" aria-hidden="true">
                  {pkg.medal}
                </span>
                <span className="bk-txt">
                  <b>{pkg.name} Package</b>
                  <small>
                    {money(pkg.price)}
                    {look ? ` · ${look}` : ""}
                  </small>
                </span>
              </div>
              <input className="inp" placeholder="Your name" maxLength={40} autoComplete="name" value={form.name} onChange={field("name")} />
              <input className="inp" type="tel" placeholder="Phone number" autoComplete="tel" value={form.phone} onChange={field("phone")} />
              <input className="inp" placeholder="Event location (venue or area)" maxLength={120} value={form.venue} onChange={field("venue")} />
              <div className="bk-row">
                <input className="inp" type="date" aria-label="Event date" min={todayIso()} value={form.date} onChange={field("date")} />
                <input className="inp" type="time" aria-label="Event time" value={form.time} onChange={field("time")} />
              </div>
              <button className="btn bk-submit" type="submit">
                Send Booking on WhatsApp
              </button>
              <p className="note" role="status">
                {note}
              </p>
            </form>
          )}

          {step === "done" && done && (
            <div className="bk-done" role="alert">
              <span className="bk-check" aria-hidden="true">
                ✓
              </span>
              <h3>
                Thanks For Visit <span className="pk">MA4 Photography</span>
              </h3>
              <p>{done.text}</p>
              <p className="bk-hint">Your booking details are ready in WhatsApp. Tap Send there to confirm.</p>
              <div className="bk-acts">
                <a className="btn" href={done.link} target="_blank" rel="noopener">
                  Open WhatsApp
                </a>
                <button className="btn lt" type="button" onClick={bookAnother}>
                  Book Another Event
                </button>
                <button className="btn lt" type="button" onClick={close}>
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
