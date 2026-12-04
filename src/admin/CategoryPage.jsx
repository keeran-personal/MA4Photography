import { useRef, useState } from "react";
import { api, notifyMediaChanged, uploadMedia, MAX_MEDIA_MB } from "../lib/api.js";
import { plural } from "../lib/format.js";
import VideoThumbnail from "./VideoThumbnail.jsx";

const KIND = {
  image: {
    accept: "image/jpeg,image/png,image/webp",
    help: `JPG, PNG or WEBP · up to ${MAX_MEDIA_MB.image} MB each`,
    noun: ["photo", "photos"],
    addLabel: "+ Add photos",
  },
  video: {
    accept: "video/mp4,video/webm,video/quicktime",
    help: `MP4, WEBM or MOV · up to ${MAX_MEDIA_MB.video} MB each`,
    noun: ["video", "videos"],
    addLabel: "+ Add videos",
  },
};

/* One category's own page: the upload row, then its photos or videos. An empty category shows a full-page prompt. */
export default function CategoryPage({ slot, items, onChanged, onSessionEnded }) {
  const kind = KIND[slot.type];
  const isVideo = slot.type === "video";
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [status, setStatus] = useState("");

  async function addFiles(files) {
    setBusy(true);
    let added = 0;
    const problems = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      try {
        await uploadMedia(slot.key, file, (share) =>
          setStatus(`Saving ${i + 1} of ${files.length}: ${file.name} ${share === 1 ? "(saved)" : "(saving to browser…)"}`)
        );
        added += 1;
      } catch (err) {
        if (err.status === 401) {
          onSessionEnded();
          return;
        }
        problems.push(`${file.name}: ${err.message}`);
      }
    }
    setBusy(false);
    setStatus(
      problems.length
        ? `${plural(added, ["file", "files"])} added. Not added: ${problems.join(" ")}`
        : `${plural(added, ["file", "files"])} added to ${slot.label}.`
    );
    if (added) notifyMediaChanged();
    onChanged();
  }

  async function remove(item) {
    if (!window.confirm("Delete this file from this browser? This cannot be undone.")) return;
    setStatus("Deleting…");
    try {
      await api(`/api/admin/media/${encodeURIComponent(item.id)}`, { method: "DELETE" });
      setStatus("Deleted.");
      notifyMediaChanged();
    } catch (err) {
      if (err.status === 401) {
        onSessionEnded();
        return;
      }
      setStatus(err.message);
    }
    onChanged();
  }

  const addButton = (
    <button className="btn adm-add" type="button" disabled={busy} onClick={() => inputRef.current.click()}>
      {kind.addLabel}
    </button>
  );

  return (
    <section className="cat-page" aria-labelledby="catTitle">
      <a className="cat-back" href="#">
        ← All categories
      </a>

      <div className="cat-head">
        <span className="slot-ico" aria-hidden="true">
          {slot.icon}
        </span>
        <div>
          <h1 id="catTitle">
            {slot.label} <span className="pk">{isVideo ? "clips" : "photos"}</span>
          </h1>
          <p className="slot-help">Shows in the {slot.card} gallery</p>
        </div>
      </div>

      {/* Upload row: the add button sits on the same left edge as the grid of files below */}
      <div className="cat-upload">
        <div className="cat-upload-left">
          <span className="slot-count" aria-live="polite">
            {items ? plural(items.length, kind.noun) : ""}
          </span>
          {addButton}
        </div>
        <p className="slot-note">{kind.help}</p>
        <input
          ref={inputRef}
          type="file"
          hidden
          multiple
          accept={kind.accept}
          onChange={(e) => {
            const files = [...e.target.files];
            e.target.value = ""; // lets the same file be picked again later
            if (files.length) addFiles(files);
          }}
        />
      </div>
      <p className="slot-status" role="status" aria-live="polite">
        {status}
      </p>

      {items === null && <p className="slot-empty">Loading…</p>}

      {items !== null && items.length === 0 && (
        <div className="cat-empty">
          <span className="slot-ico cat-empty-ico" aria-hidden="true">
            {slot.icon}
          </span>
          <h2>
            Nothing added <span className="pk">yet</span>
          </h2>
          <p>Add your first {kind.noun[0]} and it appears in the {slot.card} gallery in this browser.</p>
          {addButton}
        </div>
      )}

      {items?.length > 0 && (
        <div className={`thumbs${isVideo ? " is-video" : ""}`}>
          {items.map((item) => (
            <figure key={item.id} className={`thumb${isVideo ? " vid" : ""}${item.missing ? " missing" : ""}`}>
              {item.missing ? (
                <span className="thumb-missing">File missing. Delete it, then add the {kind.noun[0]} again.</span>
              ) : isVideo ? (
                <VideoThumbnail item={item} />
              ) : (
                <img src={item.url} alt="" loading="lazy" />
              )}
              <button className="thumb-del" type="button" aria-label={`Delete ${item.name || kind.noun[0]}`} onClick={() => remove(item)}>
                Delete
              </button>
            </figure>
          ))}
        </div>
      )}
    </section>
  );
}
