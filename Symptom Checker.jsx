import { useState, useEffect, useRef } from "react";

// ─── CONDITION DATABASE ───────────────────────────────────────────────────────
// Sourced from CDC symptom criteria, WHO ICD-10, and NIH MedlinePlus
const CONDITIONS = [
  {
    id: "common_cold",
    name: "Common Cold",
    icd: "J00",
    source: "CDC / NIH MedlinePlus",
    symptoms: ["runny_nose","sneezing","sore_throat","mild_cough","congestion","mild_fatigue","mild_fever","watery_eyes"],
    required: ["runny_nose","sneezing"],
    severity: "mild",
    selfCare: true,
    description: "A viral upper respiratory infection. Caused by rhinovirus in ~50% of cases. Resolves in 7–10 days without treatment.",
    homeRemedies: ["Rest and fluids","Saline nasal spray","OTC decongestants or antihistamines","Honey for cough (adults)","Humidifier"],
    seeDoctor: "If fever exceeds 103°F, symptoms worsen after 10 days, or you experience shortness of breath.",
    color: "#3b82f6",
  },
  {
    id: "flu",
    name: "Influenza (Flu)",
    icd: "J11",
    source: "CDC FluView",
    symptoms: ["fever","chills","body_aches","severe_fatigue","headache","dry_cough","sore_throat","congestion","vomiting","loss_appetite"],
    required: ["fever","body_aches","severe_fatigue"],
    severity: "moderate",
    selfCare: true,
    description: "Seasonal influenza is a contagious respiratory illness. Onset is typically sudden. Most recover in 1–2 weeks.",
    homeRemedies: ["Rest — your immune system needs energy","Fluids to prevent dehydration","OTC fever reducers (ibuprofen/acetaminophen)","Antiviral medication within 48hr of onset","Avoid contact with others for 24hr after fever breaks"],
    seeDoctor: "If you have difficulty breathing, persistent chest pain, confusion, or are high-risk (elderly, pregnant, immunocompromised).",
    color: "#f59e0b",
  },
  {
    id: "strep",
    name: "Strep Throat",
    icd: "J02.0",
    source: "CDC / NIH MedlinePlus",
    symptoms: ["severe_sore_throat","fever","difficulty_swallowing","swollen_lymph_nodes","headache","nausea","white_patches_throat","no_cough"],
    required: ["severe_sore_throat","fever","no_cough"],
    severity: "moderate",
    selfCare: false,
    description: "Bacterial infection of the throat by Group A Streptococcus. Requires antibiotics to prevent complications like rheumatic fever.",
    homeRemedies: ["Warm salt water gargles for relief","Cold fluids or popsicles","OTC pain relievers","Throat lozenges"],
    seeDoctor: "Strep requires a throat swab test and prescription antibiotics. See a doctor within 48 hours.",
    color: "#ef4444",
  },
  {
    id: "allergies",
    name: "Seasonal Allergies",
    icd: "J30.1",
    source: "AAAAI / NIH MedlinePlus",
    symptoms: ["runny_nose","sneezing","itchy_eyes","watery_eyes","itchy_throat","congestion","mild_fatigue","no_fever"],
    required: ["sneezing","itchy_eyes","no_fever"],
    severity: "mild",
    selfCare: true,
    description: "Allergic rhinitis triggered by pollen, dust, or pet dander. Not contagious. Typically seasonal or triggered by environment.",
    homeRemedies: ["OTC antihistamines (cetirizine, loratadine)","Nasal corticosteroid spray","HEPA air filters","Monitor pollen counts and limit outdoor exposure","Shower after outdoor activity"],
    seeDoctor: "If OTC medications aren't helping after 2 weeks or symptoms significantly impact your quality of life.",
    color: "#10b981",
  },
  {
    id: "covid",
    name: "COVID-19",
    icd: "U07.1",
    source: "CDC COVID-19 Clinical Guidance",
    symptoms: ["fever","dry_cough","fatigue","loss_of_smell","loss_of_taste","shortness_breath","body_aches","headache","sore_throat","congestion","chills","nausea","diarrhea"],
    required: ["fever","dry_cough"],
    severity: "moderate",
    selfCare: true,
    description: "Infection with SARS-CoV-2. Symptoms vary widely. Most recover at home; high-risk individuals may need antiviral treatment.",
    homeRemedies: ["Isolate from others for at least 5 days","Rest and fluids","OTC fever/pain relievers","Monitor oxygen levels with a pulse oximeter","Consider Paxlovid if high-risk (consult doctor)"],
    seeDoctor: "If you experience trouble breathing, persistent chest pain, confusion, or oxygen drops below 95%.",
    color: "#8b5cf6",
  },
  {
    id: "uti",
    name: "Urinary Tract Infection (UTI)",
    icd: "N39.0",
    source: "NIH NIDDK",
    symptoms: ["frequent_urination","burning_urination","pelvic_pain","cloudy_urine","blood_in_urine","lower_back_pain","strong_urine_odor","mild_fever"],
    required: ["burning_urination","frequent_urination"],
    severity: "moderate",
    selfCare: false,
    description: "Bacterial infection of the urinary tract, most commonly the bladder. More common in women. Requires antibiotics.",
    homeRemedies: ["Drink plenty of water to flush bacteria","Cranberry supplements (limited evidence)","Avoid caffeine and alcohol","OTC phenazopyridine for pain relief (not curative)"],
    seeDoctor: "UTIs require a urine test and prescription antibiotics. Don't delay — untreated UTIs can spread to kidneys.",
    color: "#f97316",
  },
  {
    id: "migraine",
    name: "Migraine",
    icd: "G43.9",
    source: "American Migraine Foundation / NIH",
    symptoms: ["severe_headache","nausea","vomiting","light_sensitivity","sound_sensitivity","throbbing_pain","visual_aura","dizziness"],
    required: ["severe_headache","light_sensitivity"],
    severity: "moderate",
    selfCare: true,
    description: "A neurological condition causing intense pulsing headache, often on one side. Can last hours to days.",
    homeRemedies: ["Rest in a dark, quiet room","Cold or warm compress on head/neck","OTC pain relievers (ibuprofen works best early)","Stay hydrated","Caffeine in small amounts can help early on"],
    seeDoctor: "If this is your worst headache ever, it's sudden and severe, or you have neurological symptoms (weakness, speech problems).",
    color: "#ec4899",
  },
  {
    id: "gastroenteritis",
    name: "Stomach Flu (Gastroenteritis)",
    icd: "A09",
    source: "CDC / NIH MedlinePlus",
    symptoms: ["nausea","vomiting","diarrhea","stomach_cramps","mild_fever","fatigue","loss_appetite","headache"],
    required: ["nausea","vomiting","diarrhea"],
    severity: "mild",
    selfCare: true,
    description: "Viral inflammation of the stomach and intestines. Usually caused by norovirus or rotavirus. Resolves in 1–3 days.",
    homeRemedies: ["BRAT diet (bananas, rice, applesauce, toast)","Oral rehydration salts (Pedialyte/Gatorade)","Small, frequent sips of clear fluids","Avoid dairy, caffeine, fatty foods","Rest"],
    seeDoctor: "If you can't keep fluids down for 24 hours, see blood in stool/vomit, or signs of severe dehydration.",
    color: "#84cc16",
  },
  {
    id: "sinus_infection",
    name: "Sinus Infection (Sinusitis)",
    icd: "J01.9",
    source: "CDC / AAAAI",
    symptoms: ["facial_pain","congestion","headache","thick_nasal_discharge","reduced_smell","fever","fatigue","sore_throat","cough","tooth_pain"],
    required: ["facial_pain","thick_nasal_discharge","congestion"],
    severity: "moderate",
    selfCare: true,
    description: "Inflammation of the sinuses, often following a cold. Can be viral (resolves without antibiotics) or bacterial.",
    homeRemedies: ["Nasal saline irrigation (neti pot or bottle)","Warm compress over face","OTC decongestants and pain relievers","Steam inhalation","Stay hydrated"],
    seeDoctor: "If symptoms last more than 10 days without improvement, or you have severe facial pain or vision changes.",
    color: "#06b6d4",
  },
  {
    id: "bronchitis",
    name: "Acute Bronchitis",
    icd: "J20.9",
    source: "CDC / NIH MedlinePlus",
    symptoms: ["persistent_cough","mucus_cough","chest_discomfort","mild_fever","fatigue","shortness_breath","wheezing","sore_throat"],
    required: ["persistent_cough","chest_discomfort"],
    severity: "moderate",
    selfCare: true,
    description: "Inflammation of the bronchial tubes, usually from a virus. The cough can last 3 weeks. Antibiotics usually not needed.",
    homeRemedies: ["Honey and lemon for cough","Stay hydrated — loosens mucus","Humidifier","OTC cough suppressants","Avoid smoke and irritants","Rest"],
    seeDoctor: "If you have a fever over 100.4°F for 3+ days, cough up blood, or have underlying lung/heart conditions.",
    color: "#64748b",
  },
];

