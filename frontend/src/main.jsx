import React, { useState, useEffect, useRef, useMemo } from "react";
import { createRoot } from "react-dom/client";
import {
  Leaf,
  Sprout,
  Store,
  LayoutDashboard,
  History,
  ShoppingBag,
  Settings,
  LogOut,
  ArrowUpRight,
  ArrowRight,
  Plus,
  X,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  ChevronLeft,
  Camera,
  ImagePlus,
  Droplets,
  Thermometer,
  Wind,
  FlaskConical,
  ShieldCheck,
  Clock,
  CalendarDays,
  HelpCircle,
  Info,
  Loader2,
  Menu,
  Mail,
  Phone,
  MapPin,
  RefreshCw,
  ScanLine,
  SlidersHorizontal,
  Package,
  Users,
  BookOpen,
  MessageCircle,
  Flower2,
  CloudUpload,
  Image as ImageIcon,
} from "lucide-react";
import "./styles.css";
import Dashboard, { WorkspaceHeader, VisualInsight, Brand } from "./Dashboard";
import "./dashboard.css";
import CinematicHome, { FarmerTour, Landscape } from "./Cinematic";
import { assetUrl, apiUrl, resolveMedia } from "./config";
import "./cinematic.css";
let token = localStorage.getItem("sustain_token");
const currency = (n) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(n || 0);
const number = (n) =>
  new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 }).format(n);
const date = (s) =>
  new Date(s).toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
const initials = (name) =>
  name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((x) => x[0])
    .join("")
    .toUpperCase();
const today = () =>
  new Date().toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
