import { Fragment, useState } from "react";
import { REVIEWS } from "../lib/content.js";

function Stars({ n }) {
  return (
    <>
      {"★".repeat(n)}
      <i className="off">{"★".repeat(5 - n)}</i>
    </>
  );
}

/* Client reviews. Posted reviews are kept in memory for this page view only, so every reload starts again. */
export default function Reviews() {
  const [reviews, setReviews] = useState(REVIEWS);
  const [name, setName] = useState("");
  const [text, setText] = useState("");
  const [rating, setRating] = useState(5);
  const [note, setNote] = useState("");
  /* Goes up after each post, so the newest review plays its entrance animation */
  const [posted, setPosted] = useState(0);

  const avg = reviews.length ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length : 0;

  /* The list is repeated until it is tall enough to fill the window, then scrolled in a loop */
  let half = [];
  while (reviews.length && half.length < 4) half = half.concat(reviews);

  function post(e) {
    e.preventDefault();
    const body = text.trim();
    if (!body) {
      setNote("Please write your experience before posting.");
      return;
    }
    setReviews((list) => [{ name: name.trim() || "Anonymous", text: body, rating }, ...list]);
    setPosted((n) => n + 1);
    setName("");
    setText("");
    setRating(5);
    setNote("Thank You For Your Value Feedback");
  }

  return (
    <section id="reviews">
      <div className="wrap rw">
        <div className="rv">
          <span className="tag">CLIENT RATING ✦</span>
          <h2>
            Client <span className="pk">Feedback</span>
          </h2>
          <div className="score">
            <b>{reviews.length ? avg.toFixed(1) : "—"}</b>
            <span className="stars">
              <Stars n={reviews.length ? Math.round(avg) : 0} />
            </span>
          </div>

          <div className={`rl${reviews.length ? "" : " is-empty"}`}>
            {reviews.length === 0 ? (
              <div className="rc empty-review">
                <p>No reviews yet. Be the first to share your experience!</p>
              </div>
            ) : (
              <div className="rl-track" style={{ "--dur": `${half.length * 6}s` }}>
                {[0, 1].map((copy) => (
                  <Fragment key={copy}>
                    {half.map((r, i) => (
                      <div key={`${posted}-${i}`} className={`rc${posted > 0 && i === 0 ? " fresh" : ""}`}>
                        <div className="stars" role="img" aria-label={`${r.rating} out of 5 stars`}>
                          <Stars n={r.rating} />
                        </div>
                        <p>{r.text}</p>
                        <b>{r.name}</b>
                      </div>
                    ))}
                  </Fragment>
                ))}
              </div>
            )}
          </div>
        </div>

        <form className="fbox rv" style={{ "--d": ".15s" }} onSubmit={post}>
          <h3>Share your experience</h3>
          <input className="inp" placeholder="Your name" maxLength={40} value={name} onChange={(e) => setName(e.target.value)} />

          <div className="rate" aria-label="Rating">
            {[1, 2, 3, 4, 5].map((v) => (
              <button
                key={v}
                type="button"
                className={v <= rating ? "on" : undefined}
                aria-label={`${v} star${v > 1 ? "s" : ""}`}
                onClick={() => setRating(v)}
              >
                ★
              </button>
            ))}
          </div>

          <textarea
            className="inp"
            rows={4}
            placeholder="Share your experience"
            maxLength={400}
            value={text}
            onChange={(e) => setText(e.target.value)}
          />

          <button className="btn" type="submit">
            Post Review
          </button>
          <p className="note" role="status">
            {note}
          </p>
        </form>
      </div>
    </section>
  );
}