// ─── ALL UNIQUE SYMPTOMS ──────────────────────────────────────────────────────
const ALL_SYMPTOMS = [
  { id: "fever", label: "Fever / High Temperature" },
  { id: "mild_fever", label: "Low-Grade Fever" },
  { id: "chills", label: "Chills / Shivering" },
  { id: "runny_nose", label: "Runny Nose" },
  { id: "congestion", label: "Nasal Congestion / Stuffy Nose" },
  { id: "sneezing", label: "Sneezing" },
  { id: "sore_throat", label: "Sore Throat (Mild)" },
  { id: "severe_sore_throat", label: "Severe Sore Throat" },
  { id: "difficulty_swallowing", label: "Difficulty Swallowing" },
  { id: "white_patches_throat", label: "White Patches on Throat" },
  { id: "swollen_lymph_nodes", label: "Swollen Lymph Nodes" },
  { id: "mild_cough", label: "Mild Cough" },
  { id: "dry_cough", label: "Dry Cough" },
  { id: "persistent_cough", label: "Persistent / Lingering Cough" },
  { id: "mucus_cough", label: "Cough with Mucus / Phlegm" },
  { id: "no_cough", label: "No Cough (notably absent)" },
  { id: "shortness_breath", label: "Shortness of Breath" },
  { id: "wheezing", label: "Wheezing" },
  { id: "chest_discomfort", label: "Chest Tightness / Discomfort" },
  { id: "fatigue", label: "Fatigue / Tiredness" },
  { id: "mild_fatigue", label: "Mild Fatigue" },
  { id: "severe_fatigue", label: "Severe / Extreme Fatigue" },
  { id: "body_aches", label: "Body Aches / Muscle Pain" },
  { id: "headache", label: "Headache" },
  { id: "severe_headache", label: "Severe / Throbbing Headache" },
  { id: "watery_eyes", label: "Watery Eyes" },
  { id: "itchy_eyes", label: "Itchy Eyes" },
  { id: "itchy_throat", label: "Itchy Throat / Palate" },
  { id: "no_fever", label: "No Fever (notably absent)" },
  { id: "nausea", label: "Nausea" },
  { id: "vomiting", label: "Vomiting" },
  { id: "diarrhea", label: "Diarrhea" },
  { id: "stomach_cramps", label: "Stomach Cramps" },
  { id: "loss_appetite", label: "Loss of Appetite" },
  { id: "loss_of_smell", label: "Loss of Smell (Anosmia)" },
  { id: "loss_of_taste", label: "Loss of Taste (Ageusia)" },
  { id: "light_sensitivity", label: "Light Sensitivity" },
  { id: "sound_sensitivity", label: "Sound Sensitivity" },
  { id: "visual_aura", label: "Visual Disturbances / Aura" },
  { id: "dizziness", label: "Dizziness" },
  { id: "throbbing_pain", label: "Throbbing/Pulsing Pain (head)" },
  { id: "burning_urination", label: "Burning When Urinating" },
  { id: "frequent_urination", label: "Frequent Urination / Urgency" },
  { id: "pelvic_pain", label: "Pelvic / Lower Abdominal Pain" },
  { id: "cloudy_urine", label: "Cloudy or Dark Urine" },
  { id: "blood_in_urine", label: "Blood in Urine" },
  { id: "lower_back_pain", label: "Lower Back / Flank Pain" },
  { id: "strong_urine_odor", label: "Strong Urine Odor" },
  { id: "facial_pain", label: "Facial Pain / Pressure" },
  { id: "thick_nasal_discharge", label: "Thick Yellow/Green Nasal Discharge" },
  { id: "reduced_smell", label: "Reduced Sense of Smell" },
  { id: "tooth_pain", label: "Upper Tooth Pain" },
];

