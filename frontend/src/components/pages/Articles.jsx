import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertTriangle,
  BookOpen,
  Loader2,
  RefreshCw,
  Search,
  Shield,
  Stethoscope,
} from 'lucide-react';
import AppNavbar, { Footer } from '../common/Navbar';
import { fetchArticles, parseApiError } from '../../services/api';

const SEVERITY_STYLES = {
  Maligne: {
    badge: 'bg-rose-100 text-rose-800 border-rose-200',
    accent: 'border-rose-200 hover:border-rose-300',
    dot: 'bg-rose-500',
    icon: 'text-rose-600',
  },
  'Pré-maligne': {
    badge: 'bg-amber-100 text-amber-900 border-amber-200',
    accent: 'border-amber-200 hover:border-amber-300',
    dot: 'bg-amber-500',
    icon: 'text-amber-600',
  },
  Bénigne: {
    badge: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    accent: 'border-emerald-200 hover:border-emerald-300',
    dot: 'bg-emerald-500',
    icon: 'text-emerald-600',
  },
};

const CLASS_ACCENT = {
  mel: 'from-rose-500/10 to-rose-600/5',
  nv: 'from-slate-500/10 to-slate-600/5',
  bcc: 'from-orange-500/10 to-orange-600/5',
  akiec: 'from-amber-500/10 to-amber-600/5',
  bkl: 'from-blue-500/10 to-blue-600/5',
  df: 'from-violet-500/10 to-violet-600/5',
  vasc: 'from-red-500/10 to-red-600/5',
};

function SeverityBadge({ severity }) {
  const style = SEVERITY_STYLES[severity] || SEVERITY_STYLES.Bénigne;
  return (
    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border uppercase tracking-wide ${style.badge}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
      {severity}
    </span>
  );
}

