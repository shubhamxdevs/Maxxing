import {
  completeProduct,
  families,
  topics,
  tag,
  tagsFor,
} from "./library/topics";
import { useState, useEffect } from "react";
import {
  ArrowRight,
  Check,
  Upload,
  X,
  Plus,
  Trash2,
  ArrowLeft,
  Palette,
  Ruler,
  BriefcaseBusiness,
  Monitor,
  Cloud,
  Eye,
  EyeOff,
  UserRound,
  ChevronDown,
  Mail,
  LockKeyhole,
  Shirt,
  ChevronRight,
  Settings,
  LogOut,
  Heart,
} from "lucide-react";
import {
  demo,
  blank,
  Row,
  kinds,
  Kind,
  slots,
  colors,
  occasions,
  forecasts,
  base,
  findRows,
  money,
  photo,
} from "./model";
import { api, go, imageFile, Pic, useApp } from "./state";
import { Chips, unique, Section } from "./catalog";
const fields: Record<string, string> = {
  name: "First name",
  age: "Age",
  height: "Height (cm)",
  build: "Proportions",
  tone: "Skin tone",
  face: "Face shape",
  size: "Shirt, waist & shoe sizes",
  styles: "Preferred styles",
  budget: "Monthly clothing budget (₹)",
  colors: "Favourite colours",
  job: "Profession",
  lifestyle: "Lifestyle & occasions",
};
const opts: Record<string, string[]> = {
  build: [
    "Broad shoulders",
    "Long torso",
    "Long legs",
    "Fuller waist",
    "Lean",
    "Balanced",
  ],
  tone: ["Light", "Medium", "Deep", "Rich", "Olive"],
  face: ["Round", "Square", "Oval", "Long", "Heart", "Diamond"],
};
const profileTabs = [
  { label: "Style & colours", Icon: Palette },
  { label: "Fit & sizing", Icon: Ruler },
  { label: "Lifestyle", Icon: BriefcaseBusiness },
];
const featuredStyles = [
  ["Smart Casual", "look0"],
  ["Old Money", "look1"],
  ["Streetwear", "look2"],
  ["Formal", "look10"],
  ["Minimalist", "look6"],
  ["Vintage", "look14"],
];
const swatches = [
  "White",
  "Beige",
  "Brown",
  "Olive",
  "Navy",
  "Blue",
  "Grey",
  "Black",
];
const splitChoices = (value: string = "") =>
  value
    .split(",")
    .map((v) => v.trim())
    .filter(Boolean);
const sameChoice = (a: string, b: string) =>
  a.toLowerCase() === b.toLowerCase();

