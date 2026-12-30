import { useState, useMemo } from 'react';
import {
  Copy,
  Check,
  Search,
  LayoutGrid,
  Sparkles,
  Users,
  FileText,
  Eye,
  X,
} from 'lucide-react';
import {
  PANO_TEMPLATES,
  PANO_THEMES,
  formatPanoCopyText,
} from '../data/panoTemplates';

const ACCENT_BAR = {
  sage: 'from-sage-500 to-sage-600',
  terracotta: 'from-terracotta-500 to-terracotta-600',
  navy: 'from-navy-700 to-navy-900',
  amber: 'from-amber-500 to-orange-500',
};

const ACCENT_BADGE = {
  sage: 'bg-sage-50 text-sage-800 border-sage-200',
  terracotta: 'bg-terracotta-50 text-terracotta-600 border-terracotta-100',
  navy: 'bg-slate-100 text-navy-800 border-slate-200',
  amber: 'bg-amber-50 text-amber-800 border-amber-200',
};

async function copyToClipboard(text) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const textarea = document.createElement('textarea');
  textarea.value = text;
  textarea.style.position = 'fixed';
  textarea.style.opacity = '0';
  document.body.appendChild(textarea);
  textarea.focus();
  textarea.select();
  document.execCommand('copy');
  document.body.removeChild(textarea);
}

