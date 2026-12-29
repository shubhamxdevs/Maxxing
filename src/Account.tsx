import { useState, useRef, useEffect } from "react";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Upload,
  Mail,
  LockKeyhole,
  UserRound,
  X,
  CalendarCheck,
  Bookmark,
  CheckCircle2,
  NotebookPen,
  ChevronRight,
  History,
} from "lucide-react";
import { Range } from "./Range";
import { Badge } from "./Home";
import { schema } from "./model.js";
import { sessionChanged, type State, type Lesson } from "./storage";

export function Account() {
  const [signup, switchTo] = useState(false);

  const [email, setEmail] = useState("");
  const [passwordText, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [visible, reveal] = useState(false);
  const [repeatVisible, showRepeat] = useState(false);
  const [reading, setReading] = useState(false);
  const [importError, setImportError] = useState("");
  const mismatch = confirm.length > 0 && confirm !== passwordText;
  const [pending, setPending] = useState(false);
  const [message, showMessage] = useState("");
  const [previous, restore] = useState<State>();
  const form = useRef<HTMLFormElement>(null);
  const input = useRef<HTMLInputElement>(null);
  useEffect(() => {
    document.documentElement.classList.remove("dark");
    document.title = (signup ? "Sign up" : "Sign in") + " · Ascend";
  }, [signup]);
  function toggle() {
    requestAnimationFrame(() => form.current?.querySelector("input")?.focus());
    setPassword("");
    setConfirm("");
    showRepeat(false);
    setImportError("");
    switchTo(!signup);
    reveal(false);
    showMessage("");
    restore(undefined);
  }
  return (
    <main className="asc-login">
      <style>{`
        .asc-login{margin:0;min-height:100svh;display:grid;place-items:center;padding:32px 16px;background:radial-gradient(ellipse at top,#fff1df,transparent 70%),#f7f6f3;color:#242220}
        .asc-login .asc-card{width:min(100%,472px);background:#fff;border:1px solid #e9e3db;border-radius:24px;box-shadow:0 16px 60px #412c1910,0 4px 12px #412c1905;overflow:hidden;min-width:0}
        .asc-login .asc-mast{position:relative;isolation:isolate;display:flex;align-items:center;gap:8px;background:#fff0dc;aspect-ratio:4.25;overflow:hidden;font-size:26px;font-weight:800;letter-spacing:-.055em;color:#35251e;padding-left:7%}
        .asc-login .asc-mast .range{width:106%;height:100%;left:-6%;position:absolute;top:0;z-index:-1}
        .asc-login .asc-content{padding:clamp(23px,4vw,36px)}
        .asc-login h1{font-size:clamp(27px,4vw,33px);letter-spacing:-.046em;font-weight:700}
        .asc-login .asc-content>p{font-size:15px;color:#66625e;line-height:1.5;margin-top:7px}
        .asc-login .asc-content .asc-switch{font-size:14px;text-align:center;margin:23px 0 0;border-top:1px solid #eae7e4;padding-top:20px}
        .asc-login .asc-switch button{color:#a43a12;font-weight:650;text-decoration:underline;text-underline-offset:3px}
        .asc-login .form{display:grid;grid-template-columns:minmax(0,1fr);gap:18px;margin-top:25px}
        .asc-login .form label,.asc-login .secret{display:grid;gap:7px;font-size:14px;font-weight:600;min-width:0}
        .asc-login .entry-field input:not([type=checkbox]){font-size:16px;background:#fff;border-radius:11px;height:48px;min-width:0;width:100%;padding:10px 44px 10px 42px;border:1px solid #d6d4d0;font-weight:400;color:#272522}
        .asc-login .entry-field input:focus{border-color:#bf4c1c;box-shadow:0 0 0 3px #fff0e8;outline:0}
        .asc-login .entry-field .icon{width:44px;height:44px;right:3px}
        .asc-login .form .check{display:flex;flex-direction:row;align-items:center;gap:10px;cursor:pointer;font-weight:450;color:#55514d}
        .asc-login .check input{width:17px;height:17px;accent-color:#b44216}
        .asc-login .form .primary{border:0;color:white;background:#b64013;display:flex;align-items:center;justify-content:center;border-radius:11px;gap:11px;min-height:49px;font-size:16px;font-weight:650}
        .asc-login .form .primary:hover{background:#9d3210}
        .asc-login button:disabled{opacity:.65;cursor:wait}
        .asc-login .form .hint{font-size:13px;font-weight:450;color:#5c5752;line-height:1.4}
        .asc-login .form .good{color:#21623d}
        .asc-login .form .bad{color:#b5261a}
        .asc-login .form .restore{width:100%;font-size:13px;text-align:left}
        .asc-login .form .restore span,.asc-login .form .restore .ml-auto{margin-left:auto}
        .asc-login .form .entry-error{margin:0}
        @media(max-width:520px){.asc-login{padding:16px 12px}.asc-login .asc-card{border-radius:18px}.asc-login .asc-mast{font-size:22px}.asc-login .asc-mast>svg:first-child{width:29px}.asc-login .asc-content{padding:23px 19px}.asc-login .form{gap:16px;margin-top:21px}}
        @media(max-height:800px){.asc-login{padding-block:14px}.asc-login .asc-join .asc-mast{aspect-ratio:6}.asc-login .asc-join .asc-content{padding-block:18px}.asc-login .asc-join .form{gap:12px;margin-top:16px}.asc-login .asc-join .asc-switch{padding-top:12px;margin-top:15px}}
      `}</style>
      <section
        aria-labelledby="asc-title"
        className={"asc-card" + (signup ? " asc-join" : "")}
      >
        <div className="asc-mast">
          <svg
            width="33"
            height="34"
            viewBox="0 0 40 40"
            fill="#d95120"
            aria-hidden="true"
          >
            <path d="M1 33L17 5Q19 1 22 5L26 12L14 33Z" />
            <path d="M19 33L29 16L39 33Z" />
          </svg>
          Ascend
          <Range />
        </div>
        <div className="asc-content">
          <h1 id="asc-title">
            {signup ? "Create your account" : "Welcome back"}
          </h1>
          <p>
            {signup
              ? "Save your lessons, notes and progress."
              : "Sign in to continue studying."}
          </p>
          <form
            ref={form}
            key={String(signup)}
            aria-busy={pending}
            onInput={() => showMessage("")}
            className="form"
            onSubmit={async (e) => {
              e.preventDefault();
              if (pending) return;
              const values = new FormData(e.currentTarget);
              if (signup && !String(values.get("name") ?? "").trim())
                return showMessage("Enter a display name.");
              const password = String(values.get("password"));
              if (signup && password !== values.get("confirm"))
                return showMessage("The passwords don’t match.");
              setPending(true);
              showMessage("");
              try {
                const body = {
                  email: values.get("email"),
                  password,
                  remember: values.has("remember"),
                  ...(signup
                    ? {
                        name: String(values.get("name")).trim(),
                        backup: previous,
                      }
                    : {}),
                };
                const res = await fetch(
                  "/api/auth/" + (signup ? "signup" : "signin"),
                  {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      "X-Ascend": "1",
                    },
                    body: JSON.stringify(body),
                  },
                );
                if (!res.ok) {
                  const response = await res.json().catch(() => null);
                  showMessage(
                    typeof response?.error === "string" && response.error
                      ? response.error
                      : res.status === 429
                        ? "Too many attempts. Please wait a moment and try again."
                        : signup
                          ? "Could not create your account. Please try again."
                          : "Could not sign in. Check your email and password.",
                  );
                  setPending(false);
                  return;
                }
                sessionChanged();
                history.replaceState(
                  null,
                  "",
                  signup && previous ? "#progress" : "#home",
                );
                location.reload();
              } catch {
                showMessage(
                  "Cannot reach Ascend. Check the server and try again.",
                );
                setPending(false);
              }
            }}
          >
            {signup && (
              <label>
                Display name
                <div className="entry-field">
                  <UserRound />
                  <input
                    name="name"
                    placeholder="Your name"
                    required
                    autoComplete="name"
                    maxLength={100}
                  />
                </div>
              </label>
            )}
            <label>
              Email address
              <div className="entry-field">
                <Mail />
                <input
                  type="email"
                  name="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  autoComplete="email"
                  maxLength={254}
                />
              </div>
            </label>

            {(signup ? ["password", "confirm"] : ["password"]).map((field) => {
              const repeat = field === "confirm";
              const shown = repeat ? repeatVisible : visible;
              const label = repeat ? "Confirm password" : "Password";
              return (
                <div className="secret" key={field}>
                  <label htmlFor={field}>{label}</label>
                  <div className="entry-field">
                    <LockKeyhole />
                    <input
                      id={field}
                      name={field}
                      required
                      maxLength={256}
                      minLength={signup ? 15 : 1}
                      type={shown ? "text" : "password"}
                      autoComplete={
                        signup ? "new-password" : "current-password"
                      }
                      placeholder={
                        repeat
                          ? "Repeat your password"
                          : signup
                            ? "Choose a passphrase"
                            : "Enter your password"
                      }
                      value={repeat ? confirm : passwordText}
                      onChange={(e) =>
                        (repeat ? setConfirm : setPassword)(e.target.value)
                      }
                      aria-describedby={signup ? field + "-help" : undefined}
                      aria-invalid={repeat && mismatch}
                    />
                    <button
                      type="button"
                      className="icon"
                      aria-label={
                        (shown ? "Hide " : "Show ") +
                        (repeat ? "confirmation password" : "password")
                      }
                      onClick={() => (repeat ? showRepeat : reveal)(!shown)}
                    >
                      {shown ? <EyeOff /> : <Eye />}
                    </button>
                  </div>
                  {signup && (
                    <small
                      id={field + "-help"}
                      aria-live="polite"
                      className={
                        "hint " +
                        (repeat
                          ? confirm
                            ? mismatch
                              ? "bad"
                              : "good"
                            : ""
                          : passwordText.length >= 15
                            ? "good"
                            : "")
                      }
                      hidden={repeat && !confirm}
                    >
                      {repeat
                        ? confirm
                          ? mismatch
                            ? "Passwords don’t match yet."
                            : "Passwords match."
                          : ""
                        : passwordText.length >= 15
                          ? "✓ Minimum length met"
                          : passwordText.length
                            ? 15 -
                              passwordText.length +
                              " more character" +
                              (passwordText.length === 14 ? "" : "s") +
                              " needed"
                            : "Use at least 15 characters. Try a few unrelated words."}
                    </small>
                  )}
                </div>
              );
            })}
            {signup && (
              <>
                <input
                  type="file"
                  ref={input}
                  hidden
                  accept=".json"
                  aria-label="Choose previous backup"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    e.target.value = "";
                    if (!file) return;
                    setImportError("");
                    if (file.size > 12000000)
                      return setImportError(
                        "Choose a JSON backup under 12 MB.",
                      );
                    setReading(true);
                    showMessage("");
                    setPending(true);
                    try {
                      const json = JSON.parse(await file.text());
                      restore(schema.parse(json.state ?? json));
                    } catch {
                      restore(undefined);
                      setImportError(
                        "Choose a valid Ascend JSON backup, or skip this step.",
                      );
                    } finally {
                      setReading(false);
                      setPending(false);
                    }
                  }}
                />
                <button
                  type="button"
                  className="restore"
                  aria-label={
                    previous
                      ? "Remove imported progress"
                      : "Choose an optional Ascend JSON backup"
                  }
                  disabled={pending}
                  onClick={() =>
                    previous ? restore(undefined) : input.current?.click()
                  }
                >
                  {previous ? (
                    <>
                      <CheckCircle2 />
                      {previous.lessons.length} topics ·{" "}
                      {
                        Object.values(previous.marks).filter((m) => m.done)
                          .length
                      }{" "}
                      completed <X className="ml-auto" />
                    </>
                  ) : (
                    <>
                      <Upload />
                      Import JSON backup{" "}
                      <span className="muted ml-auto">Optional</span>
                    </>
                  )}
                </button>
              </>
            )}
            {importError && (
              <p role="alert" className="entry-error">
                {importError}
              </p>
            )}
            <label className="check">
              <input type="checkbox" name="remember" />
              Keep me signed in for 30 days
            </label>
            {message && (
              <p role="alert" className="entry-error">
                {message}
              </p>
            )}
            <button className="btn primary" disabled={pending}>
              {pending
                ? reading
                  ? "Checking backup…"
                  : signup
                    ? "Creating account…"
                    : "Signing in…"
                : signup
                  ? "Create account"
                  : "Sign in"}
              <ArrowRight />
            </button>
          </form>

          <p className="asc-switch">
            {signup ? "Already have an account? " : "New to Ascend?"}{" "}
            <button type="button" disabled={pending} onClick={toggle}>
              {signup ? "Sign in " : "Create an account"}
            </button>
          </p>
        </div>
      </section>
    </main>
  );
}