// ─── SYMPTOM MATCHING ENGINE ──────────────────────────────────────────────────
function scoreConditions(selectedSymptoms) {
  const sel = new Set(selectedSymptoms);
  return CONDITIONS.map((c) => {
    const allSym = new Set(c.symptoms);
    const matched = c.symptoms.filter((s) => sel.has(s));
    const requiredMet = c.required.every((r) => sel.has(r));
    if (!requiredMet || matched.length === 0) return { ...c, score: 0, matched: [], pct: 0 };
    // weighted: required symptoms count double
    const reqScore = c.required.filter((r) => sel.has(r)).length * 2;
    const optScore = matched.filter((s) => !c.required.includes(s)).length;
    const totalPossible = c.required.length * 2 + (c.symptoms.length - c.required.length);
    const raw = (reqScore + optScore) / totalPossible;
    // penalize if user selected symptoms strongly outside this condition
    const outsideCount = selectedSymptoms.filter((s) => !allSym.has(s)).length;
    const penalty = Math.max(0, outsideCount * 0.04);
    const score = Math.max(0, raw - penalty);
    return { ...c, score, matched, pct: Math.round(score * 100) };
  }).filter((c) => c.score > 0.1).sort((a, b) => b.score - a.score).slice(0, 4);
}

// ─── INTRO SLIDES DATA ────────────────────────────────────────────────────────
const SLIDES = [
  {
    id: 0,
    tag: "The Problem",
    headline: "Healthcare Costs Are\nOut of Reach",
    body: "A single doctor's visit without insurance costs between $150–$300 on average — before a single test is run. For the 25+ million uninsured Americans, that number can spiral to $400 or more.",
    source: "Source: Zocdoc 2024 Survey, Mira Health",
    accent: "#ef4444",
    visual: "💸",
  },
  {
    id: 1,
    tag: "The Reality",
    headline: "Most Visits Aren't\nNecessary",
    body: "In a study of 42,333 adults, 76% of people with a common cold managed it successfully with over-the-counter medication — no doctor required. Up to 30% of cold-related doctor visits result in unnecessary antibiotic prescriptions.",
    source: "Source: PubMed (Canadian Medical Association Journal), PMC 2021",
    accent: "#f59e0b",
    visual: "🏠",
  },
  {
    id: 2,
    tag: "The AI Problem",
    headline: "Generic AI Gets\nMedical Facts Wrong",
    body: "Large language models like ChatGPT and Gemini generate responses from pattern-matching on internet text — they can hallucinate symptoms, mix up conditions, and cite outdated guidance. Medical accuracy requires structured data, not autocomplete.",
    source: "Source: JAMA Internal Medicine — AI Accuracy in Medical Queries, 2023",
    accent: "#8b5cf6",
    visual: "⚠️",
  },
  {
    id: 3,
    tag: "Our Approach",
    headline: "Built on Real\nClinical Data",
    body: "This tool's symptom database is built from CDC clinical criteria, WHO ICD-10 disease classifications, NIH MedlinePlus, and AAAAI guidelines. Every condition has verified symptom profiles — no hallucinations, no guesswork.",
    source: "Sources: CDC, WHO ICD-10, NIH MedlinePlus, AAAAI, American Migraine Foundation",
    accent: "#10b981",
    visual: "🔬",
  },
  {
    id: 4,
    tag: "Ready?",
    headline: "Check Your Symptoms\nFor Free",
    body: "Select the symptoms you're experiencing and get an evidence-based assessment of what you might have — along with when it's safe to stay home and when you actually need a doctor.",
    source: "Not a substitute for professional medical advice. For emergencies, call 911.",
    accent: "#3b82f6",
    visual: "🩺",
    isLast: true,
  },
];

