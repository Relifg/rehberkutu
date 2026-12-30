import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Plus,
  Sparkles,
  Filter,
  RotateCcw,
  BookOpenCheck,
  Timer,
  AlertTriangle,
  Loader2,
} from 'lucide-react';
import { CATEGORIES, GRADE_LEVELS } from '../data/seedActivities';
import {
  fetchActivities,
  fetchUserInteractions,
  toggleFavorite,
  toggleLike,
} from '../lib/api';
import { useAuth } from '../context/AuthContext';
import ActivityCard from '../components/ActivityCard';
import AddActivityModal from '../components/AddActivityModal';
import ModeratorMode from '../components/ModeratorMode';

export default function HomePage({ onNotify }) {
  const { user, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [usingFallback, setUsingFallback] = useState(false);

  const [favoriteIds, setFavoriteIds] = useState([]);
  const [likedIds, setLikedIds] = useState([]);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState('Tümü');
  const [selectedCategory, setSelectedCategory] = useState('Tümü');
  const [sortBy, setSortBy] = useState('newest');

  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [activeModeratorActivity, setActiveModeratorActivity] = useState(null);

  useEffect(() => {
    let active = true;
    setLoading(true);

    fetchActivities()
      .then(({ data, fromFallback }) => {
        if (!active) return;
        setActivities(data);
        setUsingFallback(fromFallback);
      })
      .catch((err) => {
        if (!active) return;
        onNotify?.(
          err.message || 'Etkinlikler yüklenirken bir sorun oluştu.',
          'error'
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [onNotify]);

  useEffect(() => {
    if (!user) {
      setFavoriteIds([]);
      setLikedIds([]);
      return;
    }

    fetchUserInteractions(user.id)
      .then(({ favoriteIds: favs, likedIds: likes }) => {
        setFavoriteIds(favs);
        setLikedIds(likes);
      })
      .catch(() => {
        // Silently ignore if tables aren't initialized yet
      });
  }, [user]);

  const filteredActivities = useMemo(() => {
    const q = searchQuery.trim().toLocaleLowerCase('tr-TR');

    const result = activities.filter((item) => {
      const matchGrade =
        selectedGrade === 'Tümü' || item.grade_level === selectedGrade;
      const matchCategory =
        selectedCategory === 'Tümü' || item.category === selectedCategory;

      if (!matchGrade || !matchCategory) return false;
      if (!q) return true;

      const haystack = [
        item.title,
        item.summary,
        item.objective,
        item.category,
        item.grade_level,
        item.author_name,
        ...(Array.isArray(item.materials) ? item.materials : []),
      ]
        .filter(Boolean)
        .join(' ')
        .toLocaleLowerCase('tr-TR');

      return haystack.includes(q);
    });

    if (sortBy === 'popular') {
      return [...result].sort((a, b) => (b.likes_count || 0) - (a.likes_count || 0));
    }
    if (sortBy === 'shortest') {
      return [...result].sort(
        (a, b) => (a.duration_minutes || 0) - (b.duration_minutes || 0)
      );
    }
    return result;
  }, [activities, searchQuery, selectedGrade, selectedCategory, sortBy]);

  const handleOpenAddModal = () => {
    if (!user) {
      onNotify?.('Yeni etkinlik eklemek için önce giriş yapın.', 'info');
      navigate('/giris');
      return;
    }
    setIsAddModalOpen(true);
  };

  const handleToggleFavorite = async (activityId) => {
    if (!user) {
      onNotify?.('Etkinlikleri Çantanıza eklemek için giriş yapın.', 'info');
      navigate('/giris');
      return;
    }

    const currentlyFav = favoriteIds.includes(activityId);
    setFavoriteIds((prev) =>
      currentlyFav ? prev.filter((id) => id !== activityId) : [...prev, activityId]
    );

    try {
      const nextState = await toggleFavorite({
        userId: user.id,
        activityId,
        isCurrentlyFavorited: currentlyFav,
      });
      onNotify?.(
        nextState ? 'Etkinlik Çantam (Favoriler) alanına eklendi.' : 'Etkinlik favorilerden çıkarıldı.',
        'success'
      );
    } catch (err) {
      // rollback
      setFavoriteIds((prev) =>
        currentlyFav ? [...prev, activityId] : prev.filter((id) => id !== activityId)
      );
      onNotify?.(err.message || 'Favori güncellenemedi.', 'error');
    }
  };

  const handleToggleLike = async (activityId) => {
    if (!user) {
      onNotify?.('Etkinlikleri beğenmek için giriş yapın.', 'info');
      navigate('/giris');
      return;
    }

    const currentlyLiked = likedIds.includes(activityId);
    const delta = currentlyLiked ? -1 : 1;

    setLikedIds((prev) =>
      currentlyLiked ? prev.filter((id) => id !== activityId) : [...prev, activityId]
    );
    setActivities((prev) =>
      prev.map((a) =>
        a.id === activityId
          ? { ...a, likes_count: Math.max(0, (a.likes_count || 0) + delta) }
          : a
      )
    );

    try {
      await toggleLike({
        userId: user.id,
        activityId,
        isCurrentlyLiked: currentlyLiked,
      });
    } catch (err) {
      // rollback
      setLikedIds((prev) =>
        currentlyLiked ? [...prev, activityId] : prev.filter((id) => id !== activityId)
      );
      setActivities((prev) =>
        prev.map((a) =>
          a.id === activityId
            ? { ...a, likes_count: Math.max(0, (a.likes_count || 0) - delta) }
            : a
        )
      );
      onNotify?.(err.message || 'Beğeni güncellenemedi.', 'error');
    }
  };

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedGrade !== 'Tümü' ||
    selectedCategory !== 'Tümü';

  const clearFilters = () => {
    setSearchQuery('');
    setSelectedGrade('Tümü');
    setSelectedCategory('Tümü');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Supabase Configuration Notice (shown only before .env is set) */}
      {!isSupabaseConfigured && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3.5 text-sm text-amber-900">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
          <div>
            <p className="font-bold">Önizleme Modu (Supabase .env henüz tanımlanmadı)</p>
            <p className="mt-0.5 text-xs leading-relaxed text-amber-800">
              Şu an 6 örnek PDR etkinliği önizleme verisi olarak gösteriliyor. Giriş yapma, yeni etkinlik ekleme, favorileme ve kişisel notlar için{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                .env
              </code>{' '}
              dosyanıza Supabase bilgilerinizi ekleyip{' '}
              <code className="rounded bg-amber-100 px-1.5 py-0.5 font-mono text-[11px]">
                supabase/schema.sql
              </code>{' '}
              kodunu çalıştırın.
            </p>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-sage-200/80 bg-gradient-to-br from-white via-sage-50/60 to-cream-200/70 p-6 shadow-card sm:p-10">
        <div className="pointer-events-none absolute -right-12 -top-12 h-56 w-56 rounded-full bg-sage-200/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-16 left-1/3 h-48 w-48 rounded-full bg-terracotta-100/50 blur-3xl" />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sage-200 bg-white/90 px-3 py-1 text-xs font-bold text-sage-700 shadow-sm">
              <Sparkles className="h-3.5 w-3.5" />
              Okul Psikolojik Danışmanları &amp; PDR Öğrencileri İçin
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-navy-900 sm:text-4xl">
              Sınıf Rehberliğine Hazır, Etkileşimli{' '}
              <span className="text-sage-600">Etkinlik Bankası</span>
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
              Kademeye ve temaya göre PDR literatürüne uygun etkinlikleri saniyeler içinde bulun,
              yerleşik geri sayım sayaçlı <strong>Moderatör Modu</strong> ile sınıfta canlı uygulayın
              ve staj notlarınızı güvenle saklayın.
            </p>

            <div className="mt-5 flex flex-wrap items-center gap-4 text-xs font-semibold text-navy-700">
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/85 px-3 py-1.5 shadow-sm ring-1 ring-sage-100">
                <BookOpenCheck className="h-4 w-4 text-sage-600" />
                {activities.length} Uygulamaya Hazır Etkinlik
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-xl bg-white/85 px-3 py-1.5 shadow-sm ring-1 ring-sage-100">
                <Timer className="h-4 w-4 text-sage-600" />
                Adım Adım Moderatör Sayacı
              </span>
            </div>
          </div>

          <div className="flex shrink-0 flex-wrap items-center gap-3">
            <button type="button" onClick={handleOpenAddModal} className="btn-primary py-3">
              <Plus className="h-4 w-4" />
              Yeni Etkinlik Ekle
            </button>
          </div>
        </div>
      </section>

      {/* Search & Filter Panel */}
      <section className="mt-7 rounded-2xl border border-sage-100 bg-white p-4 shadow-soft sm:p-5">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          {/* Search Bar */}
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Etkinlik adı, kazanım, materyal veya anahtar kelime ara..."
              className="input-field pl-10"
            />
          </div>

          {/* Sort */}
          <div className="flex items-center gap-2">
            <Filter className="h-4 w-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="input-field w-auto py-2.5 text-xs font-semibold sm:text-sm"
              aria-label="Sıralama"
            >
              <option value="newest">En Yeni</option>
              <option value="popular">En Çok Beğenilen</option>
              <option value="shortest">Süreye Göre (Kısadan Uzuna)</option>
            </select>
          </div>
        </div>

        {/* Grade & Category Filter Chips */}
        <div className="mt-4 space-y-3 border-t border-sage-100/80 pt-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wide text-slate-400">
              Kademe:
            </span>
            {['Tümü', ...GRADE_LEVELS].map((grade) => (
              <button
                key={grade}
                type="button"
                onClick={() => setSelectedGrade(grade)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedGrade === grade
                    ? 'bg-navy-800 text-white shadow-sm'
                    : 'bg-cream-100 text-navy-700 hover:bg-sage-100'
                }`}
              >
                {grade}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wide text-slate-400">
              Kategori:
            </span>
            {['Tümü', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-all ${
                  selectedCategory === cat
                    ? 'bg-sage-600 text-white shadow-sm'
                    : 'bg-sage-50 text-sage-800 hover:bg-sage-100'
                }`}
              >
                {cat}
              </button>
            ))}

            {hasActiveFilters && (
              <button
                type="button"
                onClick={clearFilters}
                className="ml-auto inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold text-terracotta-600 hover:bg-terracotta-50"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Filtreleri Temizle
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Results Header */}
      <div className="mb-4 mt-7 flex items-center justify-between">
        <p className="text-sm font-semibold text-navy-700">
          {loading
            ? 'Etkinlikler yükleniyor...'
            : `${filteredActivities.length} etkinlik listeleniyor`}
          {usingFallback && !loading && (
            <span className="ml-2 text-xs font-normal text-slate-400">
              (Yerel örnek seti)
            </span>
          )}
        </p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="flex flex-col items-center justify-center rounded-3xl border border-sage-100 bg-white py-20 text-slate-500">
          <Loader2 className="h-8 w-8 animate-spin text-sage-600" />
          <p className="mt-3 text-sm font-medium">Etkinlik bankası hazırlanıyor...</p>
        </div>
      ) : filteredActivities.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-sage-300 bg-white/80 px-6 py-16 text-center">
          <p className="text-base font-bold text-navy-900">
            Aramanızla eşleşen etkinlik bulunamadı.
          </p>
          <p className="mt-1.5 text-sm text-slate-500">
            Filtreleri genişletebilir veya bu alanda kendi özgün etkinliğinizi ekleyebilirsiniz.
          </p>
          <div className="mt-5 flex justify-center gap-3">
            <button type="button" onClick={clearFilters} className="btn-secondary">
              Filtreleri Sıfırla
            </button>
            <button type="button" onClick={handleOpenAddModal} className="btn-primary">
              <Plus className="h-4 w-4" />
              Yeni Etkinlik Ekle
            </button>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredActivities.map((activity) => (
            <ActivityCard
              key={activity.id}
              activity={activity}
              isFavorited={favoriteIds.includes(activity.id)}
              isLiked={likedIds.includes(activity.id)}
              onToggleFavorite={handleToggleFavorite}
              onToggleLike={handleToggleLike}
              onQuickStart={(act) => setActiveModeratorActivity(act)}
            />
          ))}
        </div>
      )}

      {/* Add Activity Modal */}
      <AddActivityModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={(newActivity) =>
          setActivities((prev) => [newActivity, ...prev])
        }
        onNotify={onNotify}
      />

      {/* Quick Live Moderator Mode */}
      {activeModeratorActivity && (
        <ModeratorMode
          activity={activeModeratorActivity}
          onClose={() => setActiveModeratorActivity(null)}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
