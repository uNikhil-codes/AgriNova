import React, { useState } from "react";
import {
  Sprout,
  ArrowUpRight,
  ArrowRight,
  Plus,
  Camera,
  ScanLine,
  Droplets,
  Leaf,
  Store,
  ChevronDown,
  Check,
  History,
  LayoutGrid,
  Settings,
  LogOut,
  Menu,
  X,
  Globe,
  ShieldCheck,
  ImagePlus,
  MoveUpRight,
  Wind,
  Thermometer,
  FlaskConical,
  AudioLines,
  Volume2,
  Square,
  Info,
} from "lucide-react";
const FieldScene = React.lazy(() => import("./FieldScene"));

export function Brand() {
  return (
    <div className="nova-brand">
      <span className="nova-mark">
        <Sprout size={25} strokeWidth={2} />
      </span>
      <span>
        Agri<span>Nova</span>
        <i />
      </span>
    </div>
  );
}
const nav = [
  ["overview", LayoutGrid, "My farm", "ನನ್ನ ಕೃಷಿ"],
  ["history", History, "Crop journey", "ಬೆಳೆ ಇತಿಹಾಸ"],
  ["marketplace", Store, "Marketplace", "ಮಾರುಕಟ್ಟೆ"],
];
export function WorkspaceHeader({
  page = "overview",
  go,
  onStart,
  user,
  lang = "en",
  setLang,
  logout,
}) {
  const [open, setOpen] = useState(false);
  const menuRef = React.useRef(),
    toggleRef = React.useRef();
  const kn = lang === "kn";
  React.useEffect(() => {
    if (!open) return;
    const previous = document.activeElement;
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    menuRef.current?.querySelector("button")?.focus();
    const key = (e) => {
      if (e.key === "Escape") setOpen(false);
      if (e.key === "Tab") {
        const elements = [
          ...menuRef.current.querySelectorAll("button:not(:disabled),a[href]"),
        ];
        const first = elements[0],
          last = elements.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [open]);
  const items = [
    ["overview", Sprout, "My farm", "ನನ್ನ ಕೃಷಿ"],
    ...(!user || user.role !== "vendor"
      ? [["history", History, "Crop journey", "ಬೆಳೆ ಇತಿಹಾಸ"]]
      : []),
    ["marketplace", Store, "Marketplace", "ಮಾರುಕಟ್ಟೆ"],
    ["guide", ShieldCheck, "How it works", "ಹೇಗೆ ಬಳಸುವುದು"],
  ];
  function navigate(id) {
    setOpen(false);
    go(id);
    window.scrollTo({ top: 0, behavior: "instant" });
  }
  return (
    <header
      className={
        "world-header " +
        (page === "overview" || page === "guide" ? "on-landscape" : "on-paper")
      }
    >
      <button
        className="world-brand"
        aria-label="AgriNova home"
        onClick={() => navigate("overview")}
      >
        <Brand />
      </button>
      <span className="world-header-center">
        {page === "overview"
          ? kn
            ? "ಮಣ್ಣಿನೊಂದಿಗೆ, ಮನಸ್ಸಿನೊಂದಿಗೆ."
            : "ROOTED IN CARE."
          : page === "history"
            ? kn
              ? "ನಿಮ್ಮ ಬೆಳೆ ಪಯಣ"
              : "YOUR GROWING JOURNEY"
            : page === "marketplace"
              ? kn
                ? "ನೇರ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ"
                : "FROM FARM TO MARKET"
              : page === "guide"
                ? kn
                  ? "ಸರಳವಾಗಿ ಪ್ರಾರಂಭಿಸಿ"
                  : "A SIMPLER WAY TO GROW"
                : kn
                  ? "ನಿಮ್ಮ ಖಾತೆ"
                  : "YOUR WORKSPACE"}
      </span>
      <div className="world-header-right">
        <button
          className="world-language"
          onClick={() => setLang(lang === "en" ? "kn" : "en")}
        >
          <Globe size={14} />
          {kn ? "English" : "ಕನ್ನಡ"}
        </button>
        {user ? (
          <button
            className="world-avatar"
            aria-label="Account settings"
            onClick={() => navigate("settings")}
          >
            {user.name.charAt(0).toUpperCase()}
          </button>
        ) : (
          <button className="world-signin" onClick={onStart}>
            {kn ? "ಲಾಗಿನ್" : "Sign in"}
            <ArrowUpRight size={14} />
          </button>
        )}
        <button
          ref={toggleRef}
          className="world-menu-toggle nova-mobile-toggle"
          aria-label="Open navigation"
          aria-expanded={open}
          onClick={() => setOpen(true)}
        >
          <span />
          <span />
        </button>
      </div>
      {
        <div
          className="world-menu-backdrop"
          data-open={open}
          inert={!open}
          aria-hidden={!open}
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setOpen(false);
          }}
        >
          <section
            className="world-menu"
            role="dialog"
            aria-modal="true"
            aria-label="AgriNova navigation"
            ref={menuRef}
          >
            <div className="world-menu-top">
              <span>
                AgriNova <i> / {kn ? "ನಿಮ್ಮ ರೀತಿಯಲ್ಲಿ." : "YOUR WAY."}</i>
              </span>
              <button
                className="world-menu-close"
                aria-label="Close navigation"
                onClick={() => setOpen(false)}
              >
                <X size={23} />
              </button>
            </div>
            <p className="menu-kicker">
              {kn ? "ನಿಮ್ಮ ಕೃಷಿಗೆ, ಸ್ವಲ್ಪ ಕಾಳಜಿ." : "A LITTLE SPACE TO GROW."}
            </p>
            <nav aria-label="Main navigation">
              {items.map(([id, Icon, en, knLabel], i) => (
                <button
                  key={id}
                  aria-label={kn ? knLabel : en}
                  className={page === id ? "active" : ""}
                  aria-current={page === id ? "page" : undefined}
                  onClick={() => navigate(id)}
                >
                  <span className="menu-number">0{i + 1}</span>
                  <Icon size={23} strokeWidth={1.3} />
                  <span>{kn ? knLabel : en}</span>
                  <ArrowUpRight size={22} />
                </button>
              ))}
            </nav>
            <div className="world-menu-bottom">
              {user ? (
                <>
                  <button onClick={() => navigate("settings")}>
                    <Settings size={16} />
                    {kn ? "ಖಾತೆ ವಿವರಗಳು" : "Account settings"}
                  </button>
                  <button
                    onClick={() => {
                      setOpen(false);
                      logout();
                    }}
                  >
                    <LogOut size={16} />
                    {kn ? "ಲಾಗ್ ಔಟ್" : "Sign out"}
                  </button>
                </>
              ) : (
                <button
                  className="world-menu-start"
                  onClick={() => {
                    setOpen(false);
                    onStart();
                  }}
                >
                  {kn ? "ಪ್ರಾರಂಭಿಸಿ" : "Let’s get growing"}
                  <ArrowRight size={18} />
                </button>
              )}
            </div>
            <span className="menu-footer-note">
              {kn
                ? "ಭಾರತೀಯ ರೈತರಿಗಾಗಿ, ಕಾಳಜಿಯಿಂದ."
                : "Thoughtfully made for Indian farmers."}
            </span>
          </section>
        </div>
      }
    </header>
  );
}

const shortDate = (s) =>
  new Date(s).toLocaleDateString("en-IN", { day: "numeric", month: "short" });
export default function Dashboard({
  user,
  crops = [],
  crop,
  upload,
  viewCrop,
  go,
  setModal,
  lang = "en",
  status = {},
}) {
  const [tab, setTab] = useState("all");
  const kn = lang === "kn";
  const checks = crops
    .flatMap((c) => c.checkins || [])
    .sort((a, b) => a.created.localeCompare(b.created));
  const latest = checks.at(-1),
    readings = [...checks].reverse().find((c) => c.moisture != null);
  const ai = latest?.analysis?.source === "gemini";
  const moistureHistory = (crop?.checkins || []).filter(
    (c) => c.moisture != null,
  );
  const tags = [
    ["all", LayoutGrid, "Whole farm", "ಪೂರ್ಣ ಕೃಷಿ"],
    ["crop", Sprout, "Crops", "ಬೆಳೆಗಳು"],
    ["soil", Droplets, "Soil", "ಮಣ್ಣು"],
  ];
  const openInsight = () =>
    latest
      ? setModal({
          type: "insight",
          analysis: latest.analysis,
          cropId: crops.find((c) => c.checkins.some((x) => x.id === latest.id))
            ?.id,
          observationId: latest.id,
        })
      : upload();
  return (
    <div className="nova-dashboard">
      <section className="nova-heading">
        <div>
          <div className="nova-eyebrow">
            <span />
            {kn
              ? "ಮಣ್ಣಿನಿಂದ, ಉತ್ತಮ ನಾಳೆಗೆ"
              : "ROOTED IN TODAY. GROWING FOR TOMORROW."}
          </div>
          <h1>
            {kn ? "ನಿಮ್ಮ ಕೃಷಿ." : "Your farm."}{" "}
            <span>{kn ? "ಒಂದು ಹೊಸ ನೋಟ." : "A fresh perspective."}</span>
          </h1>
          <p>
            {kn
              ? "ನಿಮ್ಮ ಬೆಳೆಗಳನ್ನು ನೋಡಿ. ಮುಂದಿನ ಹೆಜ್ಜೆ ತಿಳಿಯಿರಿ. ಆತ್ಮವಿಶ್ವಾಸದಿಂದ ಬೆಳೆಯಿರಿ."
              : "See your crops. Know your next step. Grow with confidence."}
          </p>
        </div>
        <button className="nova-primary" onClick={() => upload()}>
          <Plus size={18} />
          {kn ? "ಬೆಳೆ ಫೋಟೋ ಸೇರಿಸಿ" : "Add field photos"}
        </button>
      </section>
      <div className="nova-main-grid">
        <section
          className="farm-viewport glass-panel"
          aria-label="Your farm visual overview"
        >
          <div className="farm-viewport-top">
            <div>
              <span className="tiny-label">
                {kn ? "ನಿಮ್ಮ ಬೆಳೆಯುವ ಸ್ಥಳ" : "YOUR GROWING SPACE"}
              </span>
              <h2>
                {crop?.name || (kn ? "ನನ್ನ ಕೃಷಿ" : "My little green world")}
                <span className="field-green-dot" />
              </h2>
            </div>
            <span className="view-chip">
              <span className="cube-icon">◇</span>3D view
            </span>
          </div>
          <div className="field-tabs" role="group" aria-label="Field view">
            {tags.map(([key, Icon, en, knLabel]) => (
              <button
                key={key}
                aria-pressed={tab === key}
                className={tab === key ? "active" : ""}
                onClick={() => setTab(key)}
              >
                <Icon size={14} />
                {kn ? knLabel : en}
              </button>
            ))}
          </div>
          <React.Suspense
            fallback={
              <div className="scene-loading">
                <Sprout size={34} />
                <span>Growing your field view…</span>
              </div>
            }
          >
            <FieldScene selected={tab} />
          </React.Suspense>
          <button
            className="field-hotspot hotspot-crop"
            onClick={() => (crops.length ? go("history") : upload())}
          >
            <span>
              <Sprout size={18} />
            </span>
            <div>
              <b>{kn ? "ಪ್ರತಿ ಬೆಳೆಯ ಕಥೆ" : "Every crop has a story"}</b>
              <small>
                {kn ? "ಫೋಟೋದಿಂದ ಪ್ರಾರಂಭಿಸಿ" : "Start yours with a photo"}
                <ArrowUpRight size={11} />
              </small>
            </div>
          </button>
          <button
            className="field-hotspot hotspot-soil"
            onClick={() => upload()}
            aria-label="Add optional soil photo"
          >
            <span>
              <Droplets size={17} />
            </span>
          </button>
          <div className="farm-stats">
            <div>
              <span className="stat-icon">
                <Sprout size={18} />
              </span>
              <div>
                <small>{kn ? "ನಿಮ್ಮ ಬೆಳೆಗಳು" : "Crops tracked"}</small>
                <b>
                  {String(crops.length).padStart(2, "0")}
                  <span>{kn ? "ಬೆಳೆಗಳು" : "crops"}</span>
                </b>
              </div>
            </div>
            <i />
            <div>
              <span className="stat-icon">
                <Camera size={18} />
              </span>
              <div>
                <small>{kn ? "ಬೆಳೆ ಫೋಟೋಗಳು" : "Field photos"}</small>
                <b>
                  {String(checks.length).padStart(2, "0")}
                  <span>{kn ? "ಫೋಟೋಗಳು" : "photos"}</span>
                </b>
              </div>
            </div>
            <i />
            <div>
              <span className="stat-icon water">
                <Droplets size={18} />
              </span>
              <div>
                <small>{kn ? "ಮಣ್ಣಿನ ತೇವಾಂಶ" : "Soil moisture"}</small>
                <b>
                  {readings ? readings.moisture + "%" : "—"}
                  <span>
                    {readings
                      ? shortDate(readings.created)
                      : kn
                        ? "ಇನ್ನೂ ಸೇರಿಸಿಲ್ಲ"
                        : "not added yet"}
                  </span>
                </b>
              </div>
            </div>
          </div>
        </section>
        <aside className="care-card glass-panel">
          <div className="care-top">
            <span className="care-icon">
              <ScanLine size={20} />
            </span>
            <h2>{kn ? "ಬೆಳೆ ಸಹಾಯಕ" : "Crop companion"}</h2>
            <span className="ai-chip">AI</span>
          </div>
          <div className="care-graphic">
            <div className="care-orbit orbit-one" />
            <div className="care-orbit orbit-two" />
            <div className="care-leaf">
              <Leaf size={43} strokeWidth={1.25} />
              <span>
                <Plus size={12} />
              </span>
            </div>
            <span className="orbit-dot" />
            <span className="orbit-spark">✧</span>
          </div>
          <div className="care-title">
            <span className="tiny-label">
              {latest
                ? ai
                  ? "PHOTO INSIGHTS"
                  : "PHOTOS SAFELY SAVED"
                : kn
                  ? "ಒಂದು ಫೋಟೋ ಸಾಕು"
                  : "A LITTLE LOOK. A LOT OF CLARITY."}
            </span>
            <h3>
              {latest ? (
                ai ? (
                  kn ? (
                    "ನಿಮ್ಮ ಬೆಳೆ ಏನು ಹೇಳುತ್ತಿದೆ"
                  ) : (
                    "Your crop has a story to tell."
                  )
                ) : kn ? (
                  "ನಿಮ್ಮ ಫೋಟೋಗಳು ಸುರಕ್ಷಿತ."
                ) : (
                  "Your photos. Safely rooted."
                )
              ) : kn ? (
                <>
                  ಉತ್ತಮ ಆರೈಕೆ,
                  <br />
                  ಒಂದು ಫೋಟೋದಿಂದ.
                </>
              ) : (
                <>
                  Better care starts
                  <br />
                  with one photo.
                </>
              )}
            </h3>
            <p>
              {latest
                ? ai
                  ? "Your latest observation is ready. See what to look for and what to do next."
                  : "Your photos are saved. AI guidance needs a configured connection."
                : kn
                  ? "ಫೋಟೋ ಸೇರಿಸಿ. ಗಮನಿಸಬೇಕಾದದ್ದು ಮತ್ತು ಮುಂದಿನ ಹೆಜ್ಜೆಗಳನ್ನು ತಿಳಿಯಿರಿ."
                  : "Turn your crop photos into simple, practical next steps. No long forms."}
            </p>
          </div>
          <div className="care-steps">
            <div>
              <span className="step-symbol peach">
                <Camera size={16} />
              </span>
              <div>
                <b>{kn ? "ನೋಡಿ ಮತ್ತು ಫೋಟೋ ತೆಗೆಯಿರಿ" : "Snap your crop"}</b>
                <small>
                  {kn
                    ? "ಒಂದು ಫೋಟೋ ಅಥವಾ 30 ವರೆಗೆ"
                    : "One photo or up to 30 together"}
                </small>
              </div>
              <span className="step-number">01</span>
            </div>
            <div>
              <span className="step-symbol sage">
                <ScanLine size={16} />
              </span>
              <div>
                <b>{kn ? "ಸರಳವಾಗಿ ಅರ್ಥಮಾಡಿಕೊಳ್ಳಿ" : "See the bigger picture"}</b>
                <small>
                  {kn ? "ಸರಳ AI ಗಮನಿಕೆಗಳು" : "Easy-to-follow AI observations"}
                </small>
              </div>
              <span className="step-number">02</span>
            </div>
            <div>
              <span className="step-symbol yellow">
                <Sprout size={16} />
              </span>
              <div>
                <b>{kn ? "ಮುಂದಿನ ಹೆಜ್ಜೆ ತಿಳಿಯಿರಿ" : "Take the next step"}</b>
                <small>
                  {kn ? "ನಿಮ್ಮ ಬೆಳೆ, ನಿಮ್ಮ ನಿರ್ಧಾರ" : "Practical care, at your pace"}
                </small>
              </div>
              <span className="step-number">03</span>
            </div>
          </div>
          <button className="nova-dark" onClick={openInsight}>
            {latest
              ? kn
                ? "ಬೆಳೆ ಮಾರ್ಗದರ್ಶನ ನೋಡಿ"
                : "View crop guidance"
              : kn
                ? "ನನ್ನ ಬೆಳೆಯನ್ನು ಪರಿಶೀಲಿಸಿ"
                : "Let’s look at your crop"}
            <ArrowUpRight size={17} />
          </button>
          <span className="care-footnote">
            <ShieldCheck size={11} />
            {kn
              ? "AI ಗಮನಿಕೆ, ಖಚಿತ ರೋಗನಿರ್ಣಯವಲ್ಲ"
              : "AI guidance, not a confirmed diagnosis"}
          </span>
        </aside>
      </div>
      <div className="nova-bottom-grid">
        <section className="journey-card glass-panel crop-section">
          <div className="nova-card-heading">
            <h2>
              {kn ? "ನಿಮ್ಮ ಬೆಳೆ ಪಯಣ" : "Your growing journey"}
              <span className="mini-count">{crops.length}</span>
            </h2>
            <button
              aria-label="View crop history"
              onClick={() => go("history")}
            >
              <ArrowUpRight size={18} />
            </button>
          </div>
          {!crops.length ? (
            <div className="journey-empty first-photo-empty">
              <span className="journey-illustration">
                <span className="photo-stack back" />
                <span className="photo-stack front">
                  <Sprout size={30} strokeWidth={1.4} />
                  <span className="photo-sun" />
                  <span className="photo-ground" />
                </span>
                <span className="photo-plus">
                  <Plus size={12} />
                </span>
              </span>
              <div>
                <h3>
                  {kn
                    ? "ಪ್ರತಿ ಫೋಟೋ, ಒಂದು ಹೆಜ್ಜೆ ಮುಂದೆ."
                    : "Small moments. Real growth."}
                </h3>
                <p>
                  {kn
                    ? "ಮೊದಲ ಫೋಟೋದಿಂದ ನಿಮ್ಮ ಬೆಳೆ ಇತಿಹಾಸ ಪ್ರಾರಂಭಿಸಿ."
                    : "Your first photo starts the story. Watch your crop’s journey unfold."}
                </p>
                <button className="nova-text-button" onClick={() => upload()}>
                  {kn ? "ಮೊದಲ ಫೋಟೋ ಸೇರಿಸಿ" : "Add your first photo"}
                  <ArrowRight size={14} />
                </button>
              </div>
            </div>
          ) : (
            <div className="nova-crop-list">
              {crops.slice(0, 2).map((c) => (
                <button key={c.id} onClick={() => viewCrop(c)}>
                  <img src={c.checkins.at(-1)?.image} alt={c.name} />
                  <span>
                    <b>{c.name}</b>
                    <small>
                      {c.checkins.length} photos · {c.status}
                    </small>
                  </span>
                  <ArrowUpRight size={17} />
                </button>
              ))}
            </div>
          )}
        </section>
        <section className="readings-card glass-panel">
          <div className="nova-card-heading">
            <h2>{kn ? "ಮಣ್ಣಿನ ಒಂದು ನೋಟ" : "A little soil insight"}</h2>
            <span className="optional-chip">{kn ? "ಐಚ್ಛಿಕ" : "Optional"}</span>
          </div>
          <div className="soil-readings">
            {[
              [Droplets, "Moisture", "%", "moisture"],
              [Thermometer, "Temperature", "°C", "temperature"],
              [FlaskConical, "Soil pH", "", "ph"],
            ].map(([Icon, label, unit, key]) => {
              const r = [...checks].reverse().find((c) => c[key] != null);
              return (
                <div key={key}>
                  <Icon size={18} strokeWidth={1.5} />
                  <strong>
                    {r ? r[key] : "—"}
                    <small>{r ? unit : ""}</small>
                  </strong>
                  <span>
                    {kn
                      ? {
                          moisture: "ತೇವಾಂಶ",
                          temperature: "ತಾಪಮಾನ",
                          ph: "ಮಣ್ಣಿನ pH",
                        }[key]
                      : label}
                  </span>
                </div>
              );
            })}
          </div>
          <button className="readings-bottom" onClick={() => upload()}>
            <span>
              <span className="little-dot" />
              {kn ? "ಸೆನ್ಸರ್ ಇಲ್ಲವೇ? ಫೋಟೋ ಸಾಕು." : "No sensor? A photo is enough."}
            </span>
            <Plus size={15} />
          </button>
        </section>
        <button className="market-teaser" onClick={() => go("marketplace")}>
          <div className="market-teaser-top">
            <span>
              <Store size={15} />
              {kn ? "ನೇರ ಕೃಷಿ ಮಾರುಕಟ್ಟೆ" : "FARM TO MARKET"}
            </span>
            <ArrowUpRight size={20} />
          </div>
          <h2>
            {kn ? (
              <>
                ನೀವು ಬೆಳೆಸಿದ್ದು.
                <br />
                ಉತ್ತಮ ಸಂಪರ್ಕ.
              </>
            ) : (
              <>
                Grown by you.
                <br />
                Connected by us.
              </>
            )}
          </h2>
          <p>
            {kn
              ? "ನೇರವಾಗಿ ಕೊಳ್ಳುವವರನ್ನು ಸಂಪರ್ಕಿಸಿ."
              : "Your harvest. Your price. Direct connections."}
          </p>
          <div className="market-hills">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <span className="market-pill">
            {kn ? "ಮಾರುಕಟ್ಟೆ ನೋಡಿ" : "Explore marketplace"}
            <ArrowRight size={13} />
          </span>
        </button>
      </div>
      <RecordedTrend samples={moistureHistory} lang={lang} />
      <div className="nova-trust-row">
        <span>
          <span className="little-dot" />
          {kn
            ? "ಭಾರತೀಯ ರೈತರಿಗಾಗಿ, ಕಾಳಜಿಯಿಂದ."
            : "Thoughtfully made for Indian farmers."}
        </span>
        <button onClick={() => go("guide")}>
          {kn ? "ಹೇಗೆ ಕೆಲಸ ಮಾಡುತ್ತದೆ" : "A simpler way to grow"}
          <ArrowUpRight size={13} />
        </button>
      </div>
    </div>
  );
}

export function VisualInsight({ analysis: a, onRetry, busy, lang = "en" }) {
  const kn = lang === "kn",
    [speaking, setSpeaking] = useState(false),
    [speechError, setSpeechError] = useState("");
  React.useEffect(() => () => window.speechSynthesis?.cancel(), []);
  if (!a) return null;
  const ai = a.source === "gemini";
  function read() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }
    if (!window.speechSynthesis) {
      setSpeechError(
        kn
          ? "ಈ ಬ್ರೌಸರ್‌ನಲ್ಲಿ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ."
          : "Read aloud is not supported in this browser.",
      );
      return;
    }
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find((v) => v.lang.startsWith(kn ? "kn" : "en"));
    if (kn && !voice) {
      setSpeechError("ಈ ಸಾಧನದಲ್ಲಿ ಕನ್ನಡ ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ.");
      return;
    }
    const msg = new SpeechSynthesisUtterance(
      [a.condition, a.recommendation, ...(a.next_steps || [])]
        .filter(Boolean)
        .join(". "),
    );
    msg.lang = kn ? "kn-IN" : "en-IN";
    if (voice) msg.voice = voice;
    msg.rate = 0.88;
    msg.onend = () => setSpeaking(false);
    msg.onerror = () => {
      setSpeaking(false);
      setSpeechError(
        kn ? "ಧ್ವನಿ ಲಭ್ಯವಿಲ್ಲ." : "Audio could not be played on this device.",
      );
    };
    setSpeechError("");
    setSpeaking(true);
    window.speechSynthesis.speak(msg);
  }
  return (
    <div className="insight-content visual-insight">
      <div className={"insight-hero " + (!ai ? "is-pending" : "")}>
        <span className="insight-hero-icon">
          {ai ? <ScanLine size={28} /> : <ShieldCheck size={28} />}
        </span>
        <div>
          <span className="tiny-label">
            {ai
              ? kn
                ? "ಫೋಟೋ ಗಮನಿಕೆ"
                : "YOUR PHOTO, MADE CLEAR"
              : kn
                ? "ಸುರಕ್ಷಿತವಾಗಿ ಉಳಿಸಲಾಗಿದೆ"
                : "SAFELY SAVED"}
          </span>
          <h3>
            {ai
              ? a.condition
              : kn
                ? "ಫೋಟೋ ಉಳಿಸಲಾಗಿದೆ. AI ಇನ್ನೂ ಲಭ್ಯವಿಲ್ಲ."
                : "Photos saved. AI analysis not available."}
          </h3>
        </div>
        <button
          className="listen-btn"
          onClick={read}
          aria-label={speaking ? "Stop reading" : "Read guidance aloud"}
        >
          {speaking ? <Square size={18} /> : <Volume2 size={19} />}
        </button>
      </div>
      {speechError && <p role="status">{speechError}</p>}
      <div className="visual-best-step">
        <span className="step-symbol sage">
          <Sprout size={26} />
        </span>
        <div>
          <span className="tiny-label">
            {kn ? "ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ" : "YOUR NEXT STEP"}
          </span>
          <p>{a.recommendation}</p>
        </div>
      </div>
      {ai && (
        <div className="visual-status-grid">
          <div>
            <Leaf size={22} />
            <small>{kn ? "ಬೆಳೆ ಒತ್ತಡ" : "Crop stress"}</small>
            <b>{a.stress}</b>
          </div>
          <div>
            <ScanLine size={22} />
            <small>{kn ? "ಸಂಭಾವ್ಯ ಕೀಟಗಳು" : "Possible pests"}</small>
            <b>{a.pest}</b>
          </div>
        </div>
      )}
      <div className="visual-action-list">
        {(a.solutions?.length ? a.solutions : a.next_steps || [])
          .slice(0, 3)
          .map((s, i) => (
            <div key={i}>
              <span>{String(i + 1).padStart(2, "0")}</span>
              <p>{s}</p>
              <Check size={16} />
            </div>
          ))}
      </div>
      <details className="insight-details">
        <summary>
          {kn ? "ಪೂರ್ಣ ಗಮನಿಕೆಗಳನ್ನು ನೋಡಿ" : "See the full observations"}
          <ChevronDown size={16} />
        </summary>
        <p>{a.summary}</p>
        {[
          ["Possible causes", "causes"],
          ["Prevention", "prevention"],
          ["Next steps", "next_steps"],
        ].map(
          ([label, key]) =>
            a[key]?.length > 0 && (
              <section key={key}>
                <h4>
                  {kn
                    ? {
                        causes: "ಸಂಭಾವ್ಯ ಕಾರಣಗಳು",
                        prevention: "ತಡೆಗಟ್ಟುವಿಕೆ",
                        next_steps: "ಮುಂದಿನ ಹೆಜ್ಜೆಗಳು",
                      }[key]
                    : label}
                </h4>
                <ul>
                  {a[key].map((s, i) => (
                    <li key={i}>{s}</li>
                  ))}
                </ul>
              </section>
            ),
        )}
        <section>
          <h4>{kn ? "ಫೋಟೋ ಹೋಲಿಕೆ" : "Photo comparison"}</h4>
          <p>{a.comparison}</p>
        </section>
        {ai && (
          <section>
            <h4>{kn ? "ಮುಂದಿನ ಗಮನಿಕೆ" : "Looking ahead"}</h4>
            <p>{a.forecast}</p>
          </section>
        )}
      </details>
      <div className="analysis-notice pending">
        <Info size={16} />
        <span>
          {ai
            ? kn
              ? "AI ಗಮನಿಕೆ, ಖಚಿತ ರೋಗನಿರ್ಣಯವಲ್ಲ. ಚಿಕಿತ್ಸೆಗೆ ಮೊದಲು ಸ್ಥಳೀಯ ಕೃಷಿ ತಜ್ಞರನ್ನು ಸಂಪರ್ಕಿಸಿ."
              : "AI observation, not a diagnosis. Confirm treatment with a local agronomist or KVK."
            : kn
              ? "AI ವಿಶ್ಲೇಷಣೆ ಲಭ್ಯವಿಲ್ಲ. ಆರೋಗ್ಯ ಅಂಕ ಅಥವಾ ರೋಗನಿರ್ಣಯ ನೀಡಲಾಗಿಲ್ಲ."
              : "AI analysis is not available. No health score or diagnosis has been invented."}
        </span>
      </div>
      {onRetry && (
        <button disabled={busy} className="nova-dark" onClick={onRetry}>
          {kn ? "ಮತ್ತೆ ಪರಿಶೀಲಿಸಿ" : "Re-assess this photo"}
          <ScanLine size={16} />
        </button>
      )}
    </div>
  );
}

