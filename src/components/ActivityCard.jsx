import { Link } from 'react-router-dom';
import {
  Bookmark,
  Clock,
  Heart,
  Layers,
  Play,
  GraduationCap,
  ArrowRight,
} from 'lucide-react';

const GRADE_BADGE_STYLES = {
  İlkokul: 'bg-amber-50 text-amber-800 border-amber-200/80',
  Ortaokul: 'bg-sage-50 text-sage-800 border-sage-200/80',
  Lise: 'bg-sky-50 text-sky-800 border-sky-200/80',
};

const CATEGORY_BADGE_STYLES = {
  'Zaman Yönetimi': 'bg-emerald-50 text-emerald-800',
  'Akran Zorbalığı': 'bg-terracotta-50 text-terracotta-600',
  'Sınav Kaygısı': 'bg-indigo-50 text-indigo-700',
  İletişim: 'bg-teal-50 text-teal-800',
  'Isınma Oyunu': 'bg-orange-50 text-orange-700',
};

export default function ActivityCard({
  activity,
  isFavorited,
  isLiked,
  onToggleFavorite,
  onToggleLike,
  onQuickStart,
}) {
  const stepCount = Array.isArray(activity.steps) ? activity.steps.length : 0;

  return (
    <article className="card-surface group flex h-full flex-col overflow-hidden hover:-translate-y-0.5 hover:border-sage-200 hover:shadow-card">
      <div className="flex flex-1 flex-col p-5">
        {/* Top badges + actions */}
        <div className="mb-3 flex items-start justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <span
              className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${
                GRADE_BADGE_STYLES[activity.grade_level] ||
                'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              <GraduationCap className="h-3 w-3" />
              {activity.grade_level}
            </span>
            <span
              className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${
                CATEGORY_BADGE_STYLES[activity.category] ||
                'bg-sage-50 text-sage-800'
              }`}
            >
              {activity.category}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleFavorite?.(activity.id);
            }}
            className={`rounded-xl p-2 transition-all ${
              isFavorited
                ? 'bg-sage-100 text-sage-700'
                : 'text-slate-400 hover:bg-sage-50 hover:text-sage-700'
            }`}
            title={isFavorited ? 'Favorilerden çıkar' : 'Çantama (Favorilere) ekle'}
            aria-label={isFavorited ? 'Favorilerden çıkar' : 'Favorilere ekle'}
          >
            <Bookmark className={`h-4 w-4 ${isFavorited ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Title & summary */}
        <Link to={`/etkinlik/${activity.id}`} className="group/title block">
          <h3 className="text-lg font-bold leading-snug text-navy-900 transition-colors group-hover/title:text-sage-700">
            {activity.title}
          </h3>
        </Link>

        <p className="mt-2 line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600">
          {activity.summary}
        </p>

        {/* Meta strip */}
        <div className="mt-4 flex flex-wrap items-center gap-3 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1 rounded-lg bg-cream-100 px-2.5 py-1 text-navy-700">
            <Clock className="h-3.5 w-3.5 text-sage-600" />
            {activity.duration_minutes} dk
          </span>
          <span className="inline-flex items-center gap-1 rounded-lg bg-cream-100 px-2.5 py-1 text-navy-700">
            <Layers className="h-3.5 w-3.5 text-sage-600" />
            {stepCount} adım
          </span>
        </div>

        {/* Author */}
        <div className="mt-4 flex items-center justify-between border-t border-sage-100/80 pt-3.5 text-xs text-slate-500">
          <div className="min-w-0">
            <p className="truncate font-semibold text-navy-800">
              {activity.author_name || 'RehberKutu'}
            </p>
            <p className="truncate text-[11px] text-slate-400">
              {activity.author_title || 'Psikolojik Danışman'}
            </p>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              onToggleLike?.(activity.id);
            }}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-xs font-semibold transition-all ${
              isLiked
                ? 'border-rose-200 bg-rose-50 text-rose-600'
                : 'border-slate-200/80 bg-white text-slate-500 hover:border-rose-200 hover:bg-rose-50/60 hover:text-rose-600'
            }`}
            title={isLiked ? 'Beğeniyi geri al' : 'Etkinliği beğen'}
          >
            <Heart className={`h-3.5 w-3.5 ${isLiked ? 'fill-current' : ''}`} />
            <span>{activity.likes_count ?? 0}</span>
          </button>
        </div>
      </div>

      {/* Footer CTA bar */}
      <div className="flex items-center gap-2 border-t border-sage-100 bg-sage-50/50 px-4 py-3">
        <Link
          to={`/etkinlik/${activity.id}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-white px-3 py-2 text-xs font-semibold text-navy-800 shadow-sm ring-1 ring-sage-200/80 transition-colors hover:bg-sage-50"
        >
          Detaylar
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
        {onQuickStart && (
          <button
            type="button"
            onClick={() => onQuickStart(activity)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-sage-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-sage-700"
          >
            <Play className="h-3.5 w-3.5 fill-current" />
            Oturumu Başlat
          </button>
        )}
      </div>
    </article>
  );
}
