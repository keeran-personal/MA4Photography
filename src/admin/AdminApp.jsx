import { useCallback, useEffect, useState } from "react";
import "../styles/admin.css";
import { api } from "../lib/api.js";
import { LOGO } from "../lib/format.js";
import { SLOTS, SLOT_BY_KEY } from "../lib/content.js";
import CategoryPage from "./CategoryPage.jsx";
import CategoryRow from "./CategoryRow.jsx";
import PasskeyField from "./PasskeyField.jsx";
import PasskeyForm from "./PasskeyForm.jsx";

const SESSION_ENDED = "Your session has ended. Please log in again.";

/* The category named in the address (#outdoor, #wedding...), or null for the list of all five */
const categoryFromHash = () => {
  const key = window.location.hash.slice(1);
  return SLOT_BY_KEY[key] ? key : null;
};

/* The admin panel: log in with the passkey, then open a category to add or delete its photos and videos */
export default function AdminApp() {
  const [view, setView] = useState("loading"); // loading | login | dashboard
  const [usingDefault, setUsingDefault] = useState(false);
  const [media, setMedia] = useState(null); // the admin listing, once loaded
  const [passkey, setPasskey] = useState("");
  const [loginNote, setLoginNote] = useState("");
  const [dashNote, setDashNote] = useState("");
  const [checking, setChecking] = useState(false);
  const [openKey, setOpenKey] = useState(categoryFromHash);

  /* The address decides which category is open, so the browser's Back button and bookmarks work */
  useEffect(() => {
    const onHash = () => {
      setOpenKey(categoryFromHash());
      window.scrollTo(0, 0);
    };
    window.addEventListener("hashchange", onHash);
    return () => window.removeEventListener("hashchange", onHash);
  }, []);

  useEffect(() => {
    document.title = "Admin Panel · MA4 Photography";
    const robots = document.createElement("meta");
    robots.name = "robots";
    robots.content = "noindex, nofollow";
    document.head.appendChild(robots);
    return () => {
      robots.remove();
      document.title = "MA4 Photography";
    };
  }, []);

  /* Any session-ended answer from local storage sends the owner back to the login screen */
  const endSession = useCallback(() => {
    setMedia(null);
    setView("login");
    setLoginNote(SESSION_ENDED);
  }, []);

  const loadMedia = useCallback(async () => {
    try {
      setMedia(await api("/api/admin/media"));
      setDashNote("");
    } catch (err) {
      if (err.status === 401) endSession();
      else setDashNote(err.message);
    }
  }, [endSession]);

  /* On opening the page: is the owner already logged in? */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const session = await api("/api/admin/session");
        if (cancelled) return;
        if (session.authed) {
          setUsingDefault(session.usingDefault);
          setView("dashboard");
          loadMedia();
        } else {
          setView("login");
        }
      } catch (err) {
        if (cancelled) return;
        setView("login");
        setLoginNote(err.message);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [loadMedia]);

  async function login(e) {
    e.preventDefault();
    if (!passkey) {
      setLoginNote("Enter the passkey.");
      return;
    }
    setChecking(true);
    setLoginNote("Checking…");
    try {
      await api("/api/admin/login", { method: "POST", json: { passkey } });
      setPasskey("");
      setLoginNote("");
      const session = await api("/api/admin/session");
      setUsingDefault(session.usingDefault);
      setView("dashboard");
      await loadMedia();
    } catch (err) {
      setLoginNote(err.message);
    } finally {
      setChecking(false);
    }
  }

  async function logout() {
    try {
      await api("/api/admin/logout", { method: "POST" });
    } catch {
      /* the session is ended locally */
    }
    setMedia(null);
    setView("login");
    setLoginNote("You have logged out.");
  }

  const openSlot = openKey ? SLOT_BY_KEY[openKey] : null;
  const itemsOf = (slot) => (media ? media[slot.key]?.items ?? [] : null);

  return (
    <div className="adm">
      <header className="adm-bar">
        <a className="adm-brand" href="/">
          <span className="adm-logo">
            <img src={LOGO} alt="" />
          </span>
          <span>
            Admin <span className="pk">Panel</span>
          </span>
        </a>
        <div className="adm-bar-r">
          <a className="adm-link" href="/" target="_blank" rel="noopener">
            View website ↗
          </a>
          {view === "dashboard" && (
            <button className="btn lt adm-small" type="button" onClick={logout}>
              Log out
            </button>
          )}
        </div>
      </header>

      <main className="adm-main">
        {view === "login" && (
          <section className="login-card" aria-labelledby="loginTitle">
            <span className="tag">ADMIN ✦</span>
            <h1 id="loginTitle">
              Enter your <span className="pk">passkey</span>
            </h1>
            <p className="adm-lead">Local gallery manager. Your passkey and files stay in this browser; this is not secure server-side authentication.</p>
            <form className="adm-form" onSubmit={login}>
              <label className="sr-only" htmlFor="passkey">
                Passkey
              </label>
              <PasskeyField
                id="passkey"
                placeholder="Passkey"
                autoComplete="current-password"
                required
                value={passkey}
                onChange={setPasskey}
              />
              <button className="btn" type="submit" disabled={checking}>
                Unlock
              </button>
              <p className="note" role="status" aria-live="polite">
                {loginNote}
              </p>
            </form>
          </section>
        )}

        {view === "dashboard" && openSlot && (
          <CategoryPage
            key={openSlot.key}
            slot={openSlot}
            items={itemsOf(openSlot)}
            onChanged={loadMedia}
            onSessionEnded={endSession}
          />
        )}

        {view === "dashboard" && !openSlot && (
          <div>
            <div className="adm-head">
              <span className="tag">MEDIA MANAGER ✦</span>
              <h1>
                Website <span className="pk">photos &amp; videos</span>
              </h1>
              <p className="adm-lead">Open a category to add or delete the files shown in its service gallery. Changes appear only in this browser on this domain. Other visitors will not see them. Clearing site data removes your saved files and passkey.</p>
            </div>

            {usingDefault && (
              <div className="warn" role="alert">
                You are still using the default passkey. Change it at the bottom of this page.
              </div>
            )}
            <p className="adm-notice" role="status" aria-live="polite">
              {dashNote}
            </p>

            <div className="cat-list" role="navigation" aria-label="Categories">
              {SLOTS.map((slot) => (
                <CategoryRow key={slot.key} slot={slot} items={itemsOf(slot)} />
              ))}
            </div>

            <section className="pass-card" aria-labelledby="passTitle">
              <h2 id="passTitle">
                Change <span className="pk">passkey</span>
              </h2>
              <p className="adm-lead">Use at least 6 characters. You will need the new passkey the next time you log in.</p>
              <PasskeyForm onSaved={() => setUsingDefault(false)} onSessionEnded={endSession} />
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
