import React, { useEffect, useRef, useState } from "react";
import {
  ArrowUpRight,
  ArrowRight,
  ArrowLeft,
  Camera,
  Sprout,
  Store,
  ScanLine,
  Plus,
  X,
  Volume2,
  Check,
  ShieldCheck,
  Move,
  Box,
  ChevronRight,
} from "lucide-react";
import { assetUrl } from "./config";
const FieldScene = React.lazy(() => import("./FieldScene"));

export function Landscape() {
  const ref = useRef();
  useEffect(() => {
    const el = ref.current;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e) => {
      if (e.pointerType === "touch") return;
      const x = (e.clientX / window.innerWidth - 0.5) * 12,
        y = (e.clientY / window.innerHeight - 0.5) * 9;
      el.style.setProperty("--pan-x", x + "px");
      el.style.setProperty("--pan-y", y + "px");
    };
    const reset = () => {
      el.style.setProperty("--pan-x", "0px");
      el.style.setProperty("--pan-y", "0px");
    };
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("blur", reset);
    };
  }, []);
  return (
    <div className="landscape" ref={ref} aria-hidden="true">
      <img
        className="landscape-base"
        src={assetUrl("images/farm-world.jpg")}
        alt=""
        fetchPriority="high"
      />
      <img
        className="landscape-foreground"
        src={assetUrl("images/farm-world.jpg")}
        alt=""
      />
      <div className="landscape-haze" />
      <div className="landscape-shade" />
      <div className="landscape-grain" />
    </div>
  );
}