async function api(path, options = {}) {
  let response;
  try {
    response = await fetch(apiUrl(path), {
      ...options,
      headers: {
        ...(token
          ? { Authorization: "Bearer " + token, "X-AgriNova-Session": token }
          : {}),
        ...(!(options.body instanceof FormData)
          ? { "Content-Type": "application/json" }
          : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error("Could not reach the server. Please try again.");
  }
  let data;
  try {
    data = await response.json();
  } catch {
    throw new Error("The server could not complete that request.");
  }
  if (!response.ok)
    throw new Error(
      typeof data.detail === "string"
        ? data.detail
        : "Please check the values you entered.",
    );
  return resolveMedia(data);
}
const sensors = [
  {
    key: "moisture",
    label: "Soil moisture",
    unit: "%",
    icon: Droplets,
    min: 0,
    max: 100,
    help: "Use a calibrated soil moisture sensor. Enter the percentage shown by your device. If you do not have a reading, leave it blank. Soil texture and calibration affect how this value should be interpreted.",
  },
  {
    key: "temperature",
    label: "Temperature",
    unit: "°C",
    icon: Thermometer,
    min: -50,
    max: 80,
    help: "Enter the air temperature from your field sensor in degrees Celsius. Leave blank if it was not measured.",
  },
  {
    key: "humidity",
    label: "Air humidity",
    unit: "%",
    icon: Wind,
    min: 0,
    max: 100,
    help: "Enter relative humidity from your field sensor. Do not enter soil moisture here. Missing data can be left blank.",
  },
  {
    key: "ph",
    label: "Soil pH",
    unit: "pH",
    icon: FlaskConical,
    min: 0,
    max: 14,
    help: "Use a calibrated pH meter or a soil testing laboratory report. A Soil Health Card or your local Krishi Vigyan Kendra can help. Leave blank if unknown.",
  },
];
function Logo() {
  return <Brand />;
}
function Button({
  children,
  onClick,
  secondary = false,
  icon: Icon,
  type = "button",
  disabled = false,
  className = "",
}) {
  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      className={"btn " + (secondary ? "secondary " : "") + className}
    >
      {Icon && <Icon size={16} className={Icon === Loader2 ? "spin" : ""} />}
      {children}
    </button>
  );
}
function Badge({ children, tone = "green" }) {
  return (
    <span className={"badge " + tone}>
      <i />
      {children}
    </span>
  );
}
function Help({ text }) {
  const [open, setOpen] = useState(false);
  return (
    <span className="help-wrap">
      <button
        type="button"
        className="help"
        aria-label="Help with this field"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        onBlur={() => setOpen(false)}
      >
        <HelpCircle size={14} />
      </button>
      {open && (
        <span role="tooltip" className="help-pop">
          {text}
        </span>
      )}
    </span>
  );
}
function Field({ label, children, help }) {
  return (
    <label className="field">
      <span>
        {label}
        {help && <Help text={help} />}
      </span>
      {children}
    </label>
  );
}
function Empty({ icon: Icon = Sprout, title, text, action }) {
  return (
    <div className="empty">
      <span className="empty-icon">
        <Icon size={28} strokeWidth={1.4} />
      </span>
      <h3>{title}</h3>
      <p>{text}</p>
      {action}
    </div>
  );
}
function Metric({ label, value, icon: Icon, detail, tone = "" }) {
  return (
    <section className="metric">
      <div className="metric-top">
        <span>{label}</span>
        <span className={"metric-icon " + tone}>
          <Icon size={18} />
        </span>
      </div>
      <strong>{value}</strong>
      <p>{detail}</p>
    </section>
  );
}
function App() {
  const [authOpen, setAuthOpen] = useState(false);
  const [publicPage, setPublicPage] = useState("overview");
  function changeLang(value) {
    setLang(value);
    localStorage.setItem("sustain_lang", value);
    document.documentElement.lang = value;
  }
  const [user, setUser] = useState(null),
    [loading, setLoading] = useState(true),
    [page, setPage] = useState("overview"),
    [crops, setCrops] = useState([]),
    [listings, setListings] = useState([]),
    [orders, setOrders] = useState([]),
    [status, setStatus] = useState({}),
    [cropId, setCropId] = useState(null),
    [observationId, setObservationId] = useState(null),
    [modal, setModal] = useState(null),
    [busy, setBusy] = useState(false),
    [toast, setToast] = useState(""),
    [lang, setLang] = useState(localStorage.getItem("sustain_lang") || "en");
  const timer = useRef();
  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);
  useEffect(() => () => clearTimeout(timer.current), []);
  function notify(t) {
    setToast(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setToast(""), 6000);
  }
  async function reload() {
    const [a, b, c, d] = await Promise.all([
      api("/crops"),
      api("/listings"),
      api("/orders"),
      api("/status"),
    ]);
    setCrops(a);
    setListings(b);
    setOrders(c);
    setStatus(d);
  }
  async function authenticate(data) {
    token = data.token;
    localStorage.setItem("sustain_token", token);
    setUser(data.user);
    setCropId(null);
    setPage("overview");
    setModal(null);
    await reload();
  }
  useEffect(() => {
    (async () => {
      try {
        if (token) {
          setUser(await api("/me"));
          await reload();
        }
      } catch {
        token = null;
        localStorage.removeItem("sustain_token");
        setUser(null);
      } finally {
        setLoading(false);
      }
    })();
  }, []);
  async function logout() {
    setAuthOpen(false);
    try {
      await api("/auth/logout", { method: "POST" });
    } catch {}
    token = null;
    localStorage.removeItem("sustain_token");
    setUser(null);
    setModal(null);
    setCrops([]);
    setListings([]);
    setOrders([]);
    setPage("overview");
  }
  function go(p) {
    setPage(p);
    setObservationId(null);
    reload().catch((e) => notify(e.message));
  }
  async function perform(fn, message) {
    setBusy(true);
    try {
      await fn();
      await reload();
      setModal(null);
      if (message) notify(message);
    } catch (e) {
      notify(e.message);
    } finally {
      setBusy(false);
    }
  }
  const vendor = user?.role === "vendor";
  const crop =
    crops.find((c) => c.id === cropId) ||
    crops.find((c) => c.status === "Growing") ||
    crops[0];
  const checks = crop?.checkins || [];
  const observation =
    checks.find((x) => x.id === observationId) || checks.at(-1);
  const latest = crop?.checkins.at(-1);
  function upload(c = crop) {
    setModal({ type: "upload", crop: c?.status === "Growing" ? c : null });
  }
  function viewCrop(c) {
    setCropId(c.id);
    go("history");
  }
  async function orderAction(order, action) {
    await perform(
      () =>
        api("/orders/" + order.id, {
          method: "PATCH",
          body: JSON.stringify({ action }),
        }),
      action === "accept"
        ? "Request accepted. Contact the buyer to arrange pickup and payment."
        : action === "complete"
          ? "Request marked completed."
          : "Request cancelled.",
    );
  }
  const shared = {
    user,
    vendor,
    crops,
    crop,
    listings,
    orders,
    status,
    go,
    upload,
    viewCrop,
    setModal,
    orderAction,
    lang,
  };
  if (loading)
    return (
      <div className="loading-screen">
        <Logo />
        <Loader2 size={23} className="spin" />
        <p>Opening your workspace…</p>
      </div>
    );
  if (!user)
    return authOpen ? (
      <Auth
        onAuthenticate={authenticate}
        lang={lang}
        onLanguageChange={changeLang}
        onBack={() => setAuthOpen(false)}
      />
    ) : (
      <div className="public-shell cinematic-shell">
        <WorkspaceHeader
          page={publicPage}
          go={(p) =>
            ["overview", "guide"].includes(p)
              ? setPublicPage(p)
              : setAuthOpen(true)
          }
          onStart={() => setAuthOpen(true)}
          lang={lang}
          setLang={changeLang}
        />
        <main key={publicPage} className="page-transition">
          {publicPage === "guide" ? (
            <FarmerTour
              lang={lang}
              onStart={() => setAuthOpen(true)}
              onBack={() => setPublicPage("overview")}
            />
          ) : (
            <CinematicHome
              lang={lang}
              upload={() => setAuthOpen(true)}
              go={(p) =>
                p === "guide" ? setPublicPage("guide") : setAuthOpen(true)
              }
            />
          )}
        </main>
      </div>
    );
  return (
    <div
      className={
        "app-shell " +
        (["overview", "guide"].includes(page)
          ? "cinematic-shell"
          : "workspace-shell")
      }
    >
      <WorkspaceHeader
        page={page}
        go={go}
        user={user}
        lang={lang}
        setLang={changeLang}
        logout={logout}
      />
      <div className="main-shell">
        <main key={page} className="page-transition">
          <div className="page-heading">
            <div>
              <div className="eyebrow">
                {vendor
                  ? "BETTER CONNECTIONS. FROM THE GROUND UP."
                  : "A LITTLE CARE. A BETTER HARVEST."}
              </div>
              <h1>
                {page === "overview" ? (
                  <>
                    {lang === "kn" ? "ನಮಸ್ಕಾರ" : "Hello"},{" "}
                    {user.name.split(" ")[0]}
                    <span className="heading-dot">.</span>{" "}
                    {lang === "kn"
                      ? "ನಿಮ್ಮ ಕೃಷಿಯನ್ನು ಬೆಳೆಸೋಣ"
                      : "Let’s " + (vendor ? "connect" : "grow") + "."}
                  </>
                ) : page === "history" ? (
                  "Your crop journey."
                ) : page === "marketplace" ? (
                  lang === "kn" ? (
                    "ಮಾರುಕಟ್ಟೆ ಮತ್ತು ಖರೀದಿ ವಿನಂತಿಗಳು."
                  ) : (
                    "From farm to market."
                  )
                ) : page === "requests" ? (
                  vendor ? (
                    "Your next harvest connection."
                  ) : (
                    "Good things are coming your way."
                  )
                ) : page === "settings" ? (
                  "A space that’s yours."
                ) : (
                  "Simple steps. Thoughtful care."
                )}
              </h1>
              <p>
                {page === "overview"
                  ? vendor
                    ? "Source chilli directly from the people who grow it."
                    : "A field photo. A few readings if you have them. We’ll take it from there."
                  : page === "history"
                    ? "Real photos, real observations. Nothing filled in for you."
                    : page === "marketplace"
                      ? lang === "kn"
                        ? "ಬೆಳೆಗಳನ್ನು ವೀಕ್ಷಿಸಿ, ವಿನಂತಿಗಳನ್ನು ನಿರ್ವಹಿಸಿ ಮತ್ತು ವರದಿ ಡೌನ್‌ಲೋಡ್ ಮಾಡಿ."
                        : "Browse harvests, manage requests and download your report."
                      : page === "requests"
                        ? "Manage requests and arrange payment and pickup directly."
                        : page === "settings"
                          ? "Your account details and workspace connections."
                          : "Less form-filling. More time for what you grow."}
              </p>
            </div>
            <div className="heading-actions">
              {!vendor && ["overview", "history"].includes(page) ? (
                <Button icon={Plus} onClick={() => upload()}>
                  Upload field photo
                </Button>
              ) : (
                <span className="date-chip">
                  <CalendarDays size={15} />
                  {today()}
                </span>
              )}
            </div>
          </div>
          {page === "overview" && <CinematicHome {...shared} />}
          {page === "history" && !vendor && (
            <HistoryView
              {...shared}
              observation={observation}
              setCropId={setCropId}
              setObservationId={setObservationId}
            />
          )}
          {page === "marketplace" && (
            <>
              <Marketplace {...shared} />
              <div className="combined-requests-heading">
                <div>
                  <h3>{vendor ? "My purchase requests" : "Buyer requests"}</h3>
                  <p>
                    {vendor
                      ? "Track requests you have sent to farmers."
                      : "Review incoming requests and contact buyers."}
                  </p>
                </div>
              </div>
              <Requests {...shared} />
            </>
          )}
          {page === "settings" && (
            <SettingsView
              user={user}
              status={status}
              busy={busy}
              logout={logout}
              onTest={() =>
                perform(
                  () => api("/gemini/test", { method: "POST" }),
                  "Gemini API connection succeeded.",
                )
              }
              onSave={(b) =>
                perform(
                  async () =>
                    setUser(
                      await api("/me", {
                        method: "PUT",
                        body: JSON.stringify(b),
                      }),
                    ),
                  "Your details have been saved.",
                )
              }
            />
          )}
          {page === "guide" && (
            <FarmerTour
              lang={lang}
              onStart={() => (vendor ? go("marketplace") : upload())}
              onBack={() => go("overview")}
            />
          )}
          <footer>
            <span>
              <Leaf size={13} />
              Rooted in care. Growing with intelligence.
            </span>
            <span>
              AgriNova <i>·</i> Made for a better tomorrow
            </span>
          </footer>
        </main>
      </div>
      {modal && (
        <Modal
          title={
            {
              upload: "A little look at your field.",
              insight: "Understand what you’re seeing.",
              sell: "Your harvest. Your asking price.",
              buy: "Start a good connection.",
              contact: "Keep the conversation growing.",
              crop: "Make this crop your own.",
            }[modal.type]
          }
          subtitle={
            {
              upload:
                "Only a field photo is required. Everything else is up to you.",
              insight:
                "Guidance from your actual photo and the readings you supplied.",
              sell: "A few details, only when you’re ready to sell.",
              buy: "Send a request, then arrange the details directly with the farmer.",
              contact:
                "Contact details are shared between the buyer and farmer.",
              crop: "A name for your record. A rhythm that works for you.",
            }[modal.type]
          }
          busy={busy}
          onClose={() => !busy && setModal(null)}
        >
          {modal.type === "upload" && (
            <UploadForm
              crops={crops}
              selected={modal.crop}
              busy={busy}
              configured={status.gemini_configured}
              lang={lang}
              onSubmit={async (form) => {
                setBusy(true);
                try {
                  const data = await api("/observations/batch", {
                    method: "POST",
                    body: form,
                  });
                  await reload();
                  setCropId(data.crop_id);
                  setObservationId(data.observation.id);
                  setPage("history");
                  setModal(null);
                  notify(
                    data.analysis?.source === "gemini"
                      ? `Compared ${data.count} photos successfully.`
                      : `Saved ${data.count} photos. No AI diagnosis was made.`,
                  );
                } catch (e) {
                  notify(e.message);
                } finally {
                  setBusy(false);
                }
              }}
            />
          )}

          {modal.type === "insight" && (
            <Insight
              analysis={modal.analysis}
              onRetry={
                status.gemini_configured
                  ? () =>
                      perform(
                        () =>
                          api(
                            `/crops/${modal.cropId}/checkins/${modal.observationId}/reanalyze`,
                            { method: "POST" },
                          ),
                        "Assessment updated.",
                      )
                  : null
              }
              busy={busy}
              lang={lang}
            />
          )}
          {modal.type === "sell" && (
            <SellForm
              crop={modal.crop}
              busy={busy}
              onSubmit={(b) =>
                perform(
                  () =>
                    api("/listings", {
                      method: "POST",
                      body: JSON.stringify(b),
                    }),
                  "Your harvest is now in the marketplace.",
                )
              }
            />
          )}
          {modal.type === "buy" && (
            <BuyForm
              listing={modal.listing}
              busy={busy}
              onSubmit={(b) =>
                perform(
                  () =>
                    api("/orders", { method: "POST", body: JSON.stringify(b) }),
                  "Purchase request sent. Open My purchases to contact the farmer.",
                )
              }
            />
          )}
          {modal.type === "contact" && <Contact person={modal.person} />}
          {modal.type === "crop" && (
            <CropSettings
              crop={modal.crop}
              busy={busy}
              onSubmit={(b) =>
                perform(
                  () =>
                    api("/crops/" + modal.crop.id, {
                      method: "PATCH",
                      body: JSON.stringify(b),
                    }),
                  "Crop preferences saved.",
                )
              }
            />
          )}
        </Modal>
      )}
      {toast && (
        <div className="toast" role="status">
          <Info size={18} />
          <span>{toast}</span>
          <button aria-label="Dismiss message" onClick={() => setToast("")}>
            <X size={15} />
          </button>
        </div>
      )}
    </div>
  );
}
function FarmerHome(props) {
  return <Dashboard {...props} />;
}
function HistoryView({
  lang,
  crops,
  crop,
  observation: x,
  setCropId,
  setObservationId,
  upload,
  setModal,
}) {
  if (!crop)
    return (
      <section className="panel">
        <Empty
          icon={History}
          title="Your growing story is still unwritten."
          text="Upload a field photo to begin. Your photos, comparisons and guidance will live here."
          action={
            <Button icon={Plus} onClick={() => upload()}>
              Upload my first photo
            </Button>
          }
        />
      </section>
    );
  const checks = crop.checkins;
  const index = checks.findIndex((y) => y.id === x?.id);
  const previous = checks[index - 1];
  const due = checks.length
    ? new Date(
        new Date(checks.at(-1).created).getTime() + crop.interval * 86400000,
      )
    : null;
  return (
    <>
      <div className="history-toolbar">
        <div className="crop-select">
          <select
            aria-label="Select crop"
            value={crop.id}
            onChange={(e) => {
              setCropId(+e.target.value);
              setObservationId(null);
            }}
          >
            {crops.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          <button
            className="icon-btn"
            aria-label="Crop preferences"
            onClick={() => setModal({ type: "crop", crop })}
          >
            <SlidersHorizontal size={17} />
          </button>
        </div>
        {crop.listing_id ? (
          <Badge tone="gold">Harvest listed</Badge>
        ) : (
          <Button
            secondary
            icon={Store}
            onClick={() => setModal({ type: "sell", crop })}
          >
            Ready to sell?
          </Button>
        )}
      </div>
      <div className="history-layout">
        <aside className="panel timeline-panel">
          <h3>Your photo timeline</h3>
          <p>
            {checks.length}{" "}
            {checks.length === 1 ? "observation" : "observations"} saved by you
          </p>
          <div className="timeline">
            {[...checks].reverse().map((y, i) => (
              <button
                className={
                  "timeline-item " + (x?.id === y.id ? "selected" : "")
                }
                key={y.id}
                onClick={() => setObservationId(y.id)}
              >
                <span className="timeline-dot">
                  <Camera size={14} />
                </span>
                <span>
                  <b>{date(y.created)}</b>
                  <small>
                    {new Date(y.created).toLocaleTimeString("en-IN", {
                      hour: "2-digit",
                      minute: "2-digit",
                    })}{" "}
                    · Photo {checks.indexOf(y) + 1}
                  </small>
                </span>
                {i === 0 && <i>Latest</i>}
              </button>
            ))}
          </div>
          {crop.status === "Growing" && due && (
            <div className="next-photo">
              <Clock size={18} />
              <span>
                <b>A good time to check again</b>
                <small>
                  {date(due.toISOString())} · every {crop.interval} days
                </small>
              </span>
            </div>
          )}
        </aside>
        <div className="history-main">
          {x && (
            <>
              <section className="panel comparison-panel">
                <div className="section-title">
                  <div>
                    <h3>See your crop’s story unfold.</h3>
                    <p>Your field, seen at two moments in time.</p>
                  </div>
                  <Badge>Photo {index + 1}</Badge>
                </div>
                <div className="comparison-images">
                  {previous ? (
                    <figure>
                      <img
                        src={previous.image}
                        alt="Your previous field observation"
                      />
                      <figcaption>
                        <span>PREVIOUS PHOTO</span>
                        <b>{date(previous.created)}</b>
                      </figcaption>
                    </figure>
                  ) : (
                    <div className="baseline">
                      <Sprout size={33} strokeWidth={1.4} />
                      <h4>Your starting point.</h4>
                      <p>
                        Your first photo sets a baseline. The next one will
                        appear here for comparison.
                      </p>
                    </div>
                  )}
                  <figure>
                    <img src={x.image} alt="Your selected field observation" />
                    <figcaption>
                      <span>
                        {previous ? "CURRENT PHOTO" : "YOUR FIRST PHOTO"}
                      </span>
                      <b>{date(x.created)}</b>
                    </figcaption>
                  </figure>
                </div>
                <div className="recorded-readings">
                  {sensors.filter(
                    (s) => x[s.key] !== null && x[s.key] !== undefined,
                  ).length ? (
                    sensors
                      .filter(
                        (s) => x[s.key] !== null && x[s.key] !== undefined,
                      )
                      .map(({ key, label, unit, icon: Icon }) => (
                        <div key={key}>
                          <Icon size={16} />
                          <span>
                            <b>
                              {number(x[key])}
                              {unit === "pH" ? "" : " " + unit}
                            </b>
                            <small>{label}</small>
                          </span>
                        </div>
                      ))
                  ) : (
                    <p>
                      <Info size={14} />
                      No sensor readings were added to this photo.
                    </p>
                  )}
                </div>
                {x.notes && (
                  <div className="farmer-note">
                    <b>Your notes</b>
                    <p>{x.notes}</p>
                  </div>
                )}
              </section>
              {x.soil_image && (
                <section className="panel soil-result-panel">
                  <div className="section-title">
                    <div>
                      <h3>Soil photo assessment</h3>
                      <p>Visual estimate only, not a laboratory soil test.</p>
                    </div>
                    <Badge
                      tone={
                        x.soil_analysis?.source === "gemini" ? "green" : "gold"
                      }
                    >
                      {x.soil_analysis?.source === "gemini"
                        ? "AI estimate"
                        : "Not assessed"}
                    </Badge>
                  </div>
                  <div className="soil-result">
                    <img src={x.soil_image} alt="Uploaded soil sample" />
                    <div>
                      <h4>
                        {x.soil_analysis?.soil_type || "Soil photo saved"}
                      </h4>
                      <p>
                        {x.soil_analysis?.recommendation ||
                          x.soil_analysis?.message ||
                          "Connect Gemini to assess visible soil appearance."}
                      </p>
                      {x.soil_analysis?.visible_features?.length > 0 && (
                        <ul>
                          {x.soil_analysis.visible_features.map((v, i) => (
                            <li key={i}>{v}</li>
                          ))}
                        </ul>
                      )}
                      <small>
                        Confidence:{" "}
                        {x.soil_analysis?.confidence || "Not available"}
                      </small>
                    </div>
                  </div>
                  <p className="form-note">
                    A photo cannot measure pH, NPK, salinity or organic carbon.
                    Confirm texture with a jar test and nutrients with a soil
                    lab/KVK.
                  </p>
                </section>
              )}
              <section className="panel insight-panel">
                <div className="section-title">
                  <h3>A closer look at your crop</h3>
                  <span className="soft-icon">
                    <Leaf size={19} />
                  </span>
                </div>
                <Insight analysis={x.analysis} lang={lang} />
              </section>
            </>
          )}
        </div>
      </div>
    </>
  );
}
function Insight(props) {
  return <VisualInsight {...props} />;
}
function VendorHome(p) {
  const { listings, orders, go } = p;
  return (
    <>
      <div className="metrics-grid vendor-metrics">
        <Metric
          label="Available harvests"
          value={listings.length.toString().padStart(2, "0")}
          icon={Sprout}
          detail="Chilli, directly from the grower."
        />
        <Metric
          label="Your requests"
          value={orders.length.toString().padStart(2, "0")}
          icon={ShoppingBag}
          detail="All your direct farm connections."
        />
        <Metric
          label="Accepted requests"
          value={orders
            .filter((o) => o.status === "Accepted")
            .length.toString()
            .padStart(2, "0")}
          icon={CheckCircle2}
          tone="butter"
          detail="Ready for the next conversation."
        />
      </div>
      <section className="vendor-hero">
        <div className="hero-photo" />
        <div className="hero-overlay" />
        <div className="hero-content">
          <span className="hero-eyebrow">
            <i />
            GROWN WITH CARE. CONNECTED DIRECTLY.
          </span>
          <h2>
            Good business starts
            <br />
            with good connections.
          </h2>
          <p>
            Meet the people behind your produce.
            <br />
            Source chilli directly from real growers.
          </p>
          <Button onClick={() => go("marketplace")} icon={Store}>
            Explore the marketplace
            <ArrowUpRight size={16} />
          </Button>
        </div>
      </section>
      <section className="panel marketplace-preview">
        <div className="section-title">
          <div>
            <h3>Fresh from the farm</h3>
            <p>
              {listings.length
                ? "Harvests that farmers have actually listed."
                : "New listings will appear when farmers add their harvests."}
            </p>
          </div>
          <button className="text-link" onClick={() => go("marketplace")}>
            View marketplace
            <ArrowUpRight size={14} />
          </button>
        </div>
        {listings.length ? (
          <div className="market-grid">
            {listings.slice(0, 3).map((l) => (
              <ListingCard key={l.id} listing={l} {...p} />
            ))}
          </div>
        ) : (
          <Empty
            icon={Store}
            title="The next harvest is on its way."
            text="There are no harvests listed yet. When a farmer lists a crop, you can request it and connect directly."
          />
        )}
      </section>
    </>
  );
}
function Marketplace(p) {
  const { listings, vendor, crops, setModal, go, lang = "en" } = p;
  const [search, setSearch] = useState("");
  async function downloadReport() {
    try {
      const r = await fetch(apiUrl("/reports/download"), {
        headers: token
          ? { Authorization: "Bearer " + token, "X-AgriNova-Session": token }
          : {},
      });
      if (!r.ok) throw new Error("Report download failed.");
      const blob = await r.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = "agrinova-report.csv";
      a.click();
      URL.revokeObjectURL(url);
    } catch (e) {
      alert(e.message || "Could not download report.");
    }
  }
  const filtered = listings.filter((l) =>
    (l.name + " " + l.farmer + " " + l.location)
      .toLowerCase()
      .includes(search.toLowerCase()),
  );
  return (
    <>
      <div className="market-banner">
        <span className="market-icon">
          <Store size={28} />
        </span>
        <div>
          <h3>
            {vendor
              ? "Closer to the farm. Better for everyone."
              : "You grow it. You set the price."}
          </h3>
          <p>
            {vendor
              ? "Browse real farmer listings, request a quantity and start a conversation."
              : "Selling details are only needed when your harvest is ready."}
          </p>
        </div>
        {!vendor && (
          <Button
            icon={Plus}
            onClick={() => {
              const c = crops.find((c) => !c.listing_id && c.checkins.length);
              c ? setModal({ type: "sell", crop: c }) : go("history");
            }}
          >
            List my harvest
          </Button>
        )}
      </div>
      <div className="market-toolbar">
        <h3>
          {lang === "kn" ? "ಲಭ್ಯವಿರುವ ಬೆಳೆಗಳು" : "Available harvests"}{" "}
          <span className="count-pill">{filtered.length}</span>
        </h3>
        <input
          aria-label="Search harvests"
          type="search"
          placeholder="Search harvests or farmers"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <button className="report-download" onClick={downloadReport}>
          ↓ {lang === "kn" ? "ವರದಿ ಡೌನ್‌ಲೋಡ್" : "Download report"}
        </button>
      </div>
      {filtered.length ? (
        <div className="market-grid">
          {filtered.map((l) => (
            <ListingCard key={l.id} listing={l} {...p} />
          ))}
        </div>
      ) : (
        <section className="panel">
          <Empty
            icon={Store}
            title={
              search
                ? "No matching harvests."
                : "Real connections start with a real harvest."
            }
            text={
              search
                ? "Try a different name or clear your search."
                : vendor
                  ? "No farmers have listed a harvest yet. Check back as growers add their crops."
                  : "Your harvest will appear here after you list it from Crop history."
            }
          />
        </section>
      )}
    </>
  );
}
function ListingCard({ listing: l, vendor, user, setModal }) {
  return (
    <article className="listing-card">
      <div className="listing-photo">
        {l.image && (
          <img src={l.image} alt={"Field photo uploaded by " + l.farmer} />
        )}
        <Badge>Available</Badge>
        <span>FARMER-UPLOADED FIELD PHOTO</span>
      </div>
      <div className="listing-body">
        {l.location && (
          <p className="listing-location">
            <MapPin size={13} />
            {l.location}
          </p>
        )}
        <h3>{l.name}</h3>
        {l.description && (
          <p className="listing-description">{l.description}</p>
        )}
        <div className="listing-farmer">
          <span className="avatar small">{initials(l.farmer)}</span>
          <span>
            <small>GROWN BY</small>
            <b>{l.farmer}</b>
          </span>
          <Sprout size={18} />
        </div>
        <div className="listing-price">
          <span>
            <b>
              {currency(l.price)}
              <small> / kg</small>
            </b>
            <span>{number(l.quantity)} kg available</span>
          </span>
          {vendor ? (
            <Button
              icon={ShoppingBag}
              onClick={() => setModal({ type: "buy", listing: l })}
            >
              Request harvest
            </Button>
          ) : (
            <Badge tone="gold">
              {l.farmer_id === user.id ? "Your listing" : "Farmer harvest"}
            </Badge>
          )}
        </div>
      </div>
    </article>
  );
}
function Requests({ orders, vendor, setModal, orderAction }) {
  return (
    <section className="panel requests-panel">
      {!orders.length ? (
        <Empty
          icon={ShoppingBag}
          title={
            vendor
              ? "Your first connection is still ahead."
              : "No buyer requests just yet."
          }
          text={
            vendor
              ? "Request a harvest from the marketplace. The farmer’s contact details will appear here."
              : "List your harvest when you’re ready. Vendor requests and contact details will appear here."
          }
        />
      ) : (
        orders.map((o) => (
          <article className="request-card" key={o.id}>
            <div className="request-main">
              <span className="request-icon">
                <Package size={24} />
              </span>
              <div>
                <small>
                  REQUEST #{String(o.id).padStart(4, "0")} · {date(o.created)}
                </small>
                <h3>{o.crop}</h3>
                <p>
                  {vendor
                    ? "From " + o.farmer.name
                    : "Requested by " + o.vendor.name}{" "}
                  <i>·</i> {number(o.quantity)} kg <i>·</i> {currency(o.total)}
                </p>
              </div>
              <Badge
                tone={
                  o.status === "Requested"
                    ? "gold"
                    : o.status === "Cancelled"
                      ? "gray"
                      : "green"
                }
              >
                {o.status}
              </Badge>
            </div>
            <div className="request-actions">
              <span>
                <Info size={14} />
                Payment and pickup are arranged directly.
              </span>
              <div>
                <Button
                  secondary
                  icon={MessageCircle}
                  onClick={() =>
                    setModal({
                      type: "contact",
                      person: vendor ? o.farmer : o.vendor,
                    })
                  }
                >
                  Contact {vendor ? "farmer" : "buyer"}
                </Button>
                {!vendor && o.status === "Requested" && (
                  <Button icon={Check} onClick={() => orderAction(o, "accept")}>
                    Accept request
                  </Button>
                )}
                {!vendor && o.status === "Accepted" && (
                  <Button
                    icon={CheckCircle2}
                    onClick={() => orderAction(o, "complete")}
                  >
                    Mark completed
                  </Button>
                )}
                {["Requested", "Accepted"].includes(o.status) && (
                  <button
                    className="text-link cancel"
                    onClick={() => orderAction(o, "cancel")}
                  >
                    {!vendor && o.status === "Requested"
                      ? "Decline"
                      : "Cancel request"}
                  </button>
                )}
              </div>
            </div>
          </article>
        ))
      )}
    </section>
  );
}
function SettingsView({ user, status, busy, onSave, onTest, logout }) {
  return (
    <div className="settings-grid">
      <section className="panel settings-card">
        <div className="section-title">
          <div>
            <h3>Your account</h3>
            <p>Only add contact details if you want to share them.</p>
          </div>
          <span className="avatar">{initials(user.name)}</span>
        </div>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            onSave(Object.fromEntries(new FormData(e.target)));
          }}
        >
          <Field label="Your name">
            <input
              name="name"
              defaultValue={user.name}
              required
              minLength="2"
              maxLength="150"
            />
          </Field>
          <Field label="Email address">
            <input value={user.email} disabled readOnly />
          </Field>
          <div className="form-grid">
            <Field label="Phone (optional)">
              <input
                name="phone"
                type="tel"
                defaultValue={user.phone}
                maxLength="30"
                placeholder="Add a contact number"
              />
            </Field>
            <Field label="Location (optional)">
              <input
                name="location"
                defaultValue={user.location}
                maxLength="150"
                placeholder="Add your district or town"
              />
            </Field>
          </div>
          <p className="form-note">
            Your email is shared with the other party after a purchase request.
            Your phone and location are optional.
          </p>
          <Button type="submit" icon={busy ? Loader2 : Check} disabled={busy}>
            Save details
          </Button>
        </form>
        <button className="signout" onClick={logout}>
          <LogOut size={16} />
          Sign out
        </button>
      </section>
      <section className="panel settings-card">
        <span className="soft-icon">
          <ScanLine size={25} />
        </span>
        <h3 className="settings-heading">Quietly working behind the scenes.</h3>
        <p>Nothing is inferred just to fill a dashboard.</p>
        <div className="integration">
          <span>
            <b>Image assessments</b>
            <small>
              Gemini · {status.gemini_model || "gemini-3.5-flash-lite"} ·
              server-side key
            </small>
          </span>
          <Badge tone={status.gemini_configured ? "green" : "gold"}>
            {status.gemini_configured ? "Key configured" : "Key missing"}
          </Badge>
        </div>
        <Button
          secondary
          icon={ScanLine}
          disabled={busy || !status.gemini_configured}
          onClick={onTest}
        >
          {busy ? "Testing connection…" : "Test Gemini connection"}
        </Button>
        <p className="form-note">
          This test checks whether the configured model can answer a small text
          request. A successful test confirms API access; upload a crop photo to
          verify image analysis.
        </p>
        <div className="integration">
          <span>
            <b>Your data</b>
            <small>Photos and readings you add</small>
          </span>
          <Badge>Saved persistently</Badge>
        </div>
        <details className="technical">
          <summary>
            Technical connection details
            <ChevronDown size={14} />
          </summary>
          <p>
            Database: {status.database}. Model:{" "}
            <code>{status.gemini_model || "gemini-3.5-flash-lite"}</code>. Set{" "}
            <code>GEMINI_API_KEY</code> and optionally <code>GEMINI_MODEL</code>{" "}
            in the backend environment, then restart FastAPI. API keys never
            belong in the React frontend. MySQL is configured through the
            server’s <code>DATABASE_URL</code>.
          </p>
        </details>
        <div className="privacy-note">
          <ShieldCheck size={20} />
          <p>
            Missing sensor readings stay missing. We don’t invent crop
            conditions, field records, farmer profiles or market listings.
          </p>
        </div>
      </section>
    </div>
  );
}
function Guide({ vendor }) {
  return (
    <>
      <div className="guide-hero">
        <span className="soft-icon">
          <BookOpen size={27} />
        </span>
        <div>
          <span className="eyebrow">START SMALL. GROW WITH CONFIDENCE.</span>
          <h2>
            {vendor ? (
              <>
                Good connections.
                <br />
                Without the complications.
              </>
            ) : (
              <>
                Your field is the starting point.
                <br />
                Not a form.
              </>
            )}
          </h2>
          <p>
            {vendor
              ? "Browse a harvest. Request what you need. Connect directly."
              : "Bring a photo. Add readings if you have them. Build a story over time."}
          </p>
        </div>
        <Sprout size={110} strokeWidth={0.8} />
      </div>
      <div className="guide-grid">
        {(vendor
          ? [
              [
                Store,
                "Find a real harvest",
                "The marketplace only contains harvests listed by farmers. There are no example sellers, prices or quantities.",
              ],
              [
                ShoppingBag,
                "Request what you need",
                "Choose a quantity and review the crop total. A request is not a payment.",
              ],
              [
                MessageCircle,
                "Talk directly",
                "After sending a request, contact the farmer by email or their optional phone number. Agree grading, payment and pickup before completion.",
              ],
            ]
          : [
              [
                Camera,
                "One clear field photo",
                "Take a photo in daylight. Include the whole plant, plus affected leaves when possible. Use the same plants for follow-up photos. JPG, PNG or WebP, up to 10 MB.",
              ],
              [
                Droplets,
                "Only readings you actually have",
                "Soil moisture, temperature, humidity and pH are optional. Use your own sensor device or lab results. Leave unknown values blank. For soil testing, ask your local KVK or agricultural extension office.",
              ],
              [
                History,
                "Follow the changes",
                "Add another photo every 5 or 10 days. Your actual photos are displayed side by side. When Gemini is connected, it can offer a cautious comparison and practical next steps.",
              ],
              [
                ShieldCheck,
                "Observe first. Treat thoughtfully.",
                "A photo cannot confirm every pest, disease or nutrient issue. Validate treatment with an agronomist. Image assessment is unavailable until the backend has a working Gemini connection.",
              ],
              [
                Store,
                "Sell when you’re ready",
                "Use Ready to sell in Crop history. Only then do we ask for harvested kilograms and your asking price. Vendor requests and direct contact appear in Buyer requests.",
              ],
            ]
        ).map(([Icon, title, text], i) => (
          <section className="panel guide-card" key={title}>
            <span className="guide-number">0{i + 1}</span>
            <span className="soft-icon">
              <Icon size={23} />
            </span>
            <h3>{title}</h3>
            <p>{text}</p>
          </section>
        ))}
      </div>
    </>
  );
}
function Modal({ title, subtitle, onClose, children, busy }) {
  const ref = useRef(),
    close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const previous = document.activeElement;
    ref.current?.focus();
    const old = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") close.current();
      if (e.key === "Tab") {
        const els = [
          ...ref.current.querySelectorAll(
            "button:not(:disabled),input:not(:disabled),select:not(:disabled),textarea:not(:disabled),a[href]",
          ),
        ].filter((x) => x.offsetParent !== null);
        if (!els.length) return e.preventDefault();
        if (
          e.shiftKey &&
          (document.activeElement === els[0] ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          els.at(-1).focus();
        } else if (
          !e.shiftKey &&
          (document.activeElement === els.at(-1) ||
            document.activeElement === ref.current)
        ) {
          e.preventDefault();
          els[0].focus();
        }
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = old;
      document.removeEventListener("keydown", onKey);
      previous?.focus();
    };
  }, []);
  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => e.target === e.currentTarget && onClose()}
    >
      <section
        className="modal"
        ref={ref}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-label={title}
      >
        <div className="modal-top">
          <span className="soft-icon">
            <Leaf size={23} />
          </span>
          <button
            className="icon-btn"
            disabled={busy}
            aria-label="Close dialog"
            onClick={onClose}
          >
            <X size={21} />
          </button>
        </div>
        <h2>{title}</h2>
        <p className="modal-subtitle">{subtitle}</p>
        {children}
      </section>
    </div>
  );
}
function UploadForm({
  crops,
  selected,
  busy,
  onSubmit,
  configured,
  lang = "en",
}) {
  const [files, setFiles] = useState([]),
    [soilFile, setSoilFile] = useState(null),
    [soilPreview, setSoilPreview] = useState(""),
    [error, setError] = useState(""),
    [showSensors, setShowSensors] = useState(false),
    [selectedCrop, setSelectedCrop] = useState(selected?.id || "");
  const previews = useMemo(
    () => files.map((file) => ({ file, url: URL.createObjectURL(file) })),
    [files],
  );
  useEffect(
    () => () => previews.forEach((x) => URL.revokeObjectURL(x.url)),
    [previews],
  );
  function addFiles(list) {
    const incoming = [...list];
    if (!incoming.length) return;
    const valid = [];
    for (const f of incoming) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(f.type)) {
        setError("Choose JPG, PNG or WebP photos only.");
        continue;
      }
      if (f.size > 10 * 1024 * 1024) {
        setError("Each photo must be smaller than 10 MB.");
        continue;
      }
      valid.push(f);
    }
    setFiles((old) => {
      const next = [...old, ...valid];
      if (next.length > 30) {
        setError("Please select up to 30 photos in one comparison.");
        return next.slice(0, 30);
      }
      return next;
    });
    if (valid.length) setError("");
  }
  function submit(e) {
    e.preventDefault();
    if (!files.length) {
      setError(
        lang === "kn"
          ? "ದಯವಿಟ್ಟು ಕನಿಷ್ಠ ಒಂದು ಫೋಟೋ ಆಯ್ಕೆಮಾಡಿ."
          : "Please choose at least one field photo.",
      );
      return;
    }
    const form = new FormData(e.target);
    for (const [k, v] of [...form.entries()])
      if (typeof v === "string" && v.trim() === "") form.delete(k);
    form.delete("image");
    files.forEach((f) => form.append("images", f));
    if (selectedCrop) form.set("crop_id", selectedCrop);
    else form.delete("crop_id");
    if (soilFile) form.set("soil_image", soilFile);
    form.set("language", lang);
    onSubmit(form);
  }
  return (
    <form onSubmit={submit}>
      {crops.some((c) => c.status === "Growing") && (
        <Field
          label={lang === "kn" ? "ಯಾವ ಬೆಳೆಗೆ ಸೇರಿಸಬೇಕು?" : "Add these photos to"}
        >
          <select
            value={selectedCrop}
            onChange={(e) => setSelectedCrop(e.target.value)}
            aria-label="Crop record"
          >
            {crops
              .filter((c) => c.status === "Growing")
              .map((c) => (
                <option value={c.id} key={c.id}>
                  {c.name}
                </option>
              ))}
            <option value="">
              {lang === "kn" ? "ಹೊಸ ಬೆಳೆ ದಾಖಲಿಸಿ" : "Start a new crop record"}
            </option>
          </select>
        </Field>
      )}
      <div
        className={"photo-drop " + (files.length ? "has-photo" : "")}
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => {
          e.preventDefault();
          addFiles(e.dataTransfer.files);
        }}
      >
        <label className="photo-drop-label">
          <span className="upload-symbol">
            <CloudUpload size={29} strokeWidth={1.5} />
          </span>
          <b>
            {lang === "kn"
              ? "ನಿಮ್ಮ ಹೊಲದ ಫೋಟೋಗಳನ್ನು ಸೇರಿಸಿ"
              : "Add photos of your field"}
          </b>
          <span>
            {lang === "kn"
              ? "ಒಂದೇ ಬಾರಿ ಹಲವು ಫೋಟೋಗಳನ್ನು ಆಯ್ಕೆಮಾಡಿ"
              : "Select multiple photos in one go, or drag them here"}
          </span>
          <small>JPG, PNG or WebP · Up to 30 photos · 10 MB each</small>
          <input
            aria-label="Field photos"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            onChange={(e) => addFiles(e.target.files)}
          />
        </label>
      </div>
      {files.length > 0 && (
        <>
          <p className="selected-file">
            <CheckCircle2 size={14} />
            {files.length}{" "}
            {lang === "kn"
              ? "ಫೋಟೋಗಳು ಆಯ್ಕೆಯಾಗಿವೆ"
              : "photos selected for one comparison"}
          </p>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill,minmax(88px,1fr))",
              gap: 8,
              margin: "10px 0",
            }}
          >
            {previews.map((x, i) => (
              <div key={i} style={{ position: "relative" }}>
                <img
                  src={x.url}
                  alt={`Selected field photo ${i + 1}`}
                  style={{
                    width: "100%",
                    height: 88,
                    objectFit: "cover",
                    borderRadius: 10,
                  }}
                />
                <button
                  type="button"
                  aria-label={`Remove photo ${i + 1}`}
                  onClick={() =>
                    setFiles((old) => old.filter((_, j) => j !== i))
                  }
                  style={{ position: "absolute", right: 4, top: 4 }}
                >
                  ×
                </button>
                <small>Photo {i + 1}</small>
              </div>
            ))}
          </div>
          <button
            type="button"
            className="text-link"
            onClick={() =>
              document.getElementById("add-more-field-photos")?.click()
            }
          >
            {lang === "kn" ? "ಇನ್ನಷ್ಟು ಫೋಟೋ ಸೇರಿಸಿ" : "Add more photos"}
          </button>
          <input
            id="add-more-field-photos"
            hidden
            type="file"
            multiple
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => addFiles(e.target.files)}
          />
        </>
      )}
      <div className="soil-upload">
        <div>
          <b>
            {lang === "kn" ? "ಮಣ್ಣಿನ ಫೋಟೋ" : "Soil photo"}{" "}
            <span className="optional-label">
              {lang === "kn" ? "ಐಚ್ಛಿಕ" : "Optional"}
            </span>
          </b>
          <small>
            {lang === "kn"
              ? "ಮಣ್ಣಿನ ಮೇಲ್ಮೈಯ ಸ್ಪಷ್ಟ ಫೋಟೋ ತೆಗೆದುಕೊಳ್ಳಿ."
              : "A clear close-up of the soil surface."}
          </small>
        </div>
        <label className="soil-file-button">
          <Camera size={15} />
          {lang === "kn" ? "ಮಣ್ಣಿನ ಫೋಟೋ ಸೇರಿಸಿ" : "Add soil photo"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(e) => {
              const f = e.target.files[0];
              if (!f) return;
              if (f.size > 10 * 1024 * 1024) {
                setError("Soil photo must be smaller than 10 MB.");
                return;
              }
              setSoilFile(f);
              setSoilPreview(URL.createObjectURL(f));
              setError("");
            }}
          />
        </label>
        {soilPreview && (
          <div className="soil-preview">
            <img src={soilPreview} alt="Selected soil sample" />
            <button
              type="button"
              onClick={() => {
                setSoilFile(null);
                setSoilPreview("");
              }}
            >
              Remove
            </button>
          </div>
        )}
      </div>
      {error && (
        <p className="form-error" role="alert">
          {error}
        </p>
      )}
      <div className="photo-tip">
        <Camera size={15} />
        <p>
          {lang === "kn"
            ? "ಹಗಲಿನ ಬೆಳಕಿನಲ್ಲಿ ಸ್ಪಷ್ಟವಾದ ಫೋಟೋಗಳನ್ನು ತೆಗೆದುಕೊಳ್ಳಿ."
            : "Daylight and clear photos help. Add different angles or close-ups if useful."}
          <Help text="The system compares all selected photos together. Include healthy and affected areas, and leaf undersides where relevant." />
        </p>
      </div>
      <button
        type="button"
        className={"sensor-toggle " + (showSensors ? "expanded" : "")}
        onClick={() => setShowSensors(!showSensors)}
        aria-expanded={showSensors}
      >
        <span className="sensor-toggle-icon">
          <SlidersHorizontal size={19} />
        </span>
        <span>
          <b>{lang === "kn" ? "ಸೆನ್ಸರ್ ಮಾಹಿತಿ ಸೇರಿಸಿ" : "Add sensor data"}</b>
          <small>
            {lang === "kn"
              ? "ಇದ್ದರೆ ಮಾತ್ರ ಸೇರಿಸಿ."
              : "Optional. Leave unknown readings blank."}
          </small>
        </span>
        <span className="optional-label">Optional</span>
        <ChevronDown size={16} />
      </button>
      <div className={"sensor-fields " + (!showSensors ? "is-hidden" : "")}>
        <div className="form-grid">
          {sensors.map((s) => (
            <Field
              key={s.key}
              label={s.label + " (" + s.unit + ")"}
              help={s.help}
            >
              <input
                name={s.key}
                type="number"
                step="0.1"
                min={s.min}
                max={s.max}
                placeholder="Not measured"
              />
            </Field>
          ))}
        </div>
        <Field label="Other readings or field notes (optional)">
          <textarea
            name="notes"
            rows="3"
            maxLength={3000}
            placeholder="Measured readings with units, or what you noticed."
          />
        </Field>
      </div>
      {!configured && (
        <p className="connection-note">
          <Info size={14} />
          Photos will be saved, but combined AI comparison requires Gemini to be
          connected.
        </p>
      )}
      <div className="form-end">
        <span>
          <ShieldCheck size={14} />
          {lang === "kn" ? "ನಿಮ್ಮ ನಿಜವಾದ ಮಾಹಿತಿ ಮಾತ್ರ" : "Only your actual data"}
        </span>
        <Button type="submit" icon={busy ? Loader2 : ScanLine} disabled={busy}>
          {busy
            ? lang === "kn"
              ? "ಹೋಲಿಕೆ ನಡೆಯುತ್ತಿದೆ…"
              : configured
                ? "Comparing your photos…"
                : "Saving your photos…"
            : lang === "kn"
              ? "ಎಲ್ಲಾ ಫೋಟೋಗಳನ್ನು ಹೋಲಿಸಿ"
              : configured
                ? "Compare all photos"
                : "Save field photos"}
        </Button>
      </div>
    </form>
  );
}
function SellForm({ crop, busy, onSubmit }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        onSubmit({
          crop_id: crop.id,
          quantity: +f.quantity,
          price: +f.price,
          ready: f.ready === "on",
          description: f.description,
        });
      }}
    >
      <div className="crop-summary">
        <Sprout size={23} />
        <span>
          <b>{crop.name}</b>
          <small>Your own crop record</small>
        </span>
      </div>
      <div className="form-grid">
        <Field label="Quantity available (kg)">
          <input
            type="number"
            name="quantity"
            min="0.01"
            step="0.01"
            placeholder="Harvested kilograms"
            required
          />
        </Field>
        <Field label="Asking price (₹ / kg)">
          <input
            type="number"
            name="price"
            min="0.01"
            step="0.01"
            placeholder="Your price per kilogram"
            required
          />
        </Field>
      </div>
      <Field label="Pickup or quality details (optional)">
        <textarea
          name="description"
          rows="3"
          maxLength={2000}
          placeholder="Anything you’d like buyers to know"
        />
      </Field>
      <label className="confirm-checkbox">
        <input name="ready" type="checkbox" required />
        <span>My crop is harvested and ready to sell.</span>
      </label>
      <div className="form-end">
        <span>
          <Store size={14} />
          Direct from your farm.
        </span>
        <Button
          type="submit"
          disabled={busy}
          icon={busy ? Loader2 : ArrowUpRight}
        >
          {busy ? "Listing…" : "List my harvest"}
        </Button>
      </div>
    </form>
  );
}
function BuyForm({ listing: l, busy, onSubmit }) {
  const [q, setQ] = useState("");
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        onSubmit({ listing_id: l.id, quantity: +q });
      }}
    >
      <div className="crop-summary">
        <Sprout size={23} />
        <span>
          <b>{l.name}</b>
          <small>Grown by {l.farmer}</small>
        </span>
        <Badge>Available</Badge>
      </div>
      <Field label={`Quantity to request · ${number(l.quantity)} kg available`}>
        <input
          type="number"
          min="0.01"
          max={l.quantity}
          step="0.01"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Kilograms to request"
          required
        />
      </Field>
      <div className="purchase-summary">
        <div>
          <span>Asking price</span>
          <b>{currency(l.price)} / kg</b>
        </div>
        <div>
          <span>Crop total</span>
          <b>{q ? currency(+q * l.price) : "—"}</b>
        </div>
      </div>
      <p className="form-note">
        This is a purchase request, not a payment. Contact the farmer after
        sending to agree grading, pickup and payment. Transport is not included.
      </p>
      <div className="form-end">
        <span>
          <Users size={14} />
          Connect directly.
        </span>
        <Button
          type="submit"
          disabled={busy}
          icon={busy ? Loader2 : ArrowUpRight}
        >
          {busy ? "Sending…" : "Send purchase request"}
        </Button>
      </div>
    </form>
  );
}
function CropSettings({ crop, busy, onSubmit }) {
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        const f = Object.fromEntries(new FormData(e.target));
        onSubmit({ name: f.name, interval: +f.interval });
      }}
    >
      <Field label="Crop record name">
        <input name="name" defaultValue={crop.name} maxLength={150} required />
      </Field>
      <Field label="Suggested photo interval">
        <select name="interval" defaultValue={crop.interval}>
          <option value="5">Every 5 days</option>
          <option value="10">Every 10 days</option>
        </select>
      </Field>
      <p className="form-note">
        The first upload date is the start of your photo record, not an assumed
        planting date. You can add a photo at any time.
      </p>
      <div className="form-end">
        <span />
        <Button type="submit" disabled={busy} icon={busy ? Loader2 : Check}>
          Save preferences
        </Button>
      </div>
    </form>
  );
}
function Contact({ person: p }) {
  return (
    <div className="contact-view">
      <span className="avatar huge">{initials(p.name)}</span>
      <h3>{p.name}</h3>
      {p.location && (
        <p>
          <MapPin size={14} />
          {p.location}
        </p>
      )}
      <a className="contact-link" href={"mailto:" + p.email}>
        <Mail size={19} />
        <span>
          <small>EMAIL ADDRESS</small>
          {p.email}
        </span>
        <ArrowUpRight size={17} />
      </a>
      {p.phone && (
        <a className="contact-link" href={"tel:" + p.phone}>
          <Phone size={19} />
          <span>
            <small>PHONE</small>
            {p.phone}
          </span>
          <ArrowUpRight size={17} />
        </a>
      )}
      <div className="privacy-note">
        <ShieldCheck size={20} />
        <p>
          Confirm crop quality and identity before paying. Agree weighing,
          pickup and payment directly. AgriNova does not process payments.
        </p>
      </div>
    </div>
  );
}
function Auth({ onAuthenticate, lang = "en", onLanguageChange, onBack }) {
  const [signup, setSignup] = useState(false),
    [role, setRole] = useState("farmer"),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError("");
    const form = Object.fromEntries(new FormData(e.target));
    try {
      await onAuthenticate(
        await api(signup ? "/auth/signup" : "/auth/login", {
          method: "POST",
          body: JSON.stringify({ ...form, role }),
        }),
      );
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }
  return (
    <div className="auth-page">
      <Landscape />
      <section className="auth-main">
        <button className="auth-back" onClick={onBack}>
          <ChevronLeft size={15} /> Back to farm
        </button>
        <button
          className="language-switch auth-language"
          onClick={() => onLanguageChange?.(lang === "en" ? "kn" : "en")}
        >
          {lang === "en" ? "ಕನ್ನಡ" : "English"}
        </button>
        <div className="auth-mobile-logo">
          <Logo />
        </div>
        <div className="auth-form">
          <div className="auth-kicker">
            <span /> GROW WITH US
          </div>
          <h2>{signup ? <>Let’s get growing.</> : <>Back to your farm.</>}</h2>
          <p>
            {signup
              ? "Your farm. Your photos. Your own space."
              : "A little closer to your next growing chapter."}
          </p>
          <div className="auth-tabs">
            <button
              className={!signup ? "selected" : ""}
              onClick={() => {
                setSignup(false);
                setError("");
              }}
            >
              {lang === "kn" ? "ಲಾಗಿನ್" : "Sign in"}
            </button>
            <button
              className={signup ? "selected" : ""}
              onClick={() => {
                setSignup(true);
                setError("");
              }}
            >
              {lang === "kn" ? "ಖಾತೆ ರಚಿಸಿ" : "Create account"}
            </button>
          </div>
          <span className="role-label">
            {lang === "kn" ? "ನಾನು" : "I’M HERE AS A"}
          </span>
          <div className="role-options">
            {[
              ["farmer", Sprout, "Farmer", "Observe. Grow. Sell."],
              ["vendor", Store, "Vendor", "Find. Connect. Buy."],
            ].map(([id, Icon, title, desc]) => (
              <button
                type="button"
                aria-pressed={role === id}
                className={role === id ? "selected" : ""}
                key={id}
                onClick={() => {
                  setRole(id);
                  setError("");
                }}
              >
                <Icon size={24} strokeWidth={1.5} />
                <span>
                  <b>{title}</b>
                  <small>{desc}</small>
                </span>
                {role === id ? (
                  <span className="role-check">
                    <Check size={10} />
                  </span>
                ) : (
                  <span className="role-radio" />
                )}
              </button>
            ))}
          </div>
          <form onSubmit={submit}>
            {signup && (
              <Field label="Your name">
                <input
                  name="name"
                  autoComplete="name"
                  placeholder="Full name"
                  minLength="2"
                  maxLength="150"
                  required
                />
              </Field>
            )}
            <Field label="Email address">
              <input
                type="email"
                name="email"
                autoComplete="email"
                placeholder="Your email address"
                maxLength="190"
                required
              />
            </Field>
            <Field label="Password">
              <input
                type="password"
                name="password"
                autoComplete={signup ? "new-password" : "current-password"}
                minLength={signup ? 8 : 1}
                maxLength={128}
                placeholder={signup ? "At least 8 characters" : "Your password"}
                required
              />
            </Field>
            {error && (
              <p className="form-error" role="alert">
                {error}
              </p>
            )}
            <Button
              type="submit"
              disabled={busy}
              icon={busy ? Loader2 : ArrowRight}
            >
              {busy
                ? "Just a moment…"
                : signup
                  ? "Create my " + role + " account"
                  : "Sign in as a " + role}
            </Button>
          </form>
          <p className="auth-small">
            <ShieldCheck size={14} />
            {signup
              ? "No phone, acreage or financial details needed."
              : "Your farm. Your data. One simple workspace."}
          </p>
          <div className="auth-bottom-note">
            <Leaf size={16} />
            <p>
              Start with what you have.
              <br />
              <b>We’ll grow from there.</b>
            </p>
          </div>
        </div>
        <footer className="auth-footer">
          AgriNova <i>·</i> Rooted in a better tomorrow.
        </footer>
      </section>
    </div>
  );
}
createRoot(document.getElementById("root")).render(<App />);