function AccountPanel({
  dirty,
  disabled,
  onBusy,
}: {
  dirty: boolean;
  disabled: boolean;
  onBusy: (active: boolean) => void;
}) {
  const { auth, personal, account } = useApp();
  const [create, join] = useState(false);
  const [visible, reveal] = useState(false);
  const [err, error] = useState("");
  const [sending, send] = useState(false);
  const [expanded, expand] = useState(false);
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const user = auth.user;
  const title = user
    ? personal.prefs.name?.trim() || auth.name || "My account"
    : demo
      ? "Local profile"
      : create
        ? "Create account"
        : "Sign in";
  const blocked = disabled || sending;
  const savedStyles = splitChoices(personal.prefs.styles);
  const savedColours = splitChoices(personal.prefs.colors);
  async function connect(form?: HTMLFormElement) {
    if (blocked) return;
    if (dirty) {
      error("Save or undo your changes in Style profile first.");
      return;
    }
    const v = form ? Object.fromEntries(new FormData(form)) : {};
    if (create && !String(v.name || "").trim()) {
      error("Enter your name.");
      return;
    }
    send(true);
    onBusy(true);
    error("");
    try {
      await api(
        !form ? "auth/signout" : create ? "auth/signup" : "auth/signin",
        form ? { ...v, remember: v.remember === "on" } : {},
        "",
        "POST",
      );
      location.reload();
    } catch (ex) {
      const message = ex instanceof Error ? ex.message : "";
      error(
        message === "Sign in again to continue."
          ? "Incorrect email or password. Please try again."
          : create && message.startsWith("A newer version")
            ? "This email may already be registered. Try signing in."
            : !message || ex instanceof TypeError || ex instanceof DOMException
              ? "Couldn’t reach Ascend. Check your connection and try again."
              : message,
      );
      send(false);
      onBusy(false);
    }
  }
  const guest = !user && !demo;
  return (
    <aside className="sp-box sp-account" aria-label="Account">
      <div className="sp-identity">
        <span className="sp-avatar">
          {user ? title.slice(0, 1).toUpperCase() : <UserRound />}
        </span>
        <div>
          <h2>{title}</h2>
          <p>
            {guest
              ? create
                ? "Save your profile across devices."
                : "Access your wardrobe on any device."
              : user?.email || "Saved in this browser"}
          </p>
        </div>
        {guest && (
          <button
            type="button"
            className="sp-expand"
            aria-label={expanded ? "Collapse sign in" : "Open sign in"}
            aria-expanded={expanded}
            onClick={() => expand(!expanded)}
          >
            <ChevronDown />
          </button>
        )}
      </div>
      {guest ? (
        <form
          className={"sp-login" + (expanded ? " is-open" : "")}
          onSubmit={(e) => {
            e.preventDefault();
            void connect(e.currentTarget);
          }}
          onInput={() => error("")}
          aria-busy={sending}
        >
          {create && (
            <label>
              Full name
              <input
                name="name"
                autoComplete="name"
                placeholder="Your name"
                required
                maxLength={100}
              />
            </label>
          )}
          <label>
            Email address
            <span className="sp-control">
              <Mail />
              <input
                name="email"
                type="email"
                autoComplete="email"
                required
                maxLength={254}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
              />
            </span>
          </label>
          <div className="sp-field">
            <label htmlFor="ascend-profile-password">Password</label>
            <span className="sp-control">
              <LockKeyhole />
              <input
                id="ascend-profile-password"
                type={visible ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                minLength={15}
                maxLength={256}
                name="password"
                autoComplete={create ? "new-password" : "current-password"}
                required
                aria-describedby="sp-length"
                placeholder={
                  create ? "Choose a password" : "Enter your password"
                }
              />
              <button
                type="button"
                aria-label={visible ? "Hide password" : "Show password"}
                onClick={() => reveal(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </span>
            <small id="sp-length">
              {create && password.length >= 15
                ? "✓ Minimum length met"
                : create && password.length
                  ? 15 -
                    password.length +
                    (password.length === 14
                      ? " more character needed"
                      : " more characters needed")
                  : "Minimum 15 characters"}
            </small>
          </div>
          <label className="sp-check">
            <input type="checkbox" name="remember" />
            Keep me signed in for 30 days
          </label>
          <button className="sp-primary" disabled={blocked}>
            {sending ? "Connecting…" : title}
            <ArrowRight />
          </button>
          <div className="sp-join">
            {create ? "Already registered?" : "New to Ascend?"}{" "}
            <button
              type="button"
              className="sp-link"
              disabled={sending}
              onClick={() => {
                join(!create);
                error("");
                setPassword("");
                reveal(false);
              }}
            >
              {create ? "Sign in" : "Create account"}
            </button>
          </div>
          <p className="sp-note">
            Guest preferences stay on this device and are separate from your
            account.
          </p>
        </form>
      ) : (
        <>
          {user && (
            <details>
              <summary>Account details</summary>
              <p>Account ID · {account}</p>
            </details>
          )}
          {(savedStyles.length > 0 || savedColours.length > 0) && (
            <div className="sp-summary">
              <h3>Saved preferences</h3>
              {!!savedStyles.length && <p>{savedStyles.join(" · ")}</p>}
              {!!savedColours.length && (
                <div className="sp-summary-colours">
                  {savedColours.map((colour, i) => {
                    const key = Object.keys(colors).find((item) =>
                      sameChoice(item, colour),
                    );
                    return (
                      <span key={i}>
                        {key && <i style={{ background: colors[key] }} />}
                        {colour}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          )}
          <div className="sp-links">
            <a href="#wardrobe">
              <Shirt />
              My wardrobe{" "}
              <span className="sp-count">{personal.clothes.length}</span>
              <ChevronRight />
            </a>
            <a href="#saved">
              <Heart />
              Saved items{" "}
              <span className="sp-count">{personal.saved.length}</span>
              <ChevronRight />
            </a>
            {auth.admin && (
              <a href="#admin">
                <Settings />
                Content admin
                <ChevronRight />
              </a>
            )}
            {user && (
              <button
                type="button"
                disabled={blocked}
                onClick={() => void connect()}
              >
                <LogOut />
                {sending ? "Signing out…" : "Sign out"}
              </button>
            )}
          </div>
        </>
      )}
      {err && (!err.startsWith("Save or undo") || dirty) && (
        <p className="sp-alert" role="alert">
          {err}
        </p>
      )}
    </aside>
  );
}

export function Profile() {
  const { auth, personal, change, busy, pending, saveError, retry } = useApp();
  const [prefs, setPrefs] = useState(personal.prefs);
  const [tab, setTab] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [submitted, submit] = useState(false);
  const [message, setMessage] = useState("");
  const [more, setMore] = useState<Record<string, boolean>>({});
  const [custom, setCustom] = useState<Record<string, string>>({});
  const dirty =
    Object.keys(prefs).some(
      (key) => (prefs[key] || "") !== (personal.prefs[key] || ""),
    ) || Object.values(custom).some((v) => v.trim());
  const locked = connecting || busy || pending;
  useEffect(() => {
    if (!dirty) return;
    function beforeLeave(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    function onLink(event: MouseEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.metaKey ||
        event.shiftKey ||
        event.altKey ||
        event.button !== 0
      )
        return;
      const link =
        event.target instanceof Element
          ? event.target.closest('a[href^="#"]')
          : null;
      if (!link || link.getAttribute("href") === location.hash) return;
      if (!window.confirm("Leave without saving your profile changes?")) {
        event.preventDefault();
        event.stopPropagation();
      }
    }
    window.addEventListener("beforeunload", beforeLeave);
    document.addEventListener("click", onLink, true);
    return () => {
      window.removeEventListener("beforeunload", beforeLeave);
      document.removeEventListener("click", onLink, true);
    };
  }, [dirty]);
  function switchSection(index: number) {
    setTab(index);
    setMessage("");
  }
  const update = (key: string, value: string) => {
    setMessage("");
    submit(false);
    setPrefs((old) => ({ ...old, [key]: value }));
  };
  const selected = (key: string, value: string) =>
    splitChoices(prefs[key]).some((v) => sameChoice(v, value));
  function toggle(key: string, value: string) {
    const items = splitChoices(prefs[key]);
    const next = (
      selected(key, value)
        ? items.filter((v) => !sameChoice(v, value))
        : [...items, value]
    ).join(", ");
    if (next.length > 180) {
      setMessage("Remove a choice before adding another.");
      return;
    }
    update(key, next);
  }
  function combine(key: string) {
    const next = splitChoices(prefs[key]);
    for (const item of splitChoices(custom[key])) {
      if (!next.some((v) => sameChoice(item, v))) next.push(item);
    }
    return next.join(", ");
  }
  function add(key: string) {
    const next = combine(key);
    if (next.length > 180) {
      setMessage("Shorten this list to 180 characters.");
      return;
    }
    update(key, next);
    setCustom({ ...custom, [key]: "" });
  }
  function save() {
    const next = { ...prefs };
    for (const key of Object.keys(custom)) {
      if (!custom[key].trim()) continue;
      next[key] = combine(key);
      if (next[key].length > 180) {
        setTab(key === "lifestyle" ? 2 : 0);
        setMore((current) => ({ ...current, [key]: true }));
        setMessage(
          "Shorten the list for " +
            fields[key].toLowerCase() +
            " to 180 characters.",
        );
        return;
      }
    }
    if (change({ prefs: next })) {
      setPrefs(next);
      setCustom({});
      submit(true);
      setMessage("");
    }
  }
  function field(key: string, placeholder = "", options = opts[key]) {
    const numeric = ["age", "height", "budget"].includes(key);
    return (
      <label key={key}>
        {fields[key]}
        {options ? (
          <select
            value={prefs[key] || ""}
            onChange={(e) => update(key, e.target.value)}
          >
            <option value="">Prefer not to say</option>
            {prefs[key] && !options.includes(prefs[key]) && (
              <option>{prefs[key]}</option>
            )}
            {options.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        ) : (
          <input
            type={numeric ? "number" : "text"}
            onInvalid={(e) => {
              setTab(key === "height" ? 1 : 2);
              const element = e.currentTarget;
              requestAnimationFrame(() => element.focus());
            }}
            min={numeric ? 1 : undefined}
            step={key === "age" ? 1 : "any"}
            maxLength={120}
            value={prefs[key] || ""}
            placeholder={placeholder}
            onChange={(e) => update(key, e.target.value)}
          />
        )}
      </label>
    );
  }
  function moreButton(key: string, label: string) {
    return (
      <button
        type="button"
        className="sp-more"
        aria-expanded={!!more[key]}
        onClick={() => setMore({ ...more, [key]: !more[key] })}
      >
        {more[key] ? "Show less" : label}
        <ChevronDown />
      </button>
    );
  }
  function extras(
    key: string,
    common: string[],
    suggestions: string[],
    hint: string,
  ) {
    const values = splitChoices(prefs[key]);
    const choices = [
      ...(more[key] || key === "lifestyle" ? suggestions : []),
      ...values,
    ].filter(
      (v, i, all) =>
        !common.some((c) => sameChoice(v, c)) &&
        all.findIndex((c) => sameChoice(c, v)) === i,
    );
    return (
      <>
        {!!choices.length && (
          <div className="sp-pills">
            {choices.map((value) => (
              <button
                type="button"
                key={value}
                aria-pressed={selected(key, value)}
                onClick={() => toggle(key, value)}
              >
                {key === "colors" && colors[value] && (
                  <i style={{ background: colors[value] }} />
                )}
                {value}
                {selected(key, value) && <X />}
              </button>
            ))}
          </div>
        )}
        {more[key] && (
          <div className="sp-add">
            <input
              aria-label={"Other " + fields[key].toLowerCase()}
              placeholder={hint}
              value={custom[key] || ""}
              maxLength={120}
              onChange={(e) => {
                setCustom({ ...custom, [key]: e.target.value });
                setMessage("");
                submit(false);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  add(key);
                }
              }}
            />
            <button
              type="button"
              onClick={() => add(key)}
              disabled={!custom[key]?.trim()}
            >
              Add
            </button>
          </div>
        )}
      </>
    );
  }
  const local = !auth.user;
  return (
    <div className="sp-page">
      <style>{profileStyles}</style>
      <div className="sp-heading">
        <div>
          <h1>Style profile</h1>
          <p>
            Pick the looks and colours you like to personalise your
            recommendations.
          </p>
        </div>
        <span className="sp-badge">
          {local ? <Monitor /> : <Cloud />}
          {local ? (demo ? "Local preview" : "Guest profile") : "My account"}
        </span>
      </div>
      <div className="sp-layout">
        <AccountPanel
          dirty={dirty}
          disabled={busy || pending || saveError}
          onBusy={setConnecting}
        />
        <form
          className="sp-box sp-profile"
          onSubmit={(e) => {
            e.preventDefault();
            if (!locked && dirty) save();
          }}
        >
          <div className="sp-tabs" role="group" aria-label="Profile sections">
            {profileTabs.map(({ label, Icon }, i) => (
              <button
                key={label}
                type="button"
                aria-pressed={tab === i}
                onClick={() => switchSection(i)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </div>
          <fieldset
            disabled={locked}
            className="sp-body"
            aria-label={profileTabs[tab].label}
          >
            <div hidden={tab !== 0}>
              <div className="sp-row">
                <h2>Preferred styles</h2>
                {moreButton("styles", "More styles")}
              </div>
              <p>Choose as many as you like.</p>
              <div className="sp-looks">
                {featuredStyles.map(([label, id]) => (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected("styles", label)}
                    onClick={() => toggle("styles", label)}
                  >
                    <img src={photo(id)} alt="" />
                    <span>{label}</span>
                    {selected("styles", label) && (
                      <i>
                        <Check />
                      </i>
                    )}
                  </button>
                ))}
              </div>
              {extras(
                "styles",
                featuredStyles.map(([name]) => name),
                [
                  "Business Casual",
                  "Athleisure",
                  "Quiet Luxury",
                  "Indian Ethnic",
                  "Korean Fashion",
                  "Classic",
                  "Preppy",
                  "Monochrome",
                  "Rugged",
                  "Indo-Western",
                  "Bohemian",
                ],
                "Add your own style",
              )}
              <div className="sp-row sp-second">
                <h2>Favourite colours</h2>
                {moreButton("colors", "More colours")}
              </div>
              <div className="sp-swatches">
                {swatches.map((name) => (
                  <button
                    key={name}
                    type="button"
                    aria-pressed={selected("colors", name)}
                    onClick={() => toggle("colors", name)}
                  >
                    <i
                      style={{
                        background: colors[name],
                        color: ["White", "Beige", "Blue"].includes(name)
                          ? "#20231c"
                          : "white",
                      }}
                    >
                      {selected("colors", name) && <Check />}
                    </i>
                    {name}
                  </button>
                ))}
              </div>
              {extras("colors", swatches, Object.keys(colors), "Add a colour")}
            </div>
            <div hidden={tab !== 1}>
              <h2>Fit & sizing</h2>
              <p>All fields are optional. Size notes are for your reference.</p>
              <div className="sp-grid">
                {field("height", "e.g. 178")}
                {field("build")}
                {field("tone")}
                {field("face")}
                <div className="sp-wide">
                  {field("size", "e.g. Shirt M, waist 32, shoes UK 9")}
                </div>
              </div>
            </div>
            <div hidden={tab !== 2}>
              <h2>About you</h2>
              <p>Share only what you want to include.</p>
              <div className="sp-grid">
                {field("name", "Your first name")}
                {field("age", "Your age")}
                {field("job", "e.g. Student")}
                {field("budget", "e.g. 3000")}
              </div>
              <div className="sp-row sp-second">
                <h2>Occasions</h2>
                {moreButton("lifestyle", "Add your own")}
              </div>
              {extras(
                "lifestyle",
                [],
                occasions,
                "e.g. Concerts, family events",
              )}
            </div>
          </fieldset>
          {message && (
            <p className="sp-alert" role="alert">
              {message}
            </p>
          )}
          <div
            className={"sp-bottom" + (dirty || saveError ? " sp-editing" : "")}
          >
            <span role="status">
              {saveError
                ? "Changes couldn’t be saved"
                : pending
                  ? "Saving…"
                  : dirty
                    ? "Unsaved changes"
                    : submitted
                      ? local
                        ? "Saved on this device"
                        : "Preferences saved"
                      : local
                        ? "Saves on this device"
                        : "Saves to your account"}
            </span>
            {dirty && (
              <button
                type="button"
                className="sp-link"
                disabled={locked}
                onClick={() => {
                  setPrefs(personal.prefs);
                  setCustom({});
                  setMessage("");
                  submit(false);
                }}
              >
                Undo changes
              </button>
            )}
            {saveError && !dirty ? (
              <button type="button" className="sp-primary" onClick={retry}>
                Retry save
              </button>
            ) : (
              <button className="sp-primary" disabled={locked || !dirty}>
                <Check />
                {pending ? "Saving…" : "Save preferences"}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
const profileStyles = `
.sp-page{max-width:1220px;margin:0 auto;padding:clamp(28px,2.8vw,44px) 0 0;--sp-green:#3f5034;--sp-line:#e3e4dc;--sp-muted:#63665e;--sp-gap:clamp(22px,2.25vw,34px)}
.sp-page h1{font-size:clamp(40px,3.8vw,58px);margin:0 0 9px}
.sp-page h2{font:600 21px/1.25 DM,Arial,sans-serif;letter-spacing:-.038em}
.sp-page p,.sp-page small,.sp-bottom span{color:var(--sp-muted);font-size:14px;line-height:1.55;margin:5px 0 0}
.sp-page svg{width:18px;height:18px;stroke-width:1.8}
.sp-heading,.sp-layout,.sp-identity,.sp-check,.sp-primary,.sp-more,.sp-row,.sp-pills,.sp-pills button,.sp-bottom,.sp-badge,.sp-links>*,.sp-tabs button,.sp-add{display:flex;align-items:center;gap:10px}
.sp-heading,.sp-row{justify-content:space-between}
.sp-heading{margin-bottom:28px}
.sp-heading p{font-size:16px}
.sp-badge{color:var(--sp-green);background:#ebeee4;font-weight:550;flex:none;padding:8px 15px;border-radius:30px;font-size:13px;gap:7px}
.sp-layout{gap:clamp(18px,2vw,30px);align-items:flex-start;display:grid;grid-template-columns:minmax(305px,31%) minmax(0,1fr)}
.sp-box{border:1px solid var(--sp-line);border-radius:20px;background:white;box-shadow:0 4px 18px #2d311908;min-width:0;overflow-wrap:anywhere}
.sp-account{padding:var(--sp-gap)}
.sp-avatar,.sp-looks i,.sp-swatches i{display:grid;place-items:center;border-radius:50%}
.sp-avatar{color:var(--sp-green);background:#eff1e9;width:48px;height:48px;flex:none;font-weight:600;font-size:21px}
.sp-avatar svg{width:24px;height:24px}
.sp-identity{gap:13px}
.sp-identity h2{font-size:23px}
.sp-identity p{font-size:13px;margin-top:3px}
.sp-expand{display:none}
.sp-account summary{margin-top:20px;font-size:14px;cursor:pointer}
.sp-links{margin-top:18px}
.sp-links>*{width:100%;padding:14px 0;border-top:1px solid var(--sp-line);font-size:14px;font-weight:550}

.sp-links a svg:last-child{margin-left:auto}
.sp-links .sp-count{margin-left:auto;border-radius:16px;padding:2px 9px;background:#f0f2eb;color:#405137;font-size:13px}
.sp-links .sp-count + svg:last-child{margin-left:0}
.sp-summary{padding-top:21px;border-top:1px solid var(--sp-line);margin:20px 0}
.sp-summary h3{font:600 15px/1.4 DM,Arial,sans-serif;letter-spacing:-.015em;margin:0 0 6px}
.sp-summary-colours{display:flex;flex-wrap:wrap;gap:7px 12px;margin-top:12px}
.sp-summary-colours span{display:flex;align-items:center;gap:6px;font-size:13px}
.sp-summary-colours i{width:16px;height:16px;border-radius:50%;border:1px solid #0002}
.sp-page :is(input,button,select){scroll-margin-top:105px;scroll-margin-bottom:110px}
.sp-page .sp-identity>div{min-width:0}
.sp-page button:focus-visible{outline:3px solid #855d2d;outline-offset:4px}
.sp-page .sp-bottom.sp-editing{position:sticky;z-index:4;bottom:0;padding-bottom:max(18px,env(safe-area-inset-bottom));background:white;box-shadow:0 -16px 18px -20px #20231c45}
.sp-page .sp-profile{background:white}

.sp-login,.sp-field,.sp-page label:not(.sp-check){display:grid;gap:7px;font-size:14px;font-weight:550;min-width:0}
.sp-login{gap:19px;margin-top:26px;font-weight:400}
.sp-page input:not([type=checkbox]),.sp-page select{min-height:46px;font-size:15px;font-weight:400;border-radius:10px;background:#fdfdfb;border:1px solid #d3d6cd;padding:10px 13px;text-overflow:ellipsis}
.sp-page input:focus,.sp-page select:focus{border-color:var(--sp-green);outline:3px solid #e6ebdf;outline-offset:0}
.sp-control{position:relative;display:flex;align-items:center;min-width:0}
.sp-control>svg{position:absolute;left:14px;color:#767970;pointer-events:none}
.sp-page .sp-control input:not([type=checkbox]){padding-left:41px}
.sp-page .sp-control input[name=password]{padding-right:45px}
.sp-control button{position:absolute;right:0;width:46px;height:100%;color:#575b51}
.sp-field small{margin:0;font-size:12px;font-weight:400}
.sp-page .sp-check{font-size:13px;cursor:pointer;gap:9px}
.sp-check input{margin:0}
.sp-primary,.sp-add button{justify-content:center;min-height:46px;border-radius:10px;padding:10px 20px;background:var(--sp-green);color:white;font-weight:600;font-size:14px}
.sp-primary:hover:not(:disabled),.sp-add button:hover:not(:disabled){background:#293924}
.sp-primary:disabled{opacity:1;background:#e7ebdf;color:#59634d}
.sp-join{text-align:center;font-size:14px}
.sp-link,.sp-more{font-size:13px;font-weight:650;color:var(--sp-green)}
.sp-link{text-decoration:underline;text-underline-offset:3px}
.sp-page .sp-note{font-size:13px;padding-top:17px;border-top:1px solid var(--sp-line);margin:0}
.sp-page .sp-alert{font-size:14px;color:#962c15;background:#fff2ea;border-radius:10px;padding:12px;margin-top:12px}
.sp-profile>.sp-alert{margin:0 var(--sp-gap) 14px}
.sp-tabs{display:flex;border-bottom:1px solid var(--sp-line);padding:0 var(--sp-gap);gap:clamp(18px,2.6vw,42px)}
.sp-tabs button{min-height:68px;position:relative;color:var(--sp-muted);font-weight:550;font-size:15px;gap:8px}
.sp-tabs button[aria-pressed=true],.sp-tabs button:hover{color:var(--sp-green)}
.sp-tabs button[aria-pressed=true]:after{content:"";height:3px;background:var(--sp-green);border-radius:2px;position:absolute;bottom:-1px;inset-inline:0}
.sp-body{border:0;padding:var(--sp-gap);margin:0;min-width:0}
.sp-more{gap:4px;min-height:36px;flex:none;margin:-5px 0}
.sp-more svg{width:16px}
.sp-more[aria-expanded=true] svg,.sp-expand[aria-expanded=true] svg{transform:rotate(180deg)}
.sp-looks,.sp-swatches,.sp-grid{display:grid;gap:clamp(9px,1vw,16px);grid-template-columns:repeat(6,minmax(0,1fr));margin-top:17px}
.sp-looks button{position:relative;font-size:14px;letter-spacing:-.02em;font-weight:550;border-radius:12px;align-self:start}
.sp-looks img{aspect-ratio:8/11;border-radius:12px;object-position:center 30%;background:#eeede6}
.sp-looks span{display:block;margin-top:9px}
.sp-looks i{position:absolute;top:7px;right:7px;width:25px;height:25px;color:white;background:var(--sp-green);border:1px solid white}
.sp-looks i svg,.sp-swatches svg{stroke-width:2.6;width:16px;height:16px}
.sp-looks button[aria-pressed=true] img,.sp-swatches button[aria-pressed=true] i{box-shadow:0 0 0 3px white,0 0 0 5px var(--sp-green)}
.sp-page button[aria-pressed=true]{font-weight:700;color:var(--sp-green)}
.sp-second{margin-top:28px;padding-top:24px;border-top:1px solid var(--sp-line)}
.sp-swatches{grid-template-columns:repeat(8,minmax(0,1fr));gap:7px;margin:20px -6px 0}
.sp-swatches button{display:grid;justify-items:center;font-size:13px;gap:9px;font-weight:500}
.sp-swatches i{width:clamp(35px,3.25vw,48px);aspect-ratio:1;border:1px solid #00000017}
@media(hover:hover){.sp-looks button:hover img,.sp-swatches button:hover i{outline:2px solid #909d80;outline-offset:2px}}
.sp-pills{flex-wrap:wrap;gap:8px;margin-top:18px}
.sp-pills button{padding:8px 14px;font-size:14px;gap:6px;min-height:39px;border-radius:22px;border:1px solid #d6dacf;text-align:left;max-width:100%;overflow-wrap:anywhere}
.sp-pills button[aria-pressed=true]{background:#eef2e8;border-color:#7c896f}
.sp-pills svg,.sp-pills i{height:15px;width:15px;border-radius:50%;flex:none}
.sp-add{margin-top:16px}
.sp-grid{grid-template-columns:repeat(2,minmax(0,1fr));gap:20px;margin-top:24px}
.sp-wide{grid-column:1/-1}
.sp-bottom{border-top:1px solid var(--sp-line);margin:0 var(--sp-gap);padding:21px 0;gap:18px;justify-content:flex-end;flex-wrap:wrap}
.sp-bottom span{margin:0 auto 0 0;font-size:13px}
@media(max-width:1080px){
.sp-page{--sp-gap:21px}
.sp-tabs{gap:20px}
.sp-tabs button{font-size:14px}
.sp-looks button{font-size:12px}
.sp-bottom{gap:10px}
}
@media(max-width:940px){
.sp-page{max-width:740px;padding-top:25px}
.sp-layout{grid-template-columns:minmax(0,1fr);gap:16px}
.sp-heading{margin-bottom:18px}
.sp-heading p{font-size:14px}
.sp-account{padding:16px 20px}
.sp-summary{display:none}
.sp-expand{display:block;margin-left:auto;width:44px;height:44px;flex:none}
.sp-identity{position:relative}
.sp-expand:after{content:"";position:absolute;inset:0}
.sp-identity h2{font-size:18px}
.sp-avatar{width:40px;height:40px}
.sp-login:not(.is-open){display:none}
.sp-login{gap:15px}
.sp-page input:not([type=checkbox]),.sp-page select{font-size:16px}
.sp-links{display:flex;flex-wrap:wrap;gap:16px;margin:10px 0 0}
.sp-links>*{width:auto;padding:6px 0;border:0}
.sp-links a svg:last-child{display:none}
}
@media(max-width:620px){
.sp-page{--sp-gap:17px}
.sp-page h2{font-size:18px}
.sp-box{border-radius:16px}
.sp-badge,.sp-tabs svg{display:none}
.sp-tabs{justify-content:space-between;gap:5px}
.sp-tabs button{font-size:13px;min-height:54px;letter-spacing:-.02em}
.sp-more{font-size:12px;min-height:40px}
.sp-account{padding:13px 16px}
.sp-identity{gap:10px}
.sp-identity p{font-size:12px}
.sp-looks{grid-template-columns:repeat(3,minmax(0,1fr));gap:14px 10px}
.sp-looks span{margin-top:6px}
.sp-looks img{border-radius:9px;aspect-ratio:4/5}
.sp-swatches{grid-template-columns:repeat(4,1fr);gap:15px 6px}
.sp-swatches i{width:38px}
.sp-grid{grid-template-columns:1fr;gap:15px}
.sp-bottom{padding:16px 0;justify-content:space-between}
.sp-bottom .sp-primary{width:100%}
.sp-page .sp-bottom.sp-editing{padding:9px 0 max(9px,env(safe-area-inset-bottom));gap:6px}
.sp-page .sp-bottom.sp-editing .sp-primary{min-height:44px}
.sp-looks button,.sp-swatches button{min-height:44px}
.sp-page .sp-check{min-height:33px}
.sp-second{margin-top:19px;padding-top:15px}
}
@media(max-width:380px){
.sp-page{--sp-gap:13px}
.sp-page h2{font-size:16px}
.sp-tabs button,.sp-more{font-size:12px}
.sp-looks button{font-size:11px}
.sp-identity .sp-avatar{display:none}
}
`;
const sections: Record<Kind, string> = {
  product: "Products",
  look: "Outfits",
  guide: "Style guides",
  care: "Grooming",
  banner: "Banners",
  category: "Categories",
};
function Editor({ start, close }: { start: Row; close: () => void }) {
  const { catalog, publish } = useApp();
  const [v, set] = useState(start),
    [err, error] = useState(""),
    [saving, wait] = useState(false),
    [q, search] = useState("");
  const patch = (p: Partial<Row>) => set((last) => ({ ...last, ...p }));
  function field(
    k: keyof Row,
    title: string,
    options?: string[],
    required = false,
  ) {
    const change = (value: string) =>
      patch({ [k]: k === "price" ? Number(value) : value });
    return (
      <label key={k}>
        {title}
        {options ? (
          <select
            required={required}
            value={String(v[k])}
            onChange={(e) => change(e.target.value)}
          >
            <option value="">Choose</option>
            {unique([...options, String(v[k])]).map((val) => (
              <option key={val}>{val}</option>
            ))}
          </select>
        ) : (
          <input
            type={
              k === "price"
                ? "number"
                : ["affiliate", "source", "url"].includes(k)
                  ? "url"
                  : "text"
            }
            min="1"
            maxLength={["affiliate", "source", "url"].includes(k) ? 1500 : 160}
            value={v[k] as string}
            required={required}
            onChange={(e) => change(e.target.value)}
          />
        )}
      </label>
    );
  }
  function check(k: "feature" | "sponsored" | "sold", label: string) {
    return (
      <label className="check">
        <input
          type="checkbox"
          checked={v[k]}
          onChange={(e) => patch({ [k]: e.target.checked })}
        />
        {label}
      </label>
    );
  }
  const product = v.kind === "product",
    look = v.kind === "look",
    ban = v.kind === "banner",
    cat = v.kind === "category";
  const cats = unique([
    ...catalog
      .filter((c) => c.kind === "category" && !c.cat && !c.hidden)
      .map((c) => c.title),
    ...catalog.filter((c) => c.kind === "product").map((c) => c.cat),
  ]);
  const targets = catalog.filter(
    (r) =>
      r.kind === (look || v.kind === "care" ? "product" : "look") && !r.hidden,
  );
  function toggle(k: "items" | "extras", id: string) {
    const other = k === "items" ? "extras" : "items";
    patch({
      [k]: v[k].includes(id) ? v[k].filter((x) => x !== id) : [...v[k], id],
      [other]: v[other].filter((x) => x !== id),
    });
  }
  async function save(e: React.FormEvent) {
    e.preventDefault();
    error("");
    if ((look || product) && !photo(v.id) && !v.images.length)
      return error("Add a photo before publishing.");
    if (
      (look || ban || v.kind === "guide") &&
      !findRows(v.items, targets).length
    )
      return error("Select the pieces or the linked look.");
    if (
      [v.url, v.affiliate, v.source].some((u) => u && !/^https:\/\//i.test(u))
    )
      return error("Use an HTTPS link.");
    if (look) {
      const s = findRows(v.items, targets).map((p) => p.slot);
      if (
        !s.includes("Shoes") ||
        !(s.includes("Set") || (s.includes("Top") && s.includes("Bottom")))
      )
        return error("Include shoes plus a set or both a top and a bottom.");
    }
    if (
      cat &&
      catalog.some(
        (x) =>
          x.id !== v.id &&
          x.kind === "category" &&
          x.cat === v.cat &&
          x.title.toLowerCase() === v.title.toLowerCase(),
      )
    )
      return error("That category already exists.");
    wait(true);
    try {
      await publish({
        ...v,
        sub: cat && v.cat ? v.title : v.sub,
        hidden: false,
      });
      close();
    } catch (ex) {
      error(String(ex));
    } finally {
      wait(false);
    }
  }
  return (
    <form onSubmit={save} className="form well">
      <div className="line wide">
        <h2>{sections[v.kind]}</h2>
        <button type="button" aria-label="Cancel" onClick={close}>
          <X />
        </button>
      </div>
      {field(
        "title",
        product ? "Model / product name" : "Title",
        undefined,
        true,
      )}
      {product && (
        <>
          {field("brand", "Brand", undefined, true)}
          {field("price", "Price in rupees", undefined, true)}
          {field("cat", "Category", cats, true)}
          {field("slot", "Wearable type", slots, true)}
          <label>
            Subcategory
            <input
              required
              list="subs"
              maxLength={90}
              value={v.sub}
              onChange={(e) => patch({ sub: e.target.value })}
            />
            <datalist id="subs">
              {unique(
                catalog.filter((r) => r.cat === v.cat).map((r) => r.sub),
              ).map((x) => (
                <option key={x}>{x}</option>
              ))}
            </datalist>
          </label>
          {field("color", "Colour", Object.keys(colors))}
          {field("url", "Store URL", undefined, true)}
          {field("affiliate", "Affiliate URL")}
          {check("sold", "Unavailable")}
          <details className="wide mapTopics">
            <summary>
              Link learning topics ({tagsFor(v).length}) <Plus />
            </summary>
            <p>
              Select every topic this piece illustrates. A shirt can be both
              casual and linen.
            </p>
            {families
              .filter((f) => f.key !== "styles")
              .map((f) => (
                <fieldset key={f.key}>
                  <legend>{f.name}</legend>
                  {topics
                    .filter((t) => t.family === f.key)
                    .map((t) => {
                      const key = tag(t),
                        chosen = tagsFor(v);
                      return (
                        <label className="check" key={key}>
                          <input
                            type="checkbox"
                            checked={chosen.includes(key)}
                            onChange={(e) =>
                              patch({
                                topics: e.target.checked
                                  ? [...chosen, key]
                                  : chosen.filter((id) => id !== key),
                              })
                            }
                          />
                          {t.title}
                        </label>
                      );
                    })}
                </fieldset>
              ))}
          </details>
        </>
      )}
      {cat &&
        field(
          "cat",
          "Parent category (empty for a main category)",
          cats.filter((x) => x !== v.title),
        )}
      {look && (
        <>
          {field("sub", "Aesthetic", undefined, true)}
          {field("occasion", "Occasion", occasions, true)}
          {field("season", "Weather", forecasts, true)}
        </>
      )}
      {v.kind === "care" && field("sub", "Article topic", undefined, true)}
      {["guide", "care"].includes(v.kind) && field("source", "Reference URL")}
      {!cat && (
        <>
          <label className="wide">
            {product ? "Description & styling advice" : "Copy"}
            <textarea
              rows={5}
              required
              maxLength={10000}
              value={v.desc}
              onChange={(e) => patch({ desc: e.target.value })}
            />
          </label>
          {(look || ban || product) && check("feature", "Feature on home")}
          {(product || look || ban) && check("sponsored", "Label sponsored")}
          <div className="wide">
            <label>
              Images · up to five
              <input
                type="file"
                accept="image/webp,image/jpeg,image/png"
                multiple
                disabled={saving}
                onChange={async (e) => {
                  const files = Array.from(e.target.files || []);
                  e.target.value = "";
                  if (files.length + v.images.length > 5)
                    return error("Maximum five photos.");
                  wait(true);
                  error("");
                  try {
                    patch({
                      images: [
                        ...v.images,
                        ...(await Promise.all(
                          files.map((f) => imageFile(f, ban ? 1600 : 980)),
                        )),
                      ],
                    });
                  } catch (ex) {
                    error(String(ex));
                  } finally {
                    wait(false);
                  }
                }}
              />
            </label>
            <div className="thumbs">
              {v.images.map((s, i) => (
                <button
                  type="button"
                  key={i}
                  aria-label="Remove image"
                  onClick={() =>
                    patch({ images: v.images.filter((_, n) => n !== i) })
                  }
                >
                  <img src={s} />
                  <X />
                </button>
              ))}
              {!v.images.length && photo(v.id) && <img src={photo(v.id)} />}
            </div>
          </div>
        </>
      )}
      {!cat && !product && (
        <div className="wide">
          <h3>
            {look
              ? "Core pieces and extras"
              : v.kind === "care"
                ? "Related products"
                : "Linked outfit"}
          </h3>
          <input
            type="search"
            placeholder="Find by title or brand"
            value={q}
            onChange={(e) => search(e.target.value)}
          />
          <div className="options">
            {targets
              .filter((x) =>
                (x.title + x.brand).toLowerCase().includes(q.toLowerCase()),
              )
              .map((x) => (
                <div className="line" key={x.id}>
                  <span>
                    {x.brand} {x.title}
                  </span>
                  <button
                    type="button"
                    className="under"
                    onClick={() =>
                      look || v.kind === "care"
                        ? toggle("items", x.id)
                        : patch({ items: [x.id] })
                    }
                  >
                    {v.items.includes(x.id) ? "✓ Selected" : "Select"}
                  </button>
                  {look && (
                    <button
                      type="button"
                      className="under"
                      onClick={() => toggle("extras", x.id)}
                    >
                      {v.extras.includes(x.id) ? "✓ Extra" : "Extra"}
                    </button>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}
      {err && (
        <p className="wide" role="alert">
          {err}
        </p>
      )}
      <button className="btn" disabled={saving}>
        {saving ? "Working…" : "Publish changes"}
      </button>
      <button type="button" className="under" onClick={close}>
        Cancel
      </button>
    </form>
  );
}
export function Admin() {
  const { auth, catalog, events, publish, busy, show, refreshStats } = useApp();
  const [kind, tab] = useState<Kind>("product"),
    [draft, edit] = useState<Row | null>(null),
    [q, search] = useState(""),
    [category, set] = useState("");
  if (busy) return <p>Checking your account…</p>;
  if (!auth.admin)
    return (
      <p>
        Owner access required. <a href="#profile">Open profile</a>
      </p>
    );
  const items = catalog.filter(
    (x) =>
      x.kind === kind &&
      (x.title + x.cat + x.sub + x.brand)
        .toLowerCase()
        .includes(q.toLowerCase()) &&
      (!category || x.cat === category),
  );
  const sum = (metric: string) =>
    events
      .filter((x) => x.metric === metric)
      .reduce((a, x) => a + Number(x.total), 0);
  const top = events
    .filter((x) => x.metric === "click" || x.metric === "outfit")
    .sort((a, b) => b.total - a.total)
    .slice(0, 10);
  return (
    <>
      <div className="intro">
        <h1>Content admin</h1>
        <p>
          {demo
            ? "Preview mode. Edits and counts stay in this browser."
            : "Publishing updates the shared catalogue. Visitors see changes on reload."}
        </p>
      </div>
      <details className="well">
        <summary>
          Analytics · {demo ? "Preview" : "Last 30 days"}
          <Plus />
        </summary>
        <p>
          Page views {sum("view")} · Look opens {sum("outfit")} · Shop clicks{" "}
          {sum("click")}
        </p>
        {top.map((e) => (
          <div className="line" key={e.metric + e.target}>
            <span>
              {catalog.find((x) => x.id === e.target)?.title || e.target}
            </span>
            <b>
              {e.total} {e.metric === "click" ? "clicks" : "opens"}
            </b>
          </div>
        ))}
        <p>
          Aggregate events include repeat visits. These are not sales figures.
        </p>
        <button
          className="under"
          onClick={() =>
            refreshStats().catch(() => show("Could not refresh counts"))
          }
        >
          Refresh counts
        </button>
      </details>
      <Chips
        options={Object.values(sections)}
        current={sections[kind]}
        set={(s) => {
          tab(kinds.find((k) => sections[k] === s)!);
          edit(null);
          search("");
          set("");
        }}
        all=""
      />
      {draft ? (
        <Editor key={draft.id} start={draft} close={() => edit(null)} />
      ) : (
        <>
          <div className="filters">
            <input
              type="search"
              placeholder="Search content"
              value={q}
              onChange={(e) => search(e.target.value)}
            />
            {kind === "product" && (
              <select
                aria-label="Category"
                value={category}
                onChange={(e) => set(e.target.value)}
              >
                <option value="">All categories</option>
                {unique(
                  catalog.filter((x) => x.kind === "product").map((x) => x.cat),
                ).map((x) => (
                  <option key={x}>{x}</option>
                ))}
              </select>
            )}
            <button
              className="btn"
              onClick={() => edit({ ...blank(kind), cat: category })}
            >
              Add new <Plus />
            </button>
          </div>
          {items.map((x) => (
            <div className="piece" key={x.id}>
              {(photo(x.id) || x.images.length > 0) && (
                <span className="mini">
                  <Pic r={x} />
                </span>
              )}
              <div>
                <b>{x.title}</b>
                <small>
                  {x.hidden
                    ? "Hidden"
                    : !completeProduct(x)
                      ? "Needs details · off site"
                      : x.price
                        ? x.brand + " · " + money(x.price)
                        : x.sub}
                </small>
              </div>
              <button className="under" onClick={() => edit(x)}>
                Edit
              </button>
              <button
                aria-label={x.hidden ? "Restore" : "Remove"}
                onClick={async () => {
                  if (
                    !x.hidden &&
                    !confirm(
                      "Remove " +
                        x.title +
                        " from the site? You can restore it here.",
                    )
                  )
                    return;
                  try {
                    await publish({ ...x, hidden: !x.hidden });
                  } catch (e) {
                    show(String(e));
                  }
                }}
              >
                {x.hidden ? "Restore" : <Trash2 />}
              </button>
            </div>
          ))}
        </>
      )}
    </>
  );
}