export default function CinematicHome({ user, lang = "en", upload, go }) {
  const kn = lang === "kn",
    vendor = user?.role === "vendor";
  const [show3d, setShow3d] = useState(false);
  const closeRef = useRef(),
    triggerRef = useRef();
  useEffect(() => {
    if (!show3d) return;
    const previous = document.activeElement;
    closeRef.current?.focus();
    const key = (e) => {
      if (e.key === "Escape") setShow3d(false);
      if (e.key === "Tab") {
        const elements = [
          ...document.querySelectorAll(
            '.field-preview button,.field-preview [tabindex="0"]',
          ),
        ];
        const first = elements[0],
          last = elements.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    document.addEventListener("keydown", key);
    return () => {
      document.removeEventListener("keydown", key);
      previous?.focus();
    };
  }, [show3d]);
  const primary = () => (vendor ? go("marketplace") : upload());
  return (
    <div className="cinematic-home">
      <Landscape />
      <div className="scene-topline">
        <span className="scene-status-dot" />
        {kn ? "ಭಾರತೀಯ ರೈತರಿಗಾಗಿ" : "A LITTLE CLOSER TO NATURE"}
      </div>
      <section className="cinematic-copy" aria-label="Welcome to AgriNova">
        <p className="cinematic-kicker">
          {user
            ? (kn ? "ನಮಸ್ಕಾರ, " : "WELCOME BACK, ") + user.name.split(" ")[0]
            : kn
              ? "ನಿಮ್ಮ ಕೃಷಿ. ಹೊಸ ನೋಟ."
              : "YOUR FARM. A FRESH PERSPECTIVE."}
        </p>
        <h1>
          {vendor ? (
            kn ? (
              <>
                ನೇರ ಸಂಪರ್ಕ.
                <br />
                <em>ಹೊಸ ಸಾಧ್ಯತೆ.</em>
              </>
            ) : (
              <>
                Good harvests.
                <br />
                <em>Great connections.</em>
              </>
            )
          ) : kn ? (
            <>
              ಸ್ವಲ್ಪ ಕಾಳಜಿ.
              <br />
              <em>ಉತ್ತಮ ಕೊಯ್ಲು.</em>
            </>
          ) : (
            <>
              A little care.
              <br />
              <em>A better harvest.</em>
            </>
          )}
        </h1>
        <p className="cinematic-description">
          {vendor
            ? kn
              ? "ರೈತರಿಂದ ನೇರವಾಗಿ ಬೆಳೆಗಳನ್ನು ಖರೀದಿಸಿ."
              : "Closer to the farmer. Closer to what matters."
            : kn
              ? "ಒಂದು ಫೋಟೋ. ನಿಮ್ಮ ಮುಂದಿನ ಹೆಜ್ಜೆ."
              : "One field photo. A clearer next step."}
        </p>
        <button className="world-primary" onClick={primary}>
          {vendor
            ? kn
              ? "ಮಾರುಕಟ್ಟೆ ನೋಡಿ"
              : "Explore harvests"
            : kn
              ? "ನನ್ನ ಬೆಳೆ ಪರಿಶೀಲಿಸಿ"
              : "Check my crop"}
          <span>
            <ArrowUpRight size={20} />
          </span>
        </button>
      </section>
      <button
        className="landmark landmark-one"
        aria-label={kn ? "ನನ್ನ ಬೆಳೆ ಪರಿಶೀಲಿಸಿ" : "Check a crop photo"}
        onClick={primary}
      >
        <Camera size={19} />
        <span>
          {kn ? "ಬೆಳೆ ಪರಿಶೀಲನೆ" : "A closer look"}
          <ArrowUpRight size={12} />
        </span>
        <i />
      </button>
      <button
        className="landmark landmark-two"
        aria-label={kn ? "ಬೆಳೆ ಇತಿಹಾಸ" : "Open crop journey"}
        onClick={() => go(vendor ? "marketplace" : "history")}
      >
        <Sprout size={20} />
        <i />
      </button>
      <div className="world-bottom">
        <button
          ref={triggerRef}
          className="scene-explore"
          onClick={() => setShow3d(true)}
        >
          <span>
            <Box size={18} />
          </span>
          <span>
            {kn ? "3D ಹೊಲ ವೀಕ್ಷಿಸಿ" : "Explore in 3D"}
            <small>
              {kn ? "ತಿರುಗಿಸಿ · ಹತ್ತಿರದಿಂದ ನೋಡಿ" : "Rotate. Look a little closer."}
            </small>
          </span>
          <ArrowUpRight size={14} />
        </button>
        <nav className="world-dock" aria-label="Quick actions">
          <button className="dock-active" onClick={primary}>
            <span>{vendor ? <Store size={19} /> : <ScanLine size={19} />}</span>
            <b>
              {vendor
                ? kn
                  ? "ಮಾರುಕಟ್ಟೆ"
                  : "Harvests"
                : kn
                  ? "ಬೆಳೆ ಆರೈಕೆ"
                  : "Crop care"}
            </b>
          </button>
          <span className="dock-divider" />
          <button onClick={() => go(vendor ? "marketplace" : "history")}>
            <span>
              <Sprout size={19} />
            </span>
            <b>{kn ? "ನನ್ನ ಬೆಳೆಗಳು" : "My crops"}</b>
          </button>
          <button onClick={() => go("guide")}>
            <span>
              <ShieldCheck size={18} />
            </span>
            <b>{kn ? "ಹೇಗೆ ಬಳಸುವುದು" : "How it works"}</b>
          </button>
        </nav>
        <span className="world-scene-note">
          {kn
            ? "ಕಲ್ಪಿತ ದೃಶ್ಯ · ನಿಮ್ಮ ಹೊಲದ ನಕ್ಷೆಯಲ್ಲ"
            : "Illustrative landscape. Not a map of your field."}
        </span>
      </div>
      {show3d && (
        <div
          className="field-preview-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShow3d(false);
          }}
        >
          <section
            className="field-preview"
            role="dialog"
            aria-modal="true"
            aria-label="Explore an illustrative 3D farm"
          >
            <div className="field-preview-title">
              <span>
                <span className="scene-status-dot" />
                {kn ? "ಹೊಸ ದೃಷ್ಟಿಕೋನ" : "A DIFFERENT PERSPECTIVE"}
              </span>
              <button
                ref={closeRef}
                aria-label="Close 3D farm"
                onClick={() => setShow3d(false)}
              >
                <X size={20} />
              </button>
            </div>
            <h2>{kn ? "ಸ್ವಲ್ಪ ಹತ್ತಿರದಿಂದ ನೋಡಿ." : "Look a little closer."}</h2>
            <p>
              {kn
                ? "ತಿರುಗಿಸಲು ಎಳೆಯಿರಿ. ಇದು ಕಲ್ಪಿತ ಹೊಲ."
                : "Drag to rotate the illustrative farm, or use your arrow keys."}
            </p>
            <React.Suspense
              fallback={
                <div className="field-preview-loading">
                  <Sprout size={35} />
                </div>
              }
            >
              <FieldScene />
            </React.Suspense>
          </section>
        </div>
      )}
    </div>
  );
}

