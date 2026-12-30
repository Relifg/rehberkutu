import { useState, useEffect } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Bookmark,
  CheckSquare,
  Clock,
  GraduationCap,
  Heart,
  Info,
  Lightbulb,
  Loader2,
  Play,
  Target,
  Trash2,
  UserCircle2,
} from 'lucide-react';
import {
  deleteActivity,
  fetchActivityById,
  fetchUserInteractions,
  toggleFavorite,
  toggleLike,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ModeratorMode from '../components/ModeratorMode';

export default function ActivityDetailPage({ onNotify }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isFavorited, setIsFavorited] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  const [moderatorOpen, setModeratorOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchActivityById(id)
      .then(({ data }) => {
        if (!active) return;
        setActivity(data);
      })
      .catch((err) => {
        if (!active) return;
        onNotify?.(err.message || 'Etkinlik yüklenemedi.', 'error');
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, onNotify]);

  useEffect(() => {
    if (!user || !id) return;
    fetchUserInteractions(user.id)
      .then(({ favoriteIds, likedIds }) => {
        setIsFavorited(favoriteIds.includes(id));
        setIsLiked(likedIds.includes(id));
      })
      .catch(() => {});
  }, [user, id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      onNotify?.('Favorilere eklemek için giriş yapın.', 'info');
      navigate('/giris');
      return;
    }
    const prev = isFavorited;
    setIsFavorited(!prev);
    try {
      const next = await toggleFavorite({
        userId: user.id,
        activityId: activity.id,
        isCurrentlyFavorited: prev,
      });
      onNotify?.(
        next ? 'Etkinlik Çantanıza eklendi.' : 'Etkinlik favorilerden çıkarıldı.',
        'success'
      );
    } catch (err) {
      setIsFavorited(prev);
      onNotify?.(err.message, 'error');
    }
  };

  const handleToggleLike = async () => {
    if (!user) {
      onNotify?.('Etkinliği beğenmek için giriş yapın.', 'info');
      navigate('/giris');
      return;
    }
    const prev = isLiked;
    const delta = prev ? -1 : 1;
    setIsLiked(!prev);
    setActivity((a) => ({
      ...a,
      likes_count: Math.max(0, (a.likes_count || 0) + delta),
    }));

    try {
      await toggleLike({
        userId: user.id,
        activityId: activity.id,
        isCurrentlyLiked: prev,
      });
    } catch (err) {
      setIsLiked(prev);
      setActivity((a) => ({
        ...a,
        likes_count: Math.max(0, (a.likes_count || 0) - delta),
      }));
      onNotify?.(err.message, 'error');
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Bu etkinliği kalıcı olarak silmek istediğinize emin misiniz?')) {
      return;
    }
    setDeleting(true);
    try {
      await deleteActivity(activity.id);
      onNotify?.('Etkinlik silindi.', 'info');
      navigate('/');
    } catch (err) {
      onNotify?.(err.message || 'Etkinlik silinemedi.', 'error');
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="mx-auto flex max-w-4xl flex-col items-center justify-center px-4 py-24 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-sage-600" />
        <p className="mt-3 text-sm font-medium">Etkinlik detayları yükleniyor...</p>
      </div>
    );
  }

  if (!activity) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="card-surface p-8">
          <h1 className="text-xl font-extrabold text-navy-900">Etkinlik Bulunamadı</h1>
          <p className="mt-2 text-sm text-slate-500">
            Aradığınız etkinlik silinmiş veya bağlantısı değişmiş olabilir.
          </p>
          <Link to="/" className="btn-primary mt-6">
            <ArrowLeft className="h-4 w-4" />
            Etkinlik Bankasına Dön
          </Link>
        </div>
      </div>
    );
  }

  const steps = Array.isArray(activity.steps) ? activity.steps : [];
  const materials = Array.isArray(activity.materials) ? activity.materials : [];
  const isOwner = Boolean(user && activity.user_id && user.id === activity.user_id);

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6 lg:px-8">
      <Link
        to="/"
        className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-sage-700 hover:text-sage-800"
      >
        <ArrowLeft className="h-4 w-4" />
        Etkinlik Bankasına Dön
      </Link>

      {/* Main Header Card */}
      <section className="overflow-hidden rounded-3xl border border-sage-200/80 bg-white shadow-card">
        <div className="bg-gradient-to-br from-sage-50/90 via-white to-cream-100 p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full border border-sage-200 bg-white px-3 py-1 text-xs font-bold text-sage-800">
                <GraduationCap className="h-3.5 w-3.5" />
                {activity.grade_level}
              </span>
              <span className="inline-flex items-center rounded-full bg-sage-600 px-3 py-1 text-xs font-bold text-white">
                {activity.category}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full bg-cream-200 px-3 py-1 text-xs font-bold text-navy-800">
                <Clock className="h-3.5 w-3.5 text-sage-700" />
                {activity.duration_minutes} Dakika
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleToggleLike}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  isLiked
                    ? 'border-rose-200 bg-rose-50 text-rose-600'
                    : 'border-sage-200 bg-white text-slate-600 hover:bg-rose-50 hover:text-rose-600'
                }`}
              >
                <Heart className={`h-4 w-4 ${isLiked ? 'fill-current' : ''}`} />
                {activity.likes_count ?? 0}
              </button>

              <button
                type="button"
                onClick={handleToggleFavorite}
                className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-bold transition-all ${
                  isFavorited
                    ? 'border-sage-300 bg-sage-100 text-sage-800'
                    : 'border-sage-200 bg-white text-navy-700 hover:bg-sage-50'
                }`}
              >
                <Bookmark className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
                {isFavorited ? 'Favorilerde' : 'Favorile'}
              </button>

              {isOwner && (
                <button
                  type="button"
                  disabled={deleting}
                  onClick={handleDelete}
                  className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50"
                  title="Etkinliği sil"
                >
                  <Trash2 className="h-4 w-4" />
                  Sil
                </button>
              )}
            </div>
          </div>

          <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900 sm:text-3xl">
            {activity.title}
          </h1>

          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-slate-600 sm:text-base">
            {activity.summary}
          </p>

          <div className="mt-6 flex flex-col items-start justify-between gap-4 border-t border-sage-100 pt-5 sm:flex-row sm:items-center">
            <div className="flex items-center gap-2.5 text-sm">
              <UserCircle2 className="h-9 w-9 text-sage-600" />
              <div>
                <p className="font-bold text-navy-900">
                  {activity.author_name || 'RehberKutu Editör'}
                </p>
                <p className="text-xs text-slate-500">
                  {activity.author_title || 'Okul Psikolojik Danışmanı'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setModeratorOpen(true)}
              className="btn-primary w-full px-6 py-3.5 text-sm shadow-md sm:w-auto"
            >
              <Play className="h-4 w-4 fill-current" />
              Oturumu Başlat (Moderatör Modu)
            </button>
          </div>
        </div>
      </section>

      {/* Details Grid */}
      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Steps */}
        <div className="space-y-6 lg:col-span-8">
          {/* Objective */}
          <section className="card-surface p-6">
            <div className="flex items-center gap-2.5 text-navy-900">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-sage-100 text-sage-700">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="text-base font-extrabold">Kazanım ve Amaç</h2>
            </div>
            <p className="mt-3 text-sm leading-relaxed text-slate-700">
              {activity.objective}
            </p>
          </section>

          {/* Steps List */}
          <section className="card-surface p-6">
            <div className="mb-5 flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-navy-900">
                Uygulama Adımları ({steps.length} Adım)
              </h2>
              <button
                type="button"
                onClick={() => setModeratorOpen(true)}
                className="text-xs font-bold text-sage-700 hover:underline"
              >
                Canlı Sunumda Aç &rarr;
              </button>
            </div>

            <ol className="space-y-4">
              {steps.map((step, index) => (
                <li
                  key={index}
                  className="rounded-2xl border border-sage-100 bg-cream-50/70 p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5">
                      <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-sage-600 text-xs font-extrabold text-white">
                        {index + 1}
                      </span>
                      <h3 className="text-sm font-extrabold text-navy-900 sm:text-base">
                        {step.title}
                      </h3>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-sage-700 ring-1 ring-sage-200/70">
                      {step.duration_minutes || 5} dk
                    </span>
                  </div>

                  <p className="mt-2.5 text-sm leading-relaxed text-slate-700">
                    {step.description}
                  </p>

                  {step.tip && (
                    <div className="mt-3 flex items-start gap-2 rounded-xl bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900">
                      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
                      <span>
                        <strong>İpucu:</strong> {step.tip}
                      </span>
                    </div>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </div>

        {/* Right Sidebar: Materials & Counselor Note */}
        <aside className="space-y-6 lg:col-span-4">
          <section className="card-surface p-6">
            <div className="flex items-center gap-2 text-navy-900">
              <CheckSquare className="h-5 w-5 text-sage-600" />
              <h2 className="text-base font-extrabold">Gerekli Materyaller</h2>
            </div>

            {materials.length === 0 ? (
              <p className="mt-3 text-sm text-slate-500">
                Özel materyal gerektirmez; sınıf ortamında doğrudan uygulanabilir.
              </p>
            ) : (
              <ul className="mt-4 space-y-2.5">
                {materials.map((item, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-sm text-slate-700"
                  >
                    <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sage-500" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {activity.counselor_notes && (
            <section className="rounded-2xl border border-terracotta-100 bg-terracotta-50/70 p-6">
              <div className="flex items-center gap-2 text-terracotta-600">
                <Info className="h-5 w-5" />
                <h2 className="text-sm font-extrabold uppercase tracking-wide">
                  Psikolojik Danışman Notu
                </h2>
              </div>
              <p className="mt-2.5 text-sm leading-relaxed text-navy-800">
                {activity.counselor_notes}
              </p>
            </section>
          )}
        </aside>
      </div>

      {/* Moderator Mode */}
      {moderatorOpen && (
        <ModeratorMode
          activity={activity}
          onClose={() => setModeratorOpen(false)}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