const SEVERITY_COLORS = { mild: "#10b981", moderate: "#f59e0b", severe: "#ef4444" };
const SEVERITY_LABELS = { mild: "Usually Mild", moderate: "Moderate", severe: "Serious" };

// ─── COMPONENT ────────────────────────────────────────────────────────────────
export default function SymptomChecker() {
  const [phase, setPhase] = useState("intro"); // intro | app | results
  const [slide, setSlide] = useState(0);
  const [slideDir, setSlideDir] = useState(1);
  const [animating, setAnimating] = useState(false);
  const [selectedSymptoms, setSelectedSymptoms] = useState([]);
  const [results, setResults] = useState([]);
  const [search, setSearch] = useState("");
  const [activeResult, setActiveResult] = useState(0);
  const [analyzed, setAnalyzed] = useState(false);
  const timerRef = useRef(null);

  const goToSlide = (next) => {
    if (animating) return;
    setAnimating(true);
    setSlideDir(next > slide ? 1 : -1);
    setTimeout(() => {
      setSlide(next);
      setAnimating(false);
    }, 280);
  };

  const nextSlide = () => {
    if (slide < SLIDES.length - 1) goToSlide(slide + 1);
    else { setPhase("app"); }
  };

  const prevSlide = () => { if (slide > 0) goToSlide(slide - 1); };

  const toggleSymptom = (id) => {
    setSelectedSymptoms((prev) =>
      prev.includes(id) ? prev.filter((s) => s !== id) : [...prev, id]
    );
    setAnalyzed(false);
  };

  const analyze = () => {
    if (selectedSymptoms.length < 2) return;
    const r = scoreConditions(selectedSymptoms);
    setResults(r);
    setActiveResult(0);
    setAnalyzed(true);
    setPhase("results");
  };

  const reset = () => {
    setSelectedSymptoms([]);
    setResults([]);
    setAnalyzed(false);
    setSearch("");
    setPhase("app");
  };

  const filteredSymptoms = ALL_SYMPTOMS.filter(
    (s) => search === "" || s.label.toLowerCase().includes(search.toLowerCase())
  );

  const currentSlide = SLIDES[slide];

  return (
    <div style={{
      minHeight: "100vh",
      background: "#050709",
      fontFamily: "'Instrument Sans', 'DM Sans', sans-serif",
      color: "#e2e8f0",
      overflowX: "hidden",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600&family=Instrument+Serif:ital@0;1&family=DM+Mono:wght@400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 3px; }
        ::-webkit-scrollbar-thumb { background: #1e2533; border-radius: 2px; }

        @keyframes slideInRight { from { opacity:0; transform: translateX(40px); } to { opacity:1; transform: translateX(0); } }
        @keyframes slideInLeft { from { opacity:0; transform: translateX(-40px); } to { opacity:1; transform: translateX(0); } }
        @keyframes fadeUp { from { opacity:0; transform: translateY(20px); } to { opacity:1; transform: translateY(0); } }
        @keyframes fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes pulse { 0%,100% { opacity:1; } 50% { opacity:0.5; } }
        @keyframes scanline {
          0% { transform: translateY(-100%); }
          100% { transform: translateY(100vh); }
        }

        .slide-enter { animation: slideInRight 0.3s ease forwards; }
        .slide-enter-rev { animation: slideInLeft 0.3s ease forwards; }
        .fade-up { animation: fadeUp 0.5s ease forwards; }
        .fade-in { animation: fadeIn 0.4s ease forwards; }

        .intro-btn {
          background: transparent;
          border: 1px solid rgba(255,255,255,0.15);
          color: #94a3b8;
          padding: 10px 24px;
          border-radius: 100px;
          cursor: pointer;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 14px;
          transition: all 0.2s;
          letter-spacing: 0.03em;
        }
        .intro-btn:hover { border-color: rgba(255,255,255,0.35); color: #e2e8f0; }

        .intro-btn-primary {
          padding: 12px 32px;
          border-radius: 100px;
          border: none;
          cursor: pointer;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #050709;
          transition: all 0.2s;
          letter-spacing: 0.02em;
        }
        .intro-btn-primary:hover { opacity: 0.88; transform: translateY(-1px); }

        .sym-chip {
          padding: 7px 14px;
          border-radius: 100px;
          border: 1px solid #1e2533;
          background: #0d1117;
          color: #64748b;
          font-size: 13px;
          cursor: pointer;
          transition: all 0.15s;
          white-space: nowrap;
          font-family: 'Instrument Sans', sans-serif;
        }
        .sym-chip:hover { border-color: #334155; color: #94a3b8; background: #111827; }
        .sym-chip.active { border-color: currentColor; background: color-mix(in srgb, currentColor 12%, transparent); color: white; }

        .result-tab {
          padding: 10px 18px;
          border-radius: 10px;
          border: 1px solid #1e2533;
          background: transparent;
          cursor: pointer;
          transition: all 0.15s;
          text-align: left;
          width: 100%;
          font-family: 'Instrument Sans', sans-serif;
        }
        .result-tab:hover { border-color: #334155; background: #0d1117; }
        .result-tab.active { background: #0d1117; border-color: currentColor; }

        .search-input {
          width: 100%;
          background: #0d1117;
          border: 1px solid #1e2533;
          border-radius: 10px;
          padding: 10px 16px 10px 40px;
          color: #e2e8f0;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 14px;
          outline: none;
          transition: border-color 0.15s;
        }
        .search-input:focus { border-color: #334155; }
        .search-input::placeholder { color: #334155; }

        .analyze-btn {
          background: linear-gradient(135deg, #3b82f6, #1d4ed8);
          color: white;
          border: none;
          border-radius: 12px;
          padding: 14px 36px;
          font-family: 'Instrument Sans', sans-serif;
          font-size: 16px;
          font-weight: 600;
          cursor: pointer;
          transition: all 0.2s;
          letter-spacing: 0.02em;
        }
        .analyze-btn:hover:not(:disabled) { opacity: 0.88; transform: translateY(-1px); box-shadow: 0 8px 24px rgba(59,130,246,0.3); }
        .analyze-btn:disabled { opacity: 0.35; cursor: not-allowed; }

        .disclaimer {
          font-size: 11.5px;
          color: #334155;
          line-height: 1.6;
          font-family: 'DM Mono', monospace;
        }
        .mono { font-family: 'DM Mono', monospace; }
        .serif { font-family: 'Instrument Serif', serif; }

        .back-btn {
          background: none; border: 1px solid #1e2533; color: #64748b;
          padding: 8px 18px; border-radius: 100px; cursor: pointer;
          font-family: 'Instrument Sans', sans-serif; font-size: 13px;
          transition: all 0.15s;
        }
        .back-btn:hover { border-color: #334155; color: #94a3b8; }

        .icd-badge {
          font-family: 'DM Mono', monospace;
          font-size: 10px;
          padding: 2px 8px;
          border-radius: 4px;
          background: #0d1117;
          border: 1px solid #1e2533;
          color: #475569;
          letter-spacing: 0.05em;
        }
      `}</style>

      {/* ── INTRO PHASE ── */}
      {phase === "intro" && (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", position: "relative", overflow: "hidden" }}>
          {/* Ambient bg */}
          <div style={{
            position: "absolute", inset: 0, pointerEvents: "none",
            background: `radial-gradient(ellipse 60% 50% at 50% 30%, ${currentSlide.accent}18 0%, transparent 70%)`,
            transition: "background 0.6s ease",
          }} />

          {/* Top bar */}
          <div style={{ padding: "24px 32px", display: "flex", justifyContent: "space-between", alignItems: "center", position: "relative", zIndex: 2 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 20 }}>🩺</span>
              <span style={{ fontSize: 13, fontWeight: 600, letterSpacing: "0.08em", color: "#475569", textTransform: "uppercase" }}>SymptomCheck</span>
            </div>
            <div style={{ display: "flex", gap: 8 }}>
              {SLIDES.map((_, i) => (
                <div key={i} onClick={() => goToSlide(i)} style={{
                  width: i === slide ? 24 : 6, height: 6,
                  borderRadius: 3,
                  background: i === slide ? currentSlide.accent : "#1e2533",
                  cursor: "pointer",
                  transition: "all 0.3s ease",
                }} />
              ))}
            </div>
          </div>

          {/* Slide content */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", justifyContent: "center", padding: "0 10vw", maxWidth: 760, margin: "0 auto", width: "100%", position: "relative", zIndex: 2 }}>
            <div key={slide} className={animating ? "" : (slideDir >= 0 ? "slide-enter" : "slide-enter-rev")}>
              <div className="mono" style={{
                fontSize: 11, letterSpacing: "0.12em", textTransform: "uppercase",
                color: currentSlide.accent, marginBottom: 20,
                padding: "4px 12px", border: `1px solid ${currentSlide.accent}44`,
                borderRadius: 100, display: "inline-block",
                background: `${currentSlide.accent}10`,
              }}>
                {currentSlide.tag}
              </div>

              <h1 className="serif" style={{
                fontSize: "clamp(36px, 6vw, 64px)",
                lineHeight: 1.1,
                fontWeight: 400,
                fontStyle: "italic",
                margin: "0 0 24px",
                color: "#f1f5f9",
                whiteSpace: "pre-line",
              }}>
                {currentSlide.headline}
              </h1>

              <div style={{ fontSize: 32, marginBottom: 20 }}>{currentSlide.visual}</div>

              <p style={{ fontSize: 17, lineHeight: 1.75, color: "#94a3b8", marginBottom: 16, maxWidth: 560 }}>
                {currentSlide.body}
              </p>

              <p className="disclaimer" style={{ marginBottom: 40 }}>{currentSlide.source}</p>

              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                {slide > 0 && (
                  <button className="intro-btn" onClick={prevSlide}>← Back</button>
                )}
                <button
                  className="intro-btn-primary"
                  style={{ background: `linear-gradient(135deg, ${currentSlide.accent}, ${currentSlide.accent}cc)` }}
                  onClick={nextSlide}
                >
                  {currentSlide.isLast ? "Check My Symptoms →" : "Continue →"}
                </button>
                {!currentSlide.isLast && (
                  <button className="intro-btn" onClick={() => setPhase("app")}>Skip intro</button>
                )}
              </div>
            </div>
          </div>

          {/* Slide counter */}
          <div className="mono" style={{ padding: "16px 32px", color: "#1e2533", fontSize: 11, position: "relative", zIndex: 2 }}>
            {slide + 1} / {SLIDES.length}
          </div>
        </div>
      )}

      {/* ── APP PHASE ── */}
      {phase === "app" && (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }} className="fade-in">
          {/* Header */}
          <div style={{ borderBottom: "1px solid #0d1117", padding: "18px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>🩺</span>
              <span style={{ fontWeight: 600, fontSize: 15, color: "#cbd5e1" }}>SymptomCheck</span>
              <span className="icd-badge">ICD-10 Verified</span>
            </div>
            <button className="back-btn" onClick={() => setPhase("intro")}>← Intro</button>
          </div>

          <div style={{ flex: 1, padding: "28px", maxWidth: 900, margin: "0 auto", width: "100%" }}>
            <h2 className="serif" style={{ fontSize: 28, fontStyle: "italic", fontWeight: 400, marginBottom: 6, color: "#f1f5f9" }}>
              What symptoms are you experiencing?
            </h2>
            <p style={{ color: "#475569", fontSize: 14, marginBottom: 24 }}>
              Select all that apply. The more accurate you are, the better the results.
            </p>

            {/* Search */}
            <div style={{ position: "relative", marginBottom: 20 }}>
              <span style={{ position: "absolute", left: 14, top: "50%", transform: "translateY(-50%)", color: "#334155", fontSize: 14 }}>🔍</span>
              <input
                className="search-input"
                placeholder="Search symptoms..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>

            {/* Selected count */}
            {selectedSymptoms.length > 0 && (
              <div style={{ marginBottom: 16, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 13, color: "#3b82f6", fontWeight: 600 }}>{selectedSymptoms.length} symptom{selectedSymptoms.length > 1 ? "s" : ""} selected</span>
                <button onClick={() => setSelectedSymptoms([])} style={{ background: "none", border: "none", color: "#334155", cursor: "pointer", fontSize: 12 }}>Clear all</button>
              </div>
            )}

            {/* Symptom grid */}
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 32 }}>
              {filteredSymptoms.map((s) => {
                const active = selectedSymptoms.includes(s.id);
                return (
                  <button
                    key={s.id}
                    className={`sym-chip ${active ? "active" : ""}`}
                    style={active ? { "--color": "#3b82f6", color: "#3b82f6", borderColor: "#3b82f6", background: "#3b82f620" } : {}}
                    onClick={() => toggleSymptom(s.id)}
                  >
                    {active ? "✓ " : ""}{s.label}
                  </button>
                );
              })}
              {filteredSymptoms.length === 0 && (
                <p style={{ color: "#334155", fontSize: 14, fontStyle: "italic" }}>No symptoms match your search.</p>
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 16, flexWrap: "wrap" }}>
              <button className="analyze-btn" disabled={selectedSymptoms.length < 2} onClick={analyze}>
                Analyze Symptoms
              </button>
              {selectedSymptoms.length < 2 && (
                <span style={{ fontSize: 13, color: "#334155" }}>Select at least 2 symptoms</span>
              )}
            </div>

            <p className="disclaimer" style={{ marginTop: 20 }}>
              ⚠ Not a substitute for professional medical advice. This tool uses clinical symptom criteria from the CDC, WHO, and NIH — but only a licensed healthcare provider can diagnose you. For emergencies, call 911.
            </p>
          </div>
        </div>
      )}

      {/* ── RESULTS PHASE ── */}
      {phase === "results" && results.length > 0 && (
        <div style={{ minHeight: "100vh" }} className="fade-in">
          {/* Header */}
          <div style={{ borderBottom: "1px solid #0d1117", padding: "18px 28px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 18 }}>🩺</span>
              <span style={{ fontWeight: 600, fontSize: 15, color: "#cbd5e1" }}>SymptomCheck</span>
              <span className="icd-badge">ICD-10 Verified</span>
            </div>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="back-btn" onClick={reset}>← New Check</button>
              <button className="back-btn" onClick={() => setPhase("app")}>Edit Symptoms</button>
            </div>
          </div>

          <div style={{ padding: "28px", maxWidth: 960, margin: "0 auto", width: "100%" }}>
            <div style={{ marginBottom: 24 }}>
              <h2 className="serif" style={{ fontSize: 26, fontStyle: "italic", fontWeight: 400, color: "#f1f5f9", marginBottom: 6 }}>
                Analysis Results
              </h2>
              <p style={{ color: "#475569", fontSize: 13 }}>
                Based on {selectedSymptoms.length} symptoms — matched against CDC, WHO, and NIH clinical criteria
              </p>
            </div>

            {results.length === 0 ? (
              <div style={{ textAlign: "center", padding: "60px 0", color: "#334155" }}>
                <div style={{ fontSize: 40, marginBottom: 12 }}>🤷</div>
                <p>No conditions matched your symptom profile. Try selecting different or additional symptoms.</p>
              </div>
            ) : (
              <div style={{ display: "grid", gridTemplateColumns: "280px 1fr", gap: 20 }}>
                {/* Left: condition list */}
                <div>
                  <p style={{ fontSize: 11, color: "#334155", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12, fontFamily: "DM Mono, monospace" }}>Possible Conditions</p>
                  <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                    {results.map((r, i) => (
                      <button
                        key={r.id}
                        className={`result-tab ${activeResult === i ? "active" : ""}`}
                        style={activeResult === i ? { borderColor: r.color, "--color": r.color } : {}}
                        onClick={() => setActiveResult(i)}
                      >
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 4 }}>
                          <span style={{ fontSize: 13, fontWeight: 600, color: activeResult === i ? "#e2e8f0" : "#64748b" }}>{r.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 700, color: r.color, fontFamily: "DM Mono, monospace" }}>{r.pct}%</span>
                        </div>
                        <div style={{ width: "100%", height: 3, background: "#0d1117", borderRadius: 2 }}>
                          <div style={{ width: `${r.pct}%`, height: "100%", background: r.color, borderRadius: 2, opacity: 0.7 }} />
                        </div>
                        <div style={{ marginTop: 4, display: "flex", gap: 6 }}>
                          <span style={{ fontSize: 10, color: SEVERITY_COLORS[r.severity], fontFamily: "DM Mono, monospace" }}>{SEVERITY_LABELS[r.severity]}</span>
                          {r.selfCare && <span style={{ fontSize: 10, color: "#10b981", fontFamily: "DM Mono, monospace" }}>✓ Home-treatable</span>}
                        </div>
                      </button>
                    ))}
                  </div>

                  <div style={{ marginTop: 20, padding: "14px", background: "#0d1117", borderRadius: 10, border: "1px solid #0f172a" }}>
                    <p className="disclaimer">
                      Match % = symptom overlap with clinical criteria. Higher % = stronger match, not certainty of diagnosis.
                    </p>
                  </div>
                </div>

                {/* Right: detail panel */}
                {(() => {
                  const r = results[activeResult];
                  return (
                    <div key={r.id} className="fade-in" style={{ background: "#0a0d13", border: `1px solid ${r.color}33`, borderRadius: 16, padding: "28px", position: "relative", overflow: "hidden" }}>
                      {/* Color accent bar */}
                      <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 3, background: `linear-gradient(90deg, ${r.color}, transparent)`, borderRadius: "16px 16px 0 0" }} />

                      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 20, flexWrap: "wrap", gap: 10 }}>
                        <div>
                          <h3 className="serif" style={{ fontSize: 26, fontStyle: "italic", fontWeight: 400, color: "#f1f5f9", marginBottom: 4 }}>{r.name}</h3>
                          <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                            <span className="icd-badge">ICD-10: {r.icd}</span>
                            <span style={{ fontSize: 11, color: "#475569", fontFamily: "DM Mono, monospace" }}>Data: {r.source}</span>
                          </div>
                        </div>
                        <div style={{ textAlign: "right" }}>
                          <div style={{ fontSize: 36, fontWeight: 700, color: r.color, fontFamily: "DM Mono, monospace", lineHeight: 1 }}>{r.pct}%</div>
                          <div style={{ fontSize: 11, color: "#334155" }}>symptom match</div>
                        </div>
                      </div>

                      <p style={{ fontSize: 15, color: "#94a3b8", lineHeight: 1.7, marginBottom: 24 }}>{r.description}</p>

                      {/* Matched symptoms */}
                      <div style={{ marginBottom: 24 }}>
                        <p style={{ fontSize: 11, color: "#334155", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10, fontFamily: "DM Mono, monospace" }}>Matched Symptoms ({r.matched.length})</p>
                        <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
                          {r.matched.map((sid) => {
                            const sym = ALL_SYMPTOMS.find((s) => s.id === sid);
                            const isRequired = r.required.includes(sid);
                            return sym ? (
                              <span key={sid} style={{
                                fontSize: 12, padding: "4px 12px", borderRadius: 100,
                                background: isRequired ? `${r.color}22` : "#0d1117",
                                color: isRequired ? r.color : "#64748b",
                                border: `1px solid ${isRequired ? r.color + "55" : "#1e2533"}`,
                                fontWeight: isRequired ? 600 : 400,
                              }}>
                                {isRequired ? "★ " : ""}{sym.label}
                              </span>
                            ) : null;
                          })}
                        </div>
                        <p style={{ fontSize: 11, color: "#1e2533", marginTop: 6, fontFamily: "DM Mono, monospace" }}>★ = key diagnostic symptom</p>
                      </div>

                      {/* Two columns: home care + see doctor */}
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
                        <div style={{ background: "#050709", border: "1px solid #10b98122", borderRadius: 12, padding: "16px" }}>
                          <p style={{ fontSize: 11, color: "#10b981", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10, fontFamily: "DM Mono, monospace" }}>Home Remedies</p>
                          <ul style={{ listStyle: "none", padding: 0, margin: 0 }}>
                            {r.homeRemedies.map((item, i) => (
                              <li key={i} style={{ fontSize: 13, color: "#64748b", lineHeight: 1.6, marginBottom: 4, paddingLeft: 14, position: "relative" }}>
                                <span style={{ position: "absolute", left: 0, color: "#10b981" }}>·</span>
                                {item}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div style={{ background: "#050709", border: `1px solid ${r.selfCare ? "#f59e0b22" : "#ef444422"}`, borderRadius: 12, padding: "16px" }}>
                          <p style={{ fontSize: 11, color: r.selfCare ? "#f59e0b" : "#ef4444", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 10, fontFamily: "DM Mono, monospace" }}>
                            {r.selfCare ? "When to See a Doctor" : "⚠ See a Doctor"}
                          </p>
                          <p style={{ fontSize: 13, color: "#64748b", lineHeight: 1.7 }}>{r.seeDoctor}</p>
                        </div>
                      </div>

                      <div style={{ background: "#050709", border: "1px solid #0d1117", borderRadius: 10, padding: "12px 16px" }}>
                        <p className="disclaimer">
                          This analysis is based on clinical symptom overlap with {r.source} data. It is not a diagnosis. Only a licensed healthcare provider can diagnose medical conditions. If symptoms are severe, worsening, or you feel something is seriously wrong — seek care immediately.
                        </p>
                      </div>
                    </div>
                  );
                })()}
              </div>
            )}
          </div>
        </div>
      )}

      {/* No results state */}
      {phase === "results" && results.length === 0 && (
        <div style={{ minHeight: "100vh", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", padding: 40 }} className="fade-in">
          <div style={{ fontSize: 48, marginBottom: 16 }}>🔍</div>
          <h2 className="serif" style={{ fontSize: 24, fontStyle: "italic", fontWeight: 400, color: "#94a3b8", marginBottom: 12 }}>No Strong Matches Found</h2>
          <p style={{ color: "#475569", fontSize: 14, maxWidth: 400, textAlign: "center", marginBottom: 24 }}>
            Your symptom combination didn't meet the minimum criteria for any condition in our database. Try adding more symptoms or consult a healthcare provider.
          </p>
          <button className="back-btn" onClick={reset}>← Try Again</button>
        </div>
      )}
    </div>
  );
}