const steps = [
  {
    Icon: Camera,
    title: "Take a photo.",
    knTitle: "ಫೋಟೋ ತೆಗೆಯಿರಿ.",
    description:
      "A clear photo is all you need to start. Add more angles if you like.",
    knDescription: "ಪ್ರಾರಂಭಿಸಲು ಒಂದು ಸ್ಪಷ್ಟ ಫೋಟೋ ಸಾಕು. ಬೇಕಿದ್ದರೆ ಇನ್ನಷ್ಟು ಸೇರಿಸಿ.",
    label: "SEE YOUR CROP",
    knLabel: "ನಿಮ್ಮ ಬೆಳೆಯನ್ನು ನೋಡಿ",
  },
  {
    Icon: ScanLine,
    title: "Understand the signs.",
    knTitle: "ಬೆಳೆಯ ಸೂಚನೆ ತಿಳಿಯಿರಿ.",
    description: "See what to look for and what to do next, in simple steps.",
    knDescription: "ಏನು ಗಮನಿಸಬೇಕು, ಮುಂದೆ ಏನು ಮಾಡಬೇಕು — ಸರಳ ಹಂತಗಳಲ್ಲಿ.",
    label: "FIND YOUR NEXT STEP",
    knLabel: "ಮುಂದಿನ ಹೆಜ್ಜೆ ತಿಳಿಯಿರಿ",
  },
  {
    Icon: Store,
    title: "Grow. Connect. Sell.",
    knTitle: "ಬೆಳೆಯಿರಿ. ಸಂಪರ್ಕಿಸಿ. ಮಾರಿ.",
    description:
      "Keep your photo history. When you harvest, connect directly with buyers.",
    knDescription: "ಫೋಟೋ ಇತಿಹಾಸ ಉಳಿಸಿ. ಕೊಯ್ಲಾದಾಗ ನೇರವಾಗಿ ಖರೀದಿದಾರರನ್ನು ಸಂಪರ್ಕಿಸಿ.",
    label: "GROW YOUR WAY",
    knLabel: "ನಿಮ್ಮ ರೀತಿಯಲ್ಲಿ ಬೆಳೆಯಿರಿ",
  },
];
export function FarmerTour({ lang = "en", onStart, onBack }) {
  const [step, setStep] = useState(0);
  const item = steps[step],
    kn = lang === "kn",
    Icon = item.Icon;
  return (
    <div className="farmer-tour">
      <Landscape />
      <section className="tour-layout" key={step}>
        <div className="tour-copy">
          <span className="cinematic-kicker">
            {String(step + 1).padStart(2, "0")} / 03 <i />{" "}
            {kn ? item.knLabel : item.label}
          </span>
          <h1>{kn ? item.knTitle : item.title}</h1>
          <p>{kn ? item.knDescription : item.description}</p>
          <div className="tour-controls">
            <button
              className="tour-back"
              onClick={() => (step ? setStep(step - 1) : onBack())}
              aria-label={step ? "Previous step" : "Back to farm"}
            >
              <ArrowLeft size={18} />
            </button>
            <button
              className="world-primary"
              onClick={() => (step < 2 ? setStep(step + 1) : onStart())}
            >
              {step < 2
                ? kn
                  ? "ಮುಂದೆ"
                  : "Next step"
                : kn
                  ? "ಪ್ರಾರಂಭಿಸಿ"
                  : "Let’s get growing"}
              <span>
                <ArrowRight size={18} />
              </span>
            </button>
          </div>
        </div>
        <div className={"tour-visual tour-visual-" + step}>
          <span className="tour-visual-kicker">
            AgriNova{" "}
            <span> / {kn ? "ಸರಳವಾಗಿ, ಕಾಳಜಿಯಿಂದ" : "A LITTLE CLARITY"}</span>
          </span>
          {step === 0 ? (
            <>
              <div className="tour-photo">
                <img
                  src={assetUrl("images/chilli-hero.webp")}
                  alt={
                    kn
                      ? "ಅಲಂಕಾರಿಕ ಮೆಣಸಿನ ಗಿಡ"
                      : "Decorative chilli plant, not a farmer record"
                  }
                />
                <span className="scan-corner tl" />
                <span className="scan-corner tr" />
                <span className="scan-corner bl" />
                <span className="scan-corner br" />
                <span className="tour-camera">
                  <Camera size={28} />
                </span>
              </div>
              <div className="tour-photo-caption">
                <span>
                  <Camera size={18} />
                  {kn ? "ನಿಮ್ಮ ಬೆಳೆ. ನಿಮ್ಮ ಫೋಟೋ." : "Your crop. Your photo."}
                </span>
                <Plus size={17} />
              </div>
              <span className="tour-small">
                {kn
                  ? "ಸೆನ್ಸರ್ ಮಾಹಿತಿ ಐಚ್ಛಿಕ."
                  : "Sensor readings? Only if you have them."}
              </span>
            </>
          ) : step === 1 ? (
            <>
              <div className="tour-scan-orbit">
                <ScanLine size={48} strokeWidth={1} />
                <i />
                <i />
              </div>
              <h2>
                {kn ? "ಮಾಡಬೇಕಾದದ್ದು, ಸರಳವಾಗಿ." : "A next step. Not a textbook."}
              </h2>
              <div className="tour-action-row">
                <span>
                  <Camera size={19} />
                </span>
                <p>{kn ? "ಫೋಟೋಗಳನ್ನು ಹೋಲಿಸಿ" : "Compare your photos"}</p>
                <Check size={17} />
              </div>
              <div className="tour-action-row">
                <span>
                  <Sprout size={19} />
                </span>
                <p>{kn ? "ಸರಳ ಆರೈಕೆ ಹಂತಗಳು" : "Simple care steps"}</p>
                <Check size={17} />
              </div>
              <div className="tour-action-row">
                <span>
                  <Volume2 size={19} />
                </span>
                <p>
                  {kn ? "ಲಭ್ಯವಿದ್ದರೆ, ಕೇಳಿ ತಿಳಿಯಿರಿ" : "Read or listen, where supported"}
                </p>
                <Check size={17} />
              </div>
              <span className="tour-small">
                {kn
                  ? "AI ಗಮನಿಕೆ, ಖಚಿತ ರೋಗನಿರ್ಣಯವಲ್ಲ."
                  : "AI observations, not a confirmed diagnosis."}
              </span>
            </>
          ) : (
            <>
              <div className="tour-harvest-art">
                <Sprout size={98} strokeWidth={0.8} />
                <span>₹</span>
                <i>
                  <Store size={30} />
                </i>
              </div>
              <h2>{kn ? "ನಿಮ್ಮ ಬೆಳೆ. ನಿಮ್ಮ ಬೆಲೆ." : "Your harvest. Your price."}</h2>
              <div className="tour-connection">
                <span>
                  <Sprout size={20} />
                  <small>{kn ? "ರೈತ" : "Farmer"}</small>
                </span>
                <i />
                <ArrowRight size={16} />
                <i />
                <span>
                  <Store size={20} />
                  <small>{kn ? "ಖರೀದಿದಾರ" : "Buyer"}</small>
                </span>
              </div>
              <span className="tour-small">
                {kn
                  ? "ಪಾವತಿ ಮತ್ತು ಸಾಗಣೆಯನ್ನು ನೇರವಾಗಿ ಚರ್ಚಿಸಿ."
                  : "Agree payment and pickup directly."}
              </span>
            </>
          )}
        </div>
      </section>
      <div className="tour-pagination" aria-label="Guide steps">
        {steps.map((s, i) => (
          <button
            key={i}
            className={i === step ? "active" : ""}
            aria-current={i === step ? "step" : undefined}
            aria-label={"Step " + (i + 1) + ": " + s.title}
            onClick={() => setStep(i)}
          />
        ))}
      </div>
    </div>
  );
}
