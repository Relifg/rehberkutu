import { useState } from 'react';
import { X, Plus, Trash2, Sparkles, Loader2 } from 'lucide-react';
import { CATEGORIES, GRADE_LEVELS } from '../data/seedActivities';
import { createActivity } from '../lib/api';
import { useAuth } from '../context/AuthContext';

const emptyStep = () => ({
  title: '',
  description: '',
  duration_minutes: 10,
  tip: '',
});

export default function AddActivityModal({ isOpen, onClose, onCreated, onNotify }) {
  const { user, profile } = useAuth();
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  const [title, setTitle] = useState('');
  const [gradeLevel, setGradeLevel] = useState('Ortaokul');
  const [category, setCategory] = useState('İletişim');
  const [durationMinutes, setDurationMinutes] = useState(40);
  const [summary, setSummary] = useState('');
  const [objective, setObjective] = useState('');
  const [materialsText, setMaterialsText] = useState('');
  const [counselorNotes, setCounselorNotes] = useState('');
  const [steps, setSteps] = useState([
    {
      title: 'Isınma ve Giriş',
      description: '',
      duration_minutes: 5,
      tip: '',
    },
    {
      title: 'Ana Uygulama',
      description: '',
      duration_minutes: 20,
      tip: '',
    },
    {
      title: 'Değerlendirme ve Kapanış',
      description: '',
      duration_minutes: 10,
      tip: '',
    },
  ]);

  if (!isOpen) return null;

  const updateStep = (index, field, value) => {
    setSteps((prev) =>
      prev.map((step, idx) => (idx === index ? { ...step, [field]: value } : step))
    );
  };

  const addStep = () => {
    setSteps((prev) => [...prev, emptyStep()]);
  };

  const removeStep = (index) => {
    if (steps.length <= 1) return;
    setSteps((prev) => prev.filter((_, idx) => idx !== index));
  };

  const resetForm = () => {
    setTitle('');
    setGradeLevel('Ortaokul');
    setCategory('İletişim');
    setDurationMinutes(40);
    setSummary('');
    setObjective('');
    setMaterialsText('');
    setCounselorNotes('');
    setError('');
    setSteps([
      { title: 'Isınma ve Giriş', description: '', duration_minutes: 5, tip: '' },
      { title: 'Ana Uygulama', description: '', duration_minutes: 20, tip: '' },
      { title: 'Değerlendirme ve Kapanış', description: '', duration_minutes: 10, tip: '' },
    ]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!user) {
      setError('Yeni etkinlik eklemek için giriş yapmanız gerekmektedir.');
      return;
    }

    const cleanedSteps = steps
      .map((s) => ({
        title: s.title.trim(),
        description: s.description.trim(),
        duration_minutes: Math.max(1, Number(s.duration_minutes) || 5),
        tip: s.tip.trim() || undefined,
      }))
      .filter((s) => s.title && s.description);

    if (cleanedSteps.length === 0) {
      setError('Lütfen en az bir etkinlik adımının başlığını ve açıklamasını doldurun.');
      return;
    }

    const materials = materialsText
      .split(/[\n,]/)
      .map((item) => item.trim())
      .filter(Boolean);

    setSubmitting(true);
    try {
      const created = await createActivity({
        user_id: user.id,
        author_name: profile?.full_name || user.email?.split('@')[0] || 'PDR Üyesi',
        author_title: profile?.title || 'PDR Öğrencisi',
        title: title.trim(),
        grade_level: gradeLevel,
        category,
        duration_minutes: Math.max(5, Number(durationMinutes) || 40),
        summary: summary.trim(),
        objective: objective.trim(),
        materials,
        steps: cleanedSteps,
        counselor_notes: counselorNotes.trim() || null,
      });

      onCreated?.(created);
      onNotify?.('Etkinliğiniz RehberKutu Etkinlik Bankasına eklendi!', 'success');
      resetForm();
      onClose();
    } catch (err) {
      setError(err.message || 'Etkinlik kaydedilirken bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/50 p-3 backdrop-blur-sm sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-activity-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-3xl flex-col overflow-hidden rounded-3xl border border-sage-100 bg-cream-50 shadow-elevated">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-sage-100 bg-white px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-100 text-sage-700">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h2 id="add-activity-title" className="text-lg font-extrabold text-navy-900">
                Yeni Rehberlik Etkinliği Ekle
              </h2>
              <p className="text-xs text-slate-500">
                Meslektaşlarınız ve PDR öğrencileri için uyguladığınız bir etkinliği paylaşın.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-sage-50 hover:text-navy-800"
            aria-label="Kapat"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto px-6 py-5">
          {error && (
            <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-700">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Etkinlik Başlığı *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Örn: Empati Çemberi ve Aktif Dinleme Atölyesi"
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Kademe *
              </label>
              <select
                value={gradeLevel}
                onChange={(e) => setGradeLevel(e.target.value)}
                className="input-field"
              >
                {GRADE_LEVELS.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Kategori *
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="input-field"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Toplam Süre (Dakika) *
              </label>
              <input
                type="number"
                min={5}
                max={180}
                required
                value={durationMinutes}
                onChange={(e) => setDurationMinutes(e.target.value)}
                className="input-field"
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Materyaller (Virgülle ayırın)
              </label>
              <input
                type="text"
                value={materialsText}
                onChange={(e) => setMaterialsText(e.target.value)}
                placeholder="A4 kağıt, renkli kalemler, senaryo kartları"
                className="input-field"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Kısa Özet *
              </label>
              <textarea
                rows={2}
                required
                value={summary}
                onChange={(e) => setSummary(e.target.value)}
                placeholder="Etkinliğin ana fikrini ve sınıf içinde ne kazandırdığını 2-3 cümleyle özetleyin..."
                className="input-field resize-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Kazanım / Amaç *
              </label>
              <textarea
                rows={2}
                required
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                placeholder="Öğrenci bu etkinlik sonunda hangi beceri veya farkındalığı kazanır?"
                className="input-field resize-none"
              />
            </div>
          </div>

          {/* Steps Builder */}
          <div className="mt-6">
            <div className="mb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-navy-900">
                  Uygulama Adımları (Moderatör Modunda Gösterilir) *
                </h3>
                <p className="text-xs text-slate-500">
                  Her adım için önerilen süre, oturum sayacına otomatik aktarılır.
                </p>
              </div>
              <button
                type="button"
                onClick={addStep}
                className="btn-secondary px-3 py-1.5 text-xs"
              >
                <Plus className="h-3.5 w-3.5" />
                Adım Ekle
              </button>
            </div>

            <div className="space-y-3">
              {steps.map((step, index) => (
                <div
                  key={index}
                  className="rounded-2xl border border-sage-200/80 bg-white p-4 shadow-sm"
                >
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="inline-flex h-6 items-center rounded-full bg-sage-100 px-2.5 text-xs font-bold text-sage-800">
                      {index + 1}. Adım
                    </span>
                    {steps.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeStep(index)}
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                        title="Adımı sil"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 gap-3 sm:grid-cols-4">
                    <div className="sm:col-span-3">
                      <input
                        type="text"
                        required
                        value={step.title}
                        onChange={(e) => updateStep(index, 'title', e.target.value)}
                        placeholder="Adım başlığı (Örn: Grup Paylaşımı)"
                        className="input-field py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div>
                      <div className="relative">
                        <input
                          type="number"
                          min={1}
                          max={90}
                          value={step.duration_minutes}
                          onChange={(e) =>
                            updateStep(index, 'duration_minutes', e.target.value)
                          }
                          className="input-field py-2 pr-10 text-xs sm:text-sm"
                        />
                        <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400">
                          dk
                        </span>
                      </div>
                    </div>
                    <div className="sm:col-span-4">
                      <textarea
                        rows={2}
                        required
                        value={step.description}
                        onChange={(e) =>
                          updateStep(index, 'description', e.target.value)
                        }
                        placeholder="Bu adımda sınıf içinde yapılacak yönergeyi yazın..."
                        className="input-field resize-none py-2 text-xs sm:text-sm"
                      />
                    </div>
                    <div className="sm:col-span-4">
                      <input
                        type="text"
                        value={step.tip}
                        onChange={(e) => updateStep(index, 'tip', e.target.value)}
                        placeholder="Danışman İpucu (isteğe bağlı)"
                        className="input-field bg-sage-50/40 py-1.5 text-xs"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
              Uygulayıcı / Etik Notu (İsteğe Bağlı)
            </label>
            <textarea
              rows={2}
              value={counselorNotes}
              onChange={(e) => setCounselorNotes(e.target.value)}
              placeholder="Sınıf yönetimi, gizlilik veya hassas durumlarla ilgili dikkat edilmesi gereken noktalar..."
              className="input-field resize-none"
            />
          </div>

          {/* Footer actions */}
          <div className="mt-6 flex items-center justify-end gap-3 border-t border-sage-100 pt-4">
            <button type="button" onClick={onClose} className="btn-secondary">
              Vazgeç
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Kaydediliyor...
                </>
              ) : (
                'Etkinliği Yayınla'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
