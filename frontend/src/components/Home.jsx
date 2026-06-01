import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/ContextProvider";
import AppNavbar, { Footer } from "../components/common/Navbar";
import {
  ArrowRight,
  BookOpen,
  Brain,
  FileText,
  History,
  Flame,
  ScanLine,
  ShieldCheck,
  ChevronRight,
} from "lucide-react";

// ── Données statiques ──────────────────────────────────────────────────────────
const FEATURES = [
  {
    icon: Brain,
    color: "bg-[var(--teal-50)] text-[var(--teal-600)]",
    title: "IA Multimodale",
    desc: "Fusion image + âge, sexe et localisation anatomique pour une précision maximale.",
  },
  {
    icon: Flame,
    color: "bg-rose-50 text-rose-700",
    title: "Grad-CAM",
    desc: "Cartographie thermique de la zone décisive. Le modèle n'est plus une boîte noire.",
  },
  {
    icon: History,
    color: "bg-blue-50 text-blue-700",
    title: "Suivi dans le temps",
    desc: "Historique par lésion. Comparez l'évolution d'un grain de beauté entre analyses.",
  },
  {
    icon: FileText,
    color: "bg-violet-50 text-violet-700",
    title: "Rapport PDF",
    desc: "Compte-rendu exportable avec image, heatmap, scores et données cliniques saisies.",
  },
];

const STEPS = [
  {
    num: "01",
    title: "Upload de l'image",
    desc: "Photo dermatoscopique de la lésion cutanée.",
  },
  {
    num: "02",
    title: "Données cliniques",
    desc: "Âge, sexe, localisation anatomique du patient.",
  },
  {
    num: "03",
    title: "Analyse ConvNeXt",
    desc: "Inférence multimodale + génération Grad-CAM.",
  },
  {
    num: "04",
    title: "Rapport & suivi",
    desc: "PDF exportable et historique consultable.",
  },
];

const PROBS = [
  { label: "Mélanome", pct: 91, color: "bg-rose-600" },
  { label: "Nævus bénin", pct: 6, color: "bg-slate-400" },
  { label: "Kératose", pct: 3, color: "bg-slate-300" },
];