function dayLabel(day: string) {
  return new Date(day + "T12:00:00").toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
export function Progress({
  data: s,
  today,
  go,
  open,
  settings,
}: {
  data: State;
  today: string;
  go: (path: string) => void;
  open: (l: Lesson) => void;
  settings: () => void;
}) {
  const { lessons, marks, subjects } = s;
  const [tab, select] = useState("Recent");
  const [all, expand] = useState(false);
  const done = lessons.filter((l) => marks[l.id]?.done);
  const recent = lessons
    .filter((l) => marks[l.id]?.seen)
    .sort((a, b) => marks[b.id].seen! - marks[a.id].seen!);
  const days = Object.keys(s.activity).sort().reverse();
  const history =
    tab === "Recent"
      ? recent
      : tab === "Completed"
        ? done
        : lessons.filter((l) => marks[l.id]?.attempt !== undefined);
  const reviewed = lessons.filter(
    (l) => marks[l.id]?.due && marks[l.id].due! <= today,
  );
  return (
    <div className="progress-page">
      <div className="line flex-wrap">
        <h1>My progress</h1>
        <button className="btn" onClick={settings}>
          <Upload />
          Import backup
        </button>
      </div>
      <p className="muted mt-2">
        You’ve studied on {days.length} {days.length === 1 ? "day" : "days"}.{" "}
        {reviewed.length
          ? reviewed.length + " topics due for revision."
          : "You’re up to date on reviews."}
      </p>
      <div className="metrics">
        <button className="panel" onClick={() => select("Completed")}>
          <CheckCircle2 />
          <b>
            {done.length} / {lessons.length}
          </b>
          Completed
        </button>
        <button className="panel" onClick={() => go("revision")}>
          <CalendarCheck />
          <b>{reviewed.length}</b>Due today
        </button>
        <button className="panel" onClick={() => go("notes")}>
          <NotebookPen />
          <b>{lessons.filter((l) => marks[l.id]?.note).length}</b>Notes
        </button>
        <button className="panel" onClick={() => go("bookmarks")}>
          <Bookmark />
          <b>{lessons.filter((l) => marks[l.id]?.saved).length}</b>Bookmarks
        </button>
      </div>
      <div className="progress-grid">
        <div>
          <div className="progress-tabs">
            {["Recent", "Completed", "Quizzes"].map((t) => (
              <button
                key={t}
                aria-pressed={t === tab}
                onClick={() => select(t)}
              >
                {t}
              </button>
            ))}
          </div>
          <div className="panel rows">
            {history.length ? (
              history.map((l) => {
                const m = marks[l.id];
                const seen = m.seen
                  ? new Date(m.seen).toLocaleDateString("en-GB", {
                      day: "numeric",
                      month: "short",
                      year: "numeric",
                    })
                  : "";
                return (
                  <button
                    key={l.id}
                    className="line practice"
                    onClick={() => open(l)}
                  >
                    <Badge id={l.subject} />
                    <div className="grow">
                      <strong>{l.title}</strong>
                      <small>
                        {tab === "Quizzes"
                          ? m.attempt === l.quiz?.correct
                            ? "Last answer correct"
                            : "Try again"
                          : seen
                            ? "Last opened " + seen
                            : l.group}
                        {m.done ? " · Completed" : ""}
                      </small>
                      {m.due && <small>Review · {dayLabel(m.due)}</small>}
                    </div>
                    <ChevronRight />
                  </button>
                );
              })
            ) : (
              <div className="empty">
                <History />
                <h3>
                  {tab === "Recent"
                    ? "No recently opened topics"
                    : tab === "Completed"
                      ? "No completed topics yet"
                      : "No quiz answers yet"}
                </h3>
                <p>
                  {tab === "Recent"
                    ? "Open a lesson or import your previous backup."
                    : tab === "Quizzes"
                      ? "Answer a quiz to see its latest result here."
                      : "Mark a lesson complete to track it here."}
                </p>
                <button className="btn" onClick={() => go("all")}>
                  Browse topics
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="progress-side">
          <div className="panel">
            <h3>Subject progress</h3>
            {subjects.map((sub) => {
              const topics = lessons.filter((l) => l.subject === sub.id);
              const count = topics.filter((l) => marks[l.id]?.done).length;
              return (
                <button key={sub.id} onClick={() => go(sub.id)}>
                  <span className="line">
                    <span>{sub.name}</span>
                    <small>
                      {count} / {topics.length}
                    </small>
                  </span>
                  <div className="track">
                    <span
                      style={{
                        width: (100 * count) / (topics.length || 1) + "%",
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
          <div className="panel">
            <h3>Daily history</h3>
            <p className="muted text-sm mt-2">
              Quiz answers, completions and reviews
            </p>
            {days.slice(0, all ? undefined : 7).map((day) => (
              <div key={day} className="line mt-3">
                <span>{dayLabel(day)}</span>
                <strong>{s.activity[day]}</strong>
              </div>
            ))}
            {!days.length && (
              <small className="mt-3">
                Your first study action will appear here.
              </small>
            )}
            {days.length > 7 && (
              <button className="back" onClick={() => expand(!all)}>
                {all ? "Show less" : "Show all days"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