function ArticleCard({ article }) {
  const severityStyle = SEVERITY_STYLES[article.severity] || SEVERITY_STYLES.Bénigne;
  const gradient = CLASS_ACCENT[article.class_code] || 'from-slate-500/10 to-slate-600/5';

  return (
    <article
      className={`group flex flex-col bg-white border rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-200 ${severityStyle.accent}`}
    >
      <div className={`px-5 pt-5 pb-4 bg-gradient-to-br ${gradient} border-b border-slate-100`}>
        <div className="flex items-start justify-between gap-3 mb-3">
          <div>
            <p className="text-[10px] font-mono font-bold text-slate-400 uppercase tracking-widest mb-1">
              {article.class_code}
            </p>
            <h2 className="text-lg font-bold text-slate-900 leading-tight">{article.name_fr}</h2>
            <p className="text-xs text-slate-500 mt-0.5 italic">{article.name_en}</p>
          </div>
          <SeverityBadge severity={article.severity} />
        </div>
        <p className="text-sm text-slate-600 leading-relaxed">{article.definition}</p>
      </div>

      <div className="px-5 py-4 flex-1 flex flex-col gap-4">
        <section>
          <div className="flex items-center gap-2 mb-2">
            <Stethoscope size={14} className={severityStyle.icon} />
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Signes cliniques
            </h3>
          </div>
          <ul className="space-y-1.5">
            {article.symptoms.slice(0, 5).map((item) => (
              <li key={item} className="flex gap-2 text-xs text-slate-600 leading-relaxed">
                <span className="text-clinical-500 mt-1 shrink-0">•</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>

        <section>
          <div className="flex items-center gap-2 mb-2">
            <Shield size={14} className="text-clinical-600" />
            <h3 className="text-xs font-bold text-slate-700 uppercase tracking-wide">
              Prévention &amp; conseils
            </h3>
          </div>
          <ul className="space-y-1.5">
            {article.prevention.slice(0, 3).map((item) => (
              <li key={item} className="flex gap-2 text-xs text-slate-600 leading-relaxed">
                <span className="text-clinical-500 mt-1 shrink-0">✓</span>
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </article>
  );
}

export default function Articles() {
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [severityFilter, setSeverityFilter] = useState('all');

  const loadArticles = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchArticles();
      setArticles(Array.isArray(data?.articles) ? data.articles : []);
    } catch (err) {
      setError(parseApiError(err));
      setArticles([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadArticles();
  }, [loadArticles]);

  const filteredArticles = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((article) => {
      const matchesSeverity =
        severityFilter === 'all' ||
        article.severity.toLowerCase().includes(severityFilter.toLowerCase());
      if (!matchesSeverity) return false;
      if (!q) return true;
      return (
        article.name_fr.toLowerCase().includes(q) ||
        article.name_en.toLowerCase().includes(q) ||
        article.severity.toLowerCase().includes(q) ||
        article.class_code.toLowerCase().includes(q) ||
        (article.keywords || []).some((kw) => kw.toLowerCase().includes(q))
      );
    });
  }, [articles, search, severityFilter]);

  const severityOptions = [
    { value: 'all', label: 'Toutes' },
    { value: 'maligne', label: 'Malignes' },
    { value: 'pré-maligne', label: 'Pré-malignes' },
    { value: 'bénigne', label: 'Bénignes' },
  ];

  return (
    <div className="ms-page antialiased min-h-screen flex flex-col bg-slate-50">
      <AppNavbar />

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-10">
        {/* Header */}
        <div className="mb-8">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs text-slate-500 hover:text-clinical-600 transition mb-4"
          >
            ← Retour à l&apos;accueil
          </Link>
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-2 bg-white border border-slate-200 text-slate-500 text-xs px-3 py-1.5 rounded-full mb-4">
                <BookOpen size={13} className="text-clinical-600" />
                Documentation médicale · MelanoScanV12
              </div>
              <h1 className="text-3xl sm:text-4xl font-bold text-slate-900 tracking-tight mb-2">
                Articles Scientifiques
              </h1>
              <p className="text-sm text-slate-500 max-w-2xl leading-relaxed">
                Encyclopédie des 7 pathologies cutanées détectées par notre modèle ConvNeXt.
                Informations à visée éducative — ne remplace pas un avis médical.
              </p>
            </div>
            <button
              type="button"
              onClick={loadArticles}
              disabled={loading}
              className="ms-btn-secondary inline-flex items-center gap-2 text-xs"
            >
              <RefreshCw size={14} className={loading ? 'animate-spin' : ''} />
              Actualiser
            </button>
          </div>
        </div>

        {/* Search & filters */}
        <div className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-5 mb-8 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search
                size={16}
                className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
              />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Rechercher par nom, code classe ou sévérité…"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-clinical-500/30 focus:border-clinical-400"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              {severityOptions.map(({ value, label }) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setSeverityFilter(value)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition ${
                    severityFilter === value
                      ? 'bg-clinical-600 text-white border-clinical-600'
                      : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>
          </div>
          {!loading && !error && (
            <p className="mt-3 text-xs text-slate-400">
              {filteredArticles.length} pathologie{filteredArticles.length !== 1 ? 's' : ''} affichée
              {filteredArticles.length !== 1 ? 's' : ''}
            </p>
          )}
        </div>

        {/* Content */}
        {loading && (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500 gap-3">
            <Loader2 size={28} className="animate-spin text-clinical-600" />
            <p className="text-sm">Chargement de la documentation…</p>
          </div>
        )}

        {!loading && error && (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-5 flex gap-3">
            <AlertTriangle size={18} className="text-rose-600 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-rose-800 mb-1">Impossible de charger les articles</p>
              <p className="text-xs text-rose-700">{error}</p>
            </div>
          </div>
        )}

        {!loading && !error && filteredArticles.length === 0 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-12 text-center">
            <p className="text-sm font-semibold text-slate-700 mb-1">Aucun résultat</p>
            <p className="text-xs text-slate-400">Modifiez votre recherche ou le filtre de sévérité.</p>
          </div>
        )}

        {!loading && !error && filteredArticles.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {filteredArticles.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </div>
        )}

        {/* Disclaimer */}
        <div className="mt-10 bg-amber-50 border border-amber-100 rounded-2xl p-5 flex gap-4 items-start">
          <AlertTriangle size={18} className="text-amber-600 shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800 leading-relaxed">
            <span className="font-semibold">Avertissement :</span> ces fiches sont fournies à titre
            éducatif pour accompagner la compréhension des résultats MelanoScan. Elles ne constituent
            pas un diagnostic médical et ne remplacent pas l&apos;avis d&apos;un dermatologue qualifié.
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
