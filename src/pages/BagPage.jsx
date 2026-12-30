import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import {
  Bookmark,
  Briefcase,
  Calendar,
  FilePlus2,
  Loader2,
  Lock,
  LogIn,
  NotebookPen,
  Play,
  Plus,
  ShieldCheck,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { NOTE_TAGS } from '../data/seedActivities';
import {
  createPersonalNote,
  deleteActivity,
  deletePersonalNote,
  fetchPersonalNotes,
  fetchUserFavoritesWithActivities,
  fetchUserOwnActivities,
  toggleFavorite,
} from '../lib/api';
import AddActivityModal from '../components/AddActivityModal';
import ModeratorMode from '../components/ModeratorMode';

export default function BagPage({ onNotify }) {
  const { user, profile, loading: authLoading } = useAuth();

  const [activeTab, setActiveTab] = useState('notes');
  const [loadingData, setLoadingData] = useState(false);

  const [favorites, setFavorites] = useState([]);
  const [ownActivities, setOwnActivities] = useState([]);
  const [notes, setNotes] = useState([]);

  // New note form state
  const [noteTitle, setNoteTitle] = useState('');
  const [noteTag, setNoteTag] = useState(NOTE_TAGS[0]);
  const [noteDate, setNoteDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [noteContent, setNoteContent] = useState('');
  const [savingNote, setSavingNote] = useState(false);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [moderatorActivity, setModeratorActivity] = useState(null);

  const loadBagData = useCallback(async () => {
    if (!user) return;
    setLoadingData(true);
    try {
      const [favList, ownList, noteList] = await Promise.all([
        fetchUserFavoritesWithActivities(user.id),
        fetchUserOwnActivities(user.id),
        fetchPersonalNotes(user.id),
      ]);
      setFavorites(favList);
      setOwnActivities(ownList);
      setNotes(noteList);
    } catch (err) {
      onNotify?.(err.message || 'Çantam verileri alınamadı.', 'error');
    } finally {
      setLoadingData(false);
    }
  }, [user, onNotify]);

  useEffect(() => {
    if (user) {
      loadBagData();
    }
  }, [user, loadBagData]);

  const handleAddNote = async (e) => {
    e.preventDefault();
    if (!user || !noteTitle.trim() || !noteContent.trim()) return;

    setSavingNote(true);
    try {
      const created = await createPersonalNote({
        user_id: user.id,
        title: noteTitle.trim(),
        tag: noteTag,
        content: noteContent.trim(),
        session_date: noteDate || new Date().toISOString().slice(0, 10),
      });
      setNotes((prev) => [created, ...prev]);
      setNoteTitle('');
      setNoteContent('');
      onNotify?.('Kişisel notunuz RLS korumalı alanınıza kaydedildi.', 'success');
    } catch (err) {
      onNotify?.(err.message || 'Not kaydedilirken hata oluştu.', 'error');
    } finally {
      setSavingNote(false);
    }
  };

  const handleDeleteNote = async (noteId) => {
    if (!window.confirm('Bu notu silmek istediğinize emin misiniz?')) return;
    try {
      await deletePersonalNote(noteId);
      setNotes((prev) => prev.filter((n) => n.id !== noteId));
      onNotify?.('Not silindi.', 'info');
    } catch (err) {
      onNotify?.(err.message || 'Not silinemedi.', 'error');
    }
  };

  const handleRemoveFavorite = async (activityId) => {
    if (!user) return;
    try {
      await toggleFavorite({
        userId: user.id,
        activityId,
        isCurrentlyFavorited: true,
      });
      setFavorites((prev) => prev.filter((a) => a.id !== activityId));
      onNotify?.('Etkinlik favorilerinizden çıkarıldı.', 'info');
    } catch (err) {
      onNotify?.(err.message || 'İşlem tamamlanamadı.', 'error');
    }
  };

  const handleDeleteOwnActivity = async (activityId) => {
    if (!window.confirm('Eklediğiniz bu etkinliği kalıcı olarak silmek istiyor musunuz?')) {
      return;
    }
    try {
      await deleteActivity(activityId);
      setOwnActivities((prev) => prev.filter((a) => a.id !== activityId));
      setFavorites((prev) => prev.filter((a) => a.id !== activityId));
      onNotify?.('Etkinliğiniz silindi.', 'info');
    } catch (err) {
      onNotify?.(err.message || 'Etkinlik silinemedi.', 'error');
    }
  };

  if (authLoading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 text-slate-500">
        <Loader2 className="h-8 w-8 animate-spin text-sage-600" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
        <div className="card-surface p-8 text-center sm:p-10">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-sage-100 text-sage-700">
            <Briefcase className="h-8 w-8" />
          </div>
          <h1 className="mt-4 text-2xl font-extrabold text-navy-900">
            Rehberlik Çantanıza Erişin
          </h1>
          <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
            Favorilediğiniz etkinlikleri saklamak, kendi etkinliklerinizi yönetmek ve yalnızca
            sizin görebileceğiniz <strong>Staj / Oturum Notlarınızı</strong> tutmak için giriş
            yapın veya ücretsiz hesap oluşturun.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/giris" className="btn-primary px-6 py-3">
              <LogIn className="h-4 w-4" />
              Giriş Yap / Kayıt Ol
            </Link>
            <Link to="/" className="btn-secondary px-6 py-3">
              Etkinlikleri İncele
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const tabs = [
    {
      id: 'notes',
      label: 'Staj / Oturum Notlarım',
      count: notes.length,
      icon: NotebookPen,
    },
    {
      id: 'favorites',
      label: 'Favori Etkinliklerim',
      count: favorites.length,
      icon: Bookmark,
    },
    {
      id: 'mine',
      label: 'Eklediğim Etkinlikler',
      count: ownActivities.length,
      icon: FilePlus2,
    },
  ];

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Profile Header */}
      <section className="rounded-3xl border border-sage-200/80 bg-gradient-to-br from-white via-sage-50/50 to-cream-100 p-6 shadow-card sm:p-8">
        <div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-sage-600 text-xl font-extrabold text-white shadow-sm">
              {(profile?.full_name || 'RK')
                .split(' ')
                .map((s) => s[0])
                .slice(0, 2)
                .join('')
                .toUpperCase()}
            </div>
            <div className="min-w-0">
              <span className="inline-flex items-center gap-1 rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-bold text-sage-800">
                <UserCheck className="h-3.5 w-3.5" />
                {profile?.title || 'PDR Öğrencisi'}
              </span>
              <h1 className="mt-1 truncate text-2xl font-extrabold text-navy-900">
                {profile?.full_name || 'Kullanıcı'}
              </h1>
              <p className="truncate text-xs text-slate-500">{user.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <div className="rounded-2xl border border-sage-100 bg-white px-4 py-2.5 text-center shadow-sm">
              <p className="text-lg font-extrabold text-sage-700">{favorites.length}</p>
              <p className="text-[11px] font-semibold text-slate-500">Favori</p>
            </div>
            <div className="rounded-2xl border border-sage-100 bg-white px-4 py-2.5 text-center shadow-sm">
              <p className="text-lg font-extrabold text-navy-900">{ownActivities.length}</p>
              <p className="text-[11px] font-semibold text-slate-500">Paylaşım</p>
            </div>
            <div className="rounded-2xl border border-sage-100 bg-white px-4 py-2.5 text-center shadow-sm">
              <p className="text-lg font-extrabold text-terracotta-600">{notes.length}</p>
              <p className="text-[11px] font-semibold text-slate-500">Özel Not</p>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap gap-2">
          {tabs.map(({ id, label, count, icon: Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-sm font-bold transition-all ${
                activeTab === id
                  ? 'bg-sage-600 text-white shadow-sm'
                  : 'border border-sage-200 bg-white text-navy-700 hover:bg-sage-50'
              }`}
            >
              <Icon className="h-4 w-4" />
              {label}
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === id
                    ? 'bg-white/20 text-white'
                    : 'bg-sage-100 text-sage-800'
                }`}
              >
                {count}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="btn-secondary text-xs sm:text-sm"
        >
          <Plus className="h-4 w-4" />
          Yeni Etkinlik Ekle
        </button>
      </div>

      {/* Tab Contents */}
      {loadingData ? (
        <div className="mt-8 flex flex-col items-center justify-center rounded-3xl border border-sage-100 bg-white py-20 text-slate-500">
          <Loader2 className="h-7 w-7 animate-spin text-sage-600" />
          <p className="mt-3 text-sm">Çantanız hazırlanıyor...</p>
        </div>
      ) : (
        <div className="mt-6">
          {/* TAB 1: PRIVATE STAJ / SESSION NOTES */}
          {activeTab === 'notes' && (
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Add Note Form */}
              <form
                onSubmit={handleAddNote}
                className="card-surface h-fit p-6 lg:col-span-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-extrabold text-navy-900">
                    Yeni Staj / Oturum Notu
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-sage-50 px-2.5 py-1 text-[11px] font-bold text-sage-700">
                    <Lock className="h-3 w-3" />
                    RLS Korumalı
                  </span>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Bu notlar yalnızca sizin hesabınıza özeldir; diğer kullanıcılar tarafından
                  görüntülenemez. Etik ilke gereği öğrenci gerçek adlarını yazmamanız önerilir.
                </p>

                <div className="mt-4 space-y-3.5">
                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy-700">
                      Not Başlığı *
                    </label>
                    <input
                      type="text"
                      required
                      value={noteTitle}
                      onChange={(e) => setNoteTitle(e.target.value)}
                      placeholder="Örn: 7/B Zaman Yönetimi Oturum Gözlemi"
                      className="input-field"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="mb-1 block text-xs font-bold text-navy-700">
                        Etiket
                      </label>
                      <select
                        value={noteTag}
                        onChange={(e) => setNoteTag(e.target.value)}
                        className="input-field"
                      >
                        {NOTE_TAGS.map((t) => (
                          <option key={t} value={t}>
                            {t}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-bold text-navy-700">
                        Tarih
                      </label>
                      <input
                        type="date"
                        value={noteDate}
                        onChange={(e) => setNoteDate(e.target.value)}
                        className="input-field"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-bold text-navy-700">
                      Gözlem / Not İçeriği *
                    </label>
                    <textarea
                      rows={5}
                      required
                      value={noteContent}
                      onChange={(e) => setNoteContent(e.target.value)}
                      placeholder="Oturumda öne çıkan noktalar, süpervizyonda sorulacak sorular veya bir sonraki hafta için plan..."
                      className="input-field resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={savingNote}
                    className="btn-primary w-full py-3"
                  >
                    {savingNote ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        Kaydediliyor...
                      </>
                    ) : (
                      <>
                        <Plus className="h-4 w-4" />
                        Notu Güvenle Kaydet
                      </>
                    )}
                  </button>
                </div>
              </form>

              {/* Notes List */}
              <div className="space-y-4 lg:col-span-7">
                <div className="flex items-center gap-2 rounded-2xl border border-sage-200/80 bg-sage-50/70 px-4 py-3 text-xs font-medium text-sage-800">
                  <ShieldCheck className="h-4 w-4 shrink-0 text-sage-600" />
                  <span>
                    Tüm kişisel notlarınız Supabase <strong>Row Level Security (RLS)</strong>{' '}
                    politikasıyla korunur ve yalnızca oturum açtığınız kullanıcı kimliğiyle eşleşir.
                  </span>
                </div>

                {notes.length === 0 ? (
                  <div className="rounded-3xl border border-dashed border-sage-300 bg-white p-12 text-center">
                    <NotebookPen className="mx-auto h-9 w-9 text-sage-400" />
                    <p className="mt-3 text-sm font-bold text-navy-900">
                      Henüz kişisel not eklemediniz.
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Sol taraftaki formdan ilk staj veya oturum gözleminizi kaydedebilirsiniz.
                    </p>
                  </div>
                ) : (
                  notes.map((note) => (
                    <article
                      key={note.id}
                      className="card-surface p-5 hover:border-sage-200"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-[11px] font-bold text-sage-800">
                              {note.tag || 'Oturum Notu'}
                            </span>
                            <span className="inline-flex items-center gap-1 text-xs text-slate-400">
                              <Calendar className="h-3.5 w-3.5" />
                              {note.session_date}
                            </span>
                          </div>
                          <h3 className="mt-2 text-base font-extrabold text-navy-900">
                            {note.title}
                          </h3>
                        </div>

                        <button
                          type="button"
                          onClick={() => handleDeleteNote(note.id)}
                          className="rounded-xl p-2 text-slate-400 transition-colors hover:bg-rose-50 hover:text-rose-600"
                          title="Notu sil"
                          aria-label="Notu sil"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-2.5 whitespace-pre-line text-sm leading-relaxed text-slate-700">
                        {note.content}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 2: FAVORITES */}
          {activeTab === 'favorites' && (
            <div>
              {favorites.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-sage-300 bg-white p-14 text-center">
                  <Bookmark className="mx-auto h-9 w-9 text-sage-400" />
                  <p className="mt-3 text-base font-bold text-navy-900">
                    Favori listeniz henüz boş.
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Etkinlik Bankasındaki beğendiğiniz etkinlikleri yer imine ekleyerek burada
                    hızlıca toplayabilirsiniz.
                  </p>
                  <Link to="/" className="btn-primary mt-5">
                    Etkinlik Bankasına Git
                  </Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {favorites.map((act) => (
                    <div
                      key={act.id}
                      className="card-surface flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-sage-100 px-2.5 py-0.5 text-xs font-bold text-sage-800">
                            {act.grade_level} • {act.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleRemoveFavorite(act.id)}
                            className="rounded-lg p-1.5 text-sage-700 hover:bg-rose-50 hover:text-rose-600"
                            title="Favorilerden çıkar"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                        <Link
                          to={`/etkinlik/${act.id}`}
                          className="mt-2.5 block text-lg font-extrabold text-navy-900 hover:text-sage-700"
                        >
                          {act.title}
                        </Link>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {act.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-sage-100 pt-3.5">
                        <Link
                          to={`/etkinlik/${act.id}`}
                          className="btn-secondary flex-1 py-2 text-xs"
                        >
                          Detayları Gör
                        </Link>
                        <button
                          type="button"
                          onClick={() => setModeratorActivity(act)}
                          className="btn-primary flex-1 py-2 text-xs"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Oturumu Başlat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: OWN ACTIVITIES */}
          {activeTab === 'mine' && (
            <div>
              {ownActivities.length === 0 ? (
                <div className="rounded-3xl border border-dashed border-sage-300 bg-white p-14 text-center">
                  <FilePlus2 className="mx-auto h-9 w-9 text-sage-400" />
                  <p className="mt-3 text-base font-bold text-navy-900">
                    Henüz kendi etkinliğinizi eklemediniz.
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Stajda veya okulda geliştirdiğiniz bir rehberlik etkinliğini paylaşarak
                    topluluğa katkıda bulunun.
                  </p>
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(true)}
                    className="btn-primary mt-5"
                  >
                    <Plus className="h-4 w-4" />
                    İlk Etkinliğimi Ekle
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                  {ownActivities.map((act) => (
                    <div
                      key={act.id}
                      className="card-surface flex flex-col justify-between p-5"
                    >
                      <div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="rounded-full bg-cream-200 px-2.5 py-0.5 text-xs font-bold text-navy-800">
                            {act.grade_level} • {act.category}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleDeleteOwnActivity(act.id)}
                            className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-semibold text-rose-600 hover:bg-rose-50"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            Sil
                          </button>
                        </div>
                        <Link
                          to={`/etkinlik/${act.id}`}
                          className="mt-2.5 block text-lg font-extrabold text-navy-900 hover:text-sage-700"
                        >
                          {act.title}
                        </Link>
                        <p className="mt-1.5 line-clamp-2 text-sm text-slate-600">
                          {act.summary}
                        </p>
                      </div>

                      <div className="mt-4 flex items-center gap-2 border-t border-sage-100 pt-3.5">
                        <Link
                          to={`/etkinlik/${act.id}`}
                          className="btn-secondary flex-1 py-2 text-xs"
                        >
                          İncele
                        </Link>
                        <button
                          type="button"
                          onClick={() => setModeratorActivity(act)}
                          className="btn-primary flex-1 py-2 text-xs"
                        >
                          <Play className="h-3.5 w-3.5 fill-current" />
                          Oturumu Başlat
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Add Activity Modal */}
      <AddActivityModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onCreated={(created) => {
          setOwnActivities((prev) => [created, ...prev]);
          setActiveTab('mine');
        }}
        onNotify={onNotify}
      />

      {/* Moderator Mode */}
      {moderatorActivity && (
        <ModeratorMode
          activity={moderatorActivity}
          onClose={() => setModeratorActivity(null)}
          onNotify={onNotify}
        />
      )}
    </div>
  );
}
