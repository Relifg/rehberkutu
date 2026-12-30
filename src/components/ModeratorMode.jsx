import { useState, useEffect, useCallback, useRef } from 'react';
import {
  X,
  ChevronLeft,
  ChevronRight,
  Play,
  Pause,
  RotateCcw,
  Volume2,
  VolumeX,
  Lightbulb,
  CheckCircle2,
  Clock,
  NotebookPen,
  Loader2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { createPersonalNote } from '../lib/api';

function playGentleChime() {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const notes = [523.25, 659.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.18);
      gain.gain.setValueAtTime(0.12, ctx.currentTime + idx * 0.18);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.18 + 0.6);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.18);
      osc.stop(ctx.currentTime + idx * 0.18 + 0.65);
    });
  } catch {
    // Web Audio not supported or blocked
  }
}

function formatTime(totalSeconds) {
  const safe = Math.max(0, totalSeconds);
  const mins = Math.floor(safe / 60);
  const secs = safe % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export default function ModeratorMode({ activity, onClose, onNotify }) {
  const { user, isSupabaseConfigured } = useAuth();
  const steps = Array.isArray(activity?.steps) && activity.steps.length > 0
    ? activity.steps
    : [
        {
          title: 'Etkinlik Uygulaması',
          description: activity?.summary || 'Bu etkinlik için adım detayı bulunmuyor.',
          duration_minutes: activity?.duration_minutes || 15,
        },
      ];

  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  const initialStepSeconds = (steps[0]?.duration_minutes || 5) * 60;
  const [totalDuration, setTotalDuration] = useState(initialStepSeconds);
  const [secondsLeft, setSecondsLeft] = useState(initialStepSeconds);
  const [isRunning, setIsRunning] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Quick post-session note state
  const [sessionNote, setSessionNote] = useState('');
  const [savingNote, setSavingNote] = useState(false);
  const [noteSaved, setNoteSaved] = useState(false);

  const chimePlayedRef = useRef(false);

  const currentStep = steps[currentStepIndex];

  const loadStepDuration = useCallback(
    (stepIdx) => {
      const mins = steps[stepIdx]?.duration_minutes || 5;
      const secs = mins * 60;
      setIsRunning(false);
      setTotalDuration(secs);
      setSecondsLeft(secs);
      chimePlayedRef.current = false;
    },
    [steps]
  );

  const goToStep = useCallback(
    (nextIndex) => {
      if (nextIndex < 0) return;
      if (nextIndex >= steps.length) {
        setIsRunning(false);
        setIsCompleted(true);
        return;
      }
      setIsCompleted(false);
      setCurrentStepIndex(nextIndex);
      loadStepDuration(nextIndex);
    },
    [steps.length, loadStepDuration]
  );

  // Countdown tick
  useEffect(() => {
    if (!isRunning) return undefined;
    const interval = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          if (soundEnabled && !chimePlayedRef.current) {
            chimePlayedRef.current = true;
            playGentleChime();
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, soundEnabled]);

  // Keyboard navigation (Escape, Left, Right)
  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.target.tagName === 'TEXTAREA' || e.target.tagName === 'INPUT') return;
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' && !isCompleted) goToStep(currentStepIndex + 1);
      if (e.key === 'ArrowLeft') {
        if (isCompleted) {
          setIsCompleted(false);
        } else {
          goToStep(currentStepIndex - 1);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStepIndex, isCompleted, goToStep, onClose]);

  const applyPresetMinutes = (mins) => {
    const secs = mins * 60;
    setIsRunning(false);
    setTotalDuration(secs);
    setSecondsLeft(secs);
    chimePlayedRef.current = false;
  };

  const addOneMinute = () => {
    setTotalDuration((prev) => prev + 60);
    setSecondsLeft((prev) => prev + 60);
    chimePlayedRef.current = false;
  };

  const handleResetTimer = () => {
    setIsRunning(false);
    setSecondsLeft(totalDuration);
    chimePlayedRef.current = false;
  };

  const handleSaveQuickNote = async (e) => {
    e.preventDefault();
    if (!user || !sessionNote.trim()) return;
    setSavingNote(true);
    try {
      await createPersonalNote({
        user_id: user.id,
        title: `${activity.title} — Oturum Gözlemi`,
        tag: 'Oturum Notu',
        content: sessionNote.trim(),
        session_date: new Date().toISOString().slice(0, 10),
      });
      setNoteSaved(true);
      onNotify?.('Oturum notunuz Çantam bölümüne güvenle kaydedildi!', 'success');
    } catch (err) {
      onNotify?.(err.message || 'Not kaydedilemedi.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const timerProgress =
    totalDuration > 0 ? Math.min(100, Math.max(0, (secondsLeft / totalDuration) * 100)) : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col bg-cream-100 text-navy-900"
      role="dialog"
      aria-modal="true"
      aria-label="Canlı Oturum Moderatör Modu"
    >
      {/* Top Bar */}
      <header className="flex items-center justify-between gap-4 border-b border-sage-200/80 bg-white px-4 py-3.5 shadow-sm sm:px-8">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-sage-800">
              <span className="h-2 w-2 animate-pulse rounded-full bg-sage-600" />
              Moderatör Modu
            </span>
            <span className="hidden text-xs font-semibold text-slate-500 sm:inline">
              {activity.grade_level} • {activity.category}
            </span>
          </div>
          <h2 className="mt-0.5 truncate text-base font-extrabold text-navy-900 sm:text-lg">
            {activity.title}
          </h2>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSoundEnabled((s) => !s)}
            className="rounded-xl border border-sage-200 bg-white p-2 text-navy-700 transition-colors hover:bg-sage-50"
            title={soundEnabled ? 'Süre bitiş sesini kapat' : 'Süre bitiş sesini aç'}
          >
            {soundEnabled ? <Volume2 className="h-4 w-4" /> : <VolumeX className="h-4 w-4" />}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-navy-800 transition-colors hover:bg-rose-50 hover:text-rose-700"
          >
            <X className="h-4 w-4" />
            Modu Kapat
          </button>
        </div>
      </header>

      {/* Step Progress Strip */}
      <div className="border-b border-sage-100 bg-cream-50 px-4 py-3 sm:px-8">
        <div className="mx-auto flex max-w-6xl items-center gap-2 overflow-x-auto pb-0.5">
          {steps.map((step, idx) => {
            const active = !isCompleted && idx === currentStepIndex;
            const done = isCompleted || idx < currentStepIndex;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => goToStep(idx)}
                className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all ${
                  active
                    ? 'border-sage-500 bg-sage-600 text-white shadow-sm'
                    : done
                      ? 'border-sage-200 bg-sage-100 text-sage-800'
                      : 'border-sage-100 bg-white text-slate-500 hover:border-sage-300'
                }`}
              >
                <span className="flex h-5 w-5 items-center justify-center rounded-full bg-black/10 text-[11px] font-bold">
                  {idx + 1}
                </span>
                <span className="max-w-[160px] truncate">{step.title}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Content */}
      <main className="flex-1 overflow-y-auto px-4 py-6 sm:px-8 sm:py-8">
        {isCompleted ? (
          <div className="mx-auto max-w-2xl rounded-3xl border border-sage-200 bg-white p-8 text-center shadow-card">
            <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
              <CheckCircle2 className="h-9 w-9" />
            </div>
            <h3 className="text-2xl font-extrabold text-navy-900">
              Oturum Başarıyla Tamamlandı!
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              “{activity.title}” etkinliğinin tüm adımlarını ({steps.length} adım) tamamladınız.
            </p>

            {user && isSupabaseConfigured ? (
              <div className="mt-6 rounded-2xl border border-sage-100 bg-cream-50 p-5 text-left">
                <div className="mb-2 flex items-center gap-2 text-sm font-bold text-navy-900">
                  <NotebookPen className="h-4 w-4 text-sage-600" />
                  Hızlı Staj / Oturum Notu Kaydet (Sadece Size Özel)
                </div>
                {noteSaved ? (
                  <p className="rounded-xl bg-sage-100 px-4 py-3 text-sm font-semibold text-sage-800">
                    Notunuz Çantam &rarr; Staj / Oturum Notları alanına kaydedildi.
                  </p>
                ) : (
                  <form onSubmit={handleSaveQuickNote} className="space-y-3">
                    <textarea
                      rows={3}
                      value={sessionNote}
                      onChange={(e) => setSessionNote(e.target.value)}
                      placeholder="Sınıfın katılımı nasıldı? Bir sonraki oturumda nelere dikkat edilmeli?"
                      className="input-field resize-none"
                    />
                    <button
                      type="submit"
                      disabled={savingNote || !sessionNote.trim()}
                      className="btn-primary text-xs"
                    >
                      {savingNote ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Kaydediliyor...
                        </>
                      ) : (
                        'Notu Çantama Kaydet'
                      )}
                    </button>
                  </form>
                )}
              </div>
            ) : null}

            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => goToStep(0)}
                className="btn-secondary"
              >
                <RotateCcw className="h-4 w-4" />
                Baştan Başlat
              </button>
              <button type="button" onClick={onClose} className="btn-primary">
                Etkinlik Sayfasına Dön
              </button>
            </div>
          </div>
        ) : (
          <div className="mx-auto grid max-w-6xl grid-cols-1 gap-6 lg:grid-cols-12">
            {/* Left: Step Instructions */}
            <section className="flex flex-col justify-between rounded-3xl border border-sage-200/80 bg-white p-6 shadow-card sm:p-8 lg:col-span-7">
              <div>
                <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-full bg-sage-100 px-3 py-1 text-xs font-extrabold text-sage-800">
                    ADIM {currentStepIndex + 1} / {steps.length}
                  </span>
                  <span className="inline-flex items-center gap-1 text-xs font-semibold text-slate-500">
                    <Clock className="h-3.5 w-3.5 text-sage-600" />
                    Önerilen süre: {currentStep.duration_minutes || 5} dk
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold leading-tight text-navy-900 sm:text-3xl">
                  {currentStep.title}
                </h3>

                <p className="mt-5 text-base leading-relaxed text-navy-700 sm:text-lg sm:leading-8">
                  {currentStep.description}
                </p>

                {currentStep.tip && (
                  <div className="mt-6 flex items-start gap-3 rounded-2xl border border-amber-200/80 bg-amber-50/70 p-4">
                    <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
                    <div>
                      <p className="text-xs font-extrabold uppercase tracking-wide text-amber-800">
                        Danışman İpucu
                      </p>
                      <p className="mt-1 text-sm leading-relaxed text-amber-950/90">
                        {currentStep.tip}
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Navigation Buttons */}
              <div className="mt-8 flex items-center justify-between gap-3 border-t border-sage-100 pt-5">
                <button
                  type="button"
                  disabled={currentStepIndex === 0}
                  onClick={() => goToStep(currentStepIndex - 1)}
                  className="btn-secondary"
                >
                  <ChevronLeft className="h-4 w-4" />
                  Önceki Adım
                </button>

                <span className="hidden text-xs font-medium text-slate-400 sm:inline">
                  Klavye: ← / → ile geçiş
                </span>

                <button
                  type="button"
                  onClick={() => goToStep(currentStepIndex + 1)}
                  className="btn-primary"
                >
                  {currentStepIndex === steps.length - 1 ? (
                    <>
                      Oturumu Tamamla
                      <CheckCircle2 className="h-4 w-4" />
                    </>
                  ) : (
                    <>
                      Sonraki Adım
                      <ChevronRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </div>
            </section>

            {/* Right: Built-in Countdown Timer */}
            <aside className="flex flex-col justify-between rounded-3xl border border-sage-200/80 bg-white p-6 shadow-card sm:p-8 lg:col-span-5">
              <div>
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold uppercase tracking-wider text-sage-700">
                    Geri Sayım Sayacı
                  </h4>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                      secondsLeft === 0
                        ? 'bg-terracotta-100 text-terracotta-600'
                        : isRunning
                          ? 'bg-sage-100 text-sage-800'
                          : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {secondsLeft === 0
                      ? 'Süre Doldu!'
                      : isRunning
                        ? 'Çalışıyor'
                        : 'Hazır / Duraklatıldı'}
                  </span>
                </div>

                {/* Big Digital Clock */}
                <div
                  className={`mt-6 rounded-3xl border p-6 text-center transition-colors ${
                    secondsLeft === 0
                      ? 'border-terracotta-500/40 bg-terracotta-50'
                      : 'border-sage-100 bg-sage-50/70'
                  }`}
                >
                  <div
                    className={`font-mono text-6xl font-extrabold tracking-tight sm:text-7xl ${
                      secondsLeft === 0 ? 'text-terracotta-600' : 'text-navy-900'
                    }`}
                  >
                    {formatTime(secondsLeft)}
                  </div>

                  {/* Progress Bar */}
                  <div className="mt-5 h-2.5 w-full overflow-hidden rounded-full bg-white/90">
                    <div
                      className={`h-full rounded-full transition-all duration-500 ${
                        secondsLeft === 0 ? 'bg-terracotta-500' : 'bg-sage-600'
                      }`}
                      style={{ width: `${timerProgress}%` }}
                    />
                  </div>
                </div>

                {/* Primary Timer Controls */}
                <div className="mt-5 grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      if (secondsLeft === 0) {
                        setSecondsLeft(totalDuration);
                        chimePlayedRef.current = false;
                      }
                      setIsRunning((prev) => !prev);
                    }}
                    className={`inline-flex items-center justify-center gap-2 rounded-2xl px-4 py-3.5 text-sm font-bold text-white shadow-sm transition-all ${
                      isRunning
                        ? 'bg-amber-500 hover:bg-amber-600'
                        : 'bg-sage-600 hover:bg-sage-700'
                    }`}
                  >
                    {isRunning ? (
                      <>
                        <Pause className="h-4 w-4 fill-current" />
                        Duraklat
                      </>
                    ) : (
                      <>
                        <Play className="h-4 w-4 fill-current" />
                        Başlat
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={handleResetTimer}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl border border-sage-200 bg-white px-4 py-3.5 text-sm font-bold text-navy-800 transition-colors hover:bg-sage-50"
                  >
                    <RotateCcw className="h-4 w-4" />
                    Sıfırla
                  </button>
                </div>

                {/* Quick Presets */}
                <div className="mt-6">
                  <p className="mb-2.5 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Hızlı Süre Ayarları
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {[1, 3, 5, 10, 15].map((m) => (
                      <button
                        key={m}
                        type="button"
                        onClick={() => applyPresetMinutes(m)}
                        className="rounded-xl border border-sage-200 bg-cream-50 px-3 py-1.5 text-xs font-bold text-navy-800 transition-colors hover:border-sage-400 hover:bg-sage-50"
                      >
                        {m} dk
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={addOneMinute}
                      className="rounded-xl border border-sage-300 bg-sage-50 px-3 py-1.5 text-xs font-bold text-sage-800 transition-colors hover:bg-sage-100"
                    >
                      +1 dk
                    </button>
                    <button
                      type="button"
                      onClick={() => loadStepDuration(currentStepIndex)}
                      className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 transition-colors hover:bg-slate-50"
                    >
                      Adım Süresi ({currentStep.duration_minutes || 5} dk)
                    </button>
                  </div>
                </div>
              </div>

              {/* Materials quick reference */}
              {Array.isArray(activity.materials) && activity.materials.length > 0 && (
                <div className="mt-6 rounded-2xl border border-sage-100 bg-cream-50 p-4">
                  <p className="text-xs font-bold uppercase tracking-wide text-sage-800">
                    Gerekli Materyaller
                  </p>
                  <ul className="mt-2 space-y-1 text-xs text-slate-600">
                    {activity.materials.map((mat, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-sage-500" />
                        <span>{mat}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