export default function PanoPage({ onNotify }) {
  const [selectedTheme, setSelectedTheme] = useState('Tümü');
  const [search, setSearch] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [previewPano, setPreviewPano] = useState(null);

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLocaleLowerCase('tr-TR');
    return PANO_TEMPLATES.filter((pano) => {
      const matchTheme = selectedTheme === 'Tümü' || pano.theme === selectedTheme;
      if (!matchTheme) return false;
      if (!q) return true;
      const text = [
        pano.title,
        pano.slogan,
        pano.theme,
        pano.audience,
        ...pano.points,
      ]
        .join(' ')
        .toLocaleLowerCase('tr-TR');
      return text.includes(q);
    });
  }, [selectedTheme, search]);

  const handleCopy = async (pano) => {
    try {
      await copyToClipboard(formatPanoCopyText(pano));
      setCopiedId(pano.id);
      onNotify?.(`“${pano.title}” pano metni panoya kopyalandı!`, 'success');
      setTimeout(() => {
        setCopiedId((prev) => (prev === pano.id ? null : prev));
      }, 2200);
    } catch {
      onNotify?.('Metin kopyalanamadı, lütfen tekrar deneyin.', 'error');
    }
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <section className="rounded-3xl border border-sage-200/80 bg-gradient-to-br from-white via-cream-50 to-sage-50/70 p-6 shadow-card sm:p-9">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-white px-3 py-1 text-xs font-bold text-sage-700">
          <LayoutGrid className="h-3.5 w-3.5" />
          Pano &amp; Broşür Köşesi
        </span>
        <h1 className="mt-3 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
          Okul Panoları ve Veli Broşürleri İçin{' '}
          <span className="text-sage-600">Hazır İçerik Fikirleri</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-slate-600 sm:text-base">
          Koridor panoları, sınıf içi duygu köşeleri ve veli bilgilendirme broşürleri için PDR
          temalarına uygun düzenlenmiş metinleri tek tıkla kopyalayıp Canva, Word veya okul
          duyurularınızda kullanın.
        </p>

        {/* Search + Themes */}
        <div className="mt-6 flex flex-col gap-4">
          <div className="relative max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Pano başlığı veya tema ara..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {PANO_THEMES.map((theme) => (
              <button
                key={theme}
                type="button"
                onClick={() => setSelectedTheme(theme)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedTheme === theme
                    ? 'bg-sage-600 text-white shadow-sm'
                    : 'bg-white text-navy-700 ring-1 ring-sage-200 hover:bg-sage-50'
                }`}
              >
                {theme}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Cards Grid */}
      <section className="mt-7 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredTemplates.map((pano) => {
          const isCopied = copiedId === pano.id;
          return (
            <article
              key={pano.id}
              className="card-surface flex h-full flex-col overflow-hidden hover:-translate-y-0.5 hover:shadow-card"
            >
              {/* Top Accent Bar */}
              <div
                className={`h-2 w-full bg-gradient-to-r ${
                  ACCENT_BAR[pano.accent] || ACCENT_BAR.sage
                }`}
              />

              <div className="flex flex-1 flex-col p-5">
                {/* Meta badges */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span
                    className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-bold ${
                      ACCENT_BADGE[pano.accent] || ACCENT_BADGE.sage
                    }`}
                  >
                    {pano.theme}
                  </span>
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500">
                    <FileText className="h-3.5 w-3.5 text-sage-600" />
                    {pano.format}
                  </span>
                </div>

                {/* Title & Slogan */}
                <h2 className="mt-3 text-lg font-extrabold leading-snug text-navy-900">
                  {pano.title}
                </h2>
                <p className="mt-1.5 rounded-xl bg-cream-100 px-3 py-2 text-xs font-semibold italic text-navy-700">
                  “{pano.slogan}”
                </p>

                {/* Bullet points */}
                <ul className="mt-4 flex-1 space-y-2.5 text-sm text-slate-700">
                  {pano.points.map((point, idx) => (
                    <li key={idx} className="flex items-start gap-2.5">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-sage-100 text-[11px] font-bold text-sage-800">
                        {idx + 1}
                      </span>
                      <span className="leading-snug">{point}</span>
                    </li>
                  ))}
                </ul>

                {/* Audience & Footer */}
                <div className="mt-4 border-t border-sage-100 pt-3">
                  <p className="flex items-center gap-1.5 text-xs font-semibold text-slate-500">
                    <Users className="h-3.5 w-3.5 text-sage-600" />
                    Hedef Kitle: {pano.audience}
                  </p>
                  <p className="mt-1.5 text-xs text-sage-700">{pano.footerCallout}</p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex items-center gap-2 border-t border-sage-100 bg-sage-50/50 px-4 py-3">
                <button
                  type="button"
                  onClick={() => setPreviewPano(pano)}
                  className="btn-secondary flex-1 py-2 text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  Önizle
                </button>
                <button
                  type="button"
                  onClick={() => handleCopy(pano)}
                  className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl px-3 py-2 text-xs font-semibold shadow-sm transition-all ${
                    isCopied
                      ? 'bg-emerald-600 text-white'
                      : 'bg-sage-600 text-white hover:bg-sage-700'
                  }`}
                >
                  {isCopied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      Kopyalandı!
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Metni Kopyala
                    </>
                  )}
                </button>
              </div>
            </article>
          );
        })}
      </section>

      {filteredTemplates.length === 0 && (
        <div className="mt-6 rounded-3xl border border-dashed border-sage-300 bg-white p-12 text-center">
          <p className="text-sm font-bold text-navy-900">
            Bu filtreye uygun pano fikri bulunamadı.
          </p>
          <button
            type="button"
            onClick={() => {
              setSelectedTheme('Tümü');
              setSearch('');
            }}
            className="btn-secondary mt-4 text-xs"
          >
            Tüm Panoları Göster
          </button>
        </div>
      )}

      {/* Poster Preview Modal */}
      {previewPano && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-sage-200 bg-cream-50 p-6 shadow-elevated sm:p-8">
            <div className="flex items-start justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-3 py-1 text-xs font-bold text-sage-800">
                <Sparkles className="h-3.5 w-3.5" />
                {previewPano.theme} • {previewPano.format}
              </span>
              <button
                type="button"
                onClick={() => setPreviewPano(null)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-sage-100 hover:text-navy-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border-2 border-dashed border-sage-300 bg-white p-6">
              <h3 className="text-center text-2xl font-extrabold text-navy-900">
                {previewPano.title}
              </h3>
              <p className="mt-2 text-center text-sm font-semibold italic text-sage-700">
                “{previewPano.slogan}”
              </p>

              <ul className="mt-6 space-y-3">
                {previewPano.points.map((pt, i) => (
                  <li
                    key={i}
                    className="flex items-start gap-3 rounded-xl bg-cream-50 p-3 text-sm text-navy-800"
                  >
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-sage-600 text-xs font-bold text-white">
                      {i + 1}
                    </span>
                    <span>{pt}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-6 rounded-xl bg-sage-50 p-3.5 text-center text-xs font-semibold text-sage-800">
                {previewPano.footerCallout}
              </div>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPreviewPano(null)}
                className="btn-secondary"
              >
                Kapat
              </button>
              <button
                type="button"
                onClick={() => handleCopy(previewPano)}
                className="btn-primary"
              >
                <Copy className="h-4 w-4" />
                Metni Kopyala
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