function RecordedTrend({ samples, lang }) {
  if (samples.length < 2) return null;
  const kn = lang === "kn";
  const x = (i) => 45 + i * (580 / (samples.length - 1));
  const y = (value) => 118 - value;
  const points = samples
    .map((sample, i) => `${x(i)},${y(sample.moisture)}`)
    .join(" ");
  return (
    <details className="recorded-trend glass-panel">
      <summary>
        <span>
          <Droplets size={17} />
          {kn ? "ನೀವು ದಾಖಲಿಸಿದ ತೇವಾಂಶ" : "Your recorded moisture trend"}
          <small>
            {samples.length} {kn ? "ಅಳತೆಗಳು" : "readings"}
          </small>
        </span>
        <ChevronDown size={17} />
      </summary>
      <div>
        <svg
          viewBox="0 0 660 150"
          role="img"
          aria-label={
            kn
              ? "ದಾಖಲಿಸಿದ ಮಣ್ಣಿನ ತೇವಾಂಶ ಶೇಕಡಾವಾರು"
              : "Your recorded soil moisture percentages over time"
          }
        >
          {[0, 50, 100].map((value) => (
            <g key={value}>
              <line
                x1="45"
                y1={y(value)}
                x2="625"
                y2={y(value)}
                stroke="#dee7cf"
                strokeDasharray="3 5"
              />
              <text x="5" y={y(value) + 3} fontSize="9" fill="#92a27a">
                {value}%
              </text>
            </g>
          ))}
          <polyline
            points={points}
            fill="none"
            stroke="#75984c"
            strokeWidth="2"
          />
          {samples.map((sample, i) => (
            <circle
              key={sample.id}
              cx={x(i)}
              cy={y(sample.moisture)}
              r="3.5"
              fill="#f8fbea"
              stroke="#75984c"
              strokeWidth="1.5"
            >
              <title>
                {shortDate(sample.created)}: {sample.moisture}%
              </title>
            </circle>
          ))}
          <text x="45" y="143" fontSize="9" fill="#92a27a">
            {shortDate(samples[0].created)}
          </text>
          <text x="625" y="143" textAnchor="end" fontSize="9" fill="#92a27a">
            {shortDate(samples.at(-1).created)}
          </text>
        </svg>
        <p>
          {kn
            ? "ನಿಮ್ಮ ಸಾಧನದಲ್ಲಿ ದಾಖಲಿಸಿದ ಅಳತೆಗಳು ಮಾತ್ರ."
            : "Only the readings you supplied. No estimated or missing values filled in."}
        </p>
      </div>
    </details>
  );
}