// ── Composant carte de scan démo ───────────────────────────────────────────────
function ScanDemo() {
  return (
    <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <span className="text-xs font-medium text-slate-600">
          Analyse #0042 · Patient M., 54 ans
        </span>
        <span className="text-xs ms-badge-teal px-2.5 py-1 rounded-full font-medium">
          Complété
        </span>
      </div>

      {/* Image + heatmap simulée */}
      <div className="relative bg-slate-100 rounded-xl h-36 flex items-center justify-center mb-4 overflow-hidden">
        {/* Heatmap radial */}
        <div
          className="absolute inset-0 rounded-xl"
          style={{
            background:
              "radial-gradient(ellipse at 55% 45%, rgba(220,38,38,0.45) 0%, rgba(234,179,8,0.3) 35%, transparent 65%)",
          }}
        />
        {/* Lésion simulée */}
        <div
          className="relative z-10 bg-slate-500 opacity-75"
          style={{
            width: 52,
            height: 44,
            borderRadius: "50% 45% 55% 40%",
          }}
        />
        {/* Label heatmap */}
        <span className="absolute bottom-2 right-3 text-[10px] text-white/80 font-medium tracking-wide">
          Grad-CAM
        </span>
      </div>

      {/* Métriques */}
      <div className="grid grid-cols-2 gap-2 mb-4">
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
          <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">
            Diagnostic IA
          </p>
          <p className="text-base font-semibold text-rose-700">Mélanome</p>
        </div>
        <div className="bg-slate-50 border border-slate-100 rounded-lg p-3">
          <p className="text-[10px] text-slate-400 uppercase tracking-wide mb-1">
            Confiance
          </p>
          <p className="text-base font-semibold text-slate-800">91.4 %</p>
        </div>
      </div>

      {/* Barres de probabilité */}
      <div className="space-y-2">
        {PROBS.map(({ label, pct, color }) => (
          <div key={label} className="flex items-center gap-2 text-xs">
            <span className="w-20 text-right text-slate-500 shrink-0">
              {label}
            </span>
            <div className="flex-1 h-1.5 bg-slate-100 rounded-full overflow-hidden">
              <div
                className={`h-1.5 rounded-full ${color}`}
                style={{ width: `${pct}%` }}
              />
            </div>
            <span className="w-7 text-slate-400">{pct}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ── Page principale ────────────────────────────────────────────────────────────
export default function Home() {
  const navigate = useNavigate();
  const { token } = useAuth();

  const goToAnalysis = () => navigate(token ? "/dashboard" : "/login");

  return (
    <div className="ms-page antialiased">
      <AppNavbar />

      {/* ── Hero ───────────────────────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Texte */}
          <div>
            <div className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-500 text-xs px-3 py-1.5 rounded-full mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-[var(--teal-500)] animate-pulse" />
              Projet de Fin d'Études · PFE 2026
            </div>

            <h1 className="text-4xl sm:text-5xl font-bold text-slate-900 leading-tight tracking-tight mb-5">
              Détection précoce du{" "}
              <span className="ms-text-accent italic font-serif">mélanome</span>{" "}
              par intelligence artificielle
            </h1>

            <p className="text-base text-slate-500 leading-relaxed mb-8 max-w-lg">
              MelanoScan analyse les lésions cutanées par vision par ordinateur
              (ConvNeXt) combinée aux métadonnées cliniques. Chaque analyse
              génère une carte thermique Grad-CAM et un rapport PDF exportable.
            </p>

            <div className="flex flex-wrap gap-3">
              <button type="button" onClick={goToAnalysis} className="ms-btn-primary">
                <ScanLine size={16} />
                Démarrer une analyse
                <ArrowRight size={14} />
              </button>
              <button
                type="button"
                onClick={() => navigate("/articles")}
                className="ms-btn-secondary"
              >
                <BookOpen size={16} />
                Espace Scientifique
                <ChevronRight size={14} />
              </button>
            </div>

            {/* Stats rapides */}
            <div className="mt-10 flex gap-8 border-t border-slate-100 pt-6">
              {[
                { val: "73.6%", label: "B-Accuracy" },
                { val: "9", label: "Classes de lésions" },
                { val: "Grad-CAM", label: "Explicabilité" },
              ].map(({ val, label }) => (
                <div key={label}>
                  <p className="text-lg font-semibold text-slate-800">{val}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Carte démo */}
          <div className="lg:pl-4">
            <ScanDemo />
          </div>
        </div>
      </section>

      {/* ── Fonctionnalités ────────────────────────────────────────────────── */}
      <section className="bg-white border-t border-b border-slate-200 py-20">
        <div className="max-w-6xl mx-auto px-4 sm:px-6">
          <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">
            Fonctionnalités
          </p>
          <h2 className="text-2xl font-bold text-slate-900 mb-10">
            Une suite clinique complète
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map(({ icon: Icon, color, title, desc }) => (
              <div
                key={title}
                className="bg-slate-50 border border-slate-100 rounded-2xl p-5 hover:border-slate-200 hover:shadow-sm transition"
              >
                <div
                  className={`w-9 h-9 rounded-lg flex items-center justify-center mb-4 ${color}`}
                >
                  <Icon size={18} />
                </div>
                <h3 className="text-sm font-semibold text-slate-800 mb-1.5">
                  {title}
                </h3>
                <p className="text-xs text-slate-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Étapes ─────────────────────────────────────────────────────────── */}
      <section className="py-20 max-w-6xl mx-auto px-4 sm:px-6">
        <p className="text-xs text-slate-400 uppercase tracking-widest mb-2">
          Workflow
        </p>
        <h2 className="text-2xl font-bold text-slate-900 mb-10">
          Comment ça fonctionne
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-px bg-slate-200 border border-slate-200 rounded-2xl overflow-hidden">
          {STEPS.map(({ num, title, desc }) => (
            <div key={num} className="bg-white p-6">
              <p className="text-xs text-slate-300 font-mono mb-3">{num}</p>
              <p className="text-sm font-semibold text-slate-800 mb-1.5">
                {title}
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Espace Scientifique CTA ─────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-8">
        <div
          className="bg-gradient-to-br from-clinical-50 to-white border border-clinical-100 rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6 cursor-pointer hover:border-clinical-200 hover:shadow-sm transition"
          onClick={() => navigate("/articles")}
          onKeyDown={(e) => e.key === "Enter" && navigate("/articles")}
          role="button"
          tabIndex={0}
        >
          <div className="flex gap-4 items-start">
            <div className="w-11 h-11 rounded-xl bg-clinical-100 text-clinical-700 flex items-center justify-center shrink-0">
              <BookOpen size={22} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 mb-1">
                Documentation Médicale
              </h2>
              <p className="text-sm text-slate-500 leading-relaxed max-w-xl">
                Explorez les 7 pathologies cutanées détectées par MelanoScan — définitions,
                signes cliniques, critères ABCDE et conseils de prévention.
              </p>
            </div>
          </div>
          <button type="button" className="ms-btn-primary shrink-0" onClick={(e) => { e.stopPropagation(); navigate("/articles"); }}>
            Voir les articles
            <ArrowRight size={14} />
          </button>
        </div>
      </section>

      {/* ── Avertissement médical ──────────────────────────────────────────── */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="bg-amber-50 border border-amber-100 rounded-2xl p-5 flex gap-4 items-start">
          <ShieldCheck size={18} className="text-amber-600 mt-0.5 shrink-0" />
          <p className="text-xs text-amber-700 leading-relaxed">
            <span className="font-semibold">Avertissement médical :</span>{" "}
            MelanoScan est un outil académique de démonstration technologique.
            Les résultats fournis par l'intelligence artificielle ne constituent
            en aucun cas un diagnostic médical définitif et ne remplacent pas
            une biopsie ou l'avis d'un dermatologue qualifié.
          </p>
        </div>
      </section>

      <Footer />
    </div>
  );
}
