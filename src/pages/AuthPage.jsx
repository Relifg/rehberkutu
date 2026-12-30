import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import {
  HeartHandshake,
  Mail,
  Lock,
  User,
  Briefcase,
  Loader2,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { USER_TITLES } from '../data/seedActivities';

export default function AuthPage({ onNotify }) {
  const { user, signIn, signUp, isSupabaseConfigured } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [title, setTitle] = useState(USER_TITLES[0]);
  const [customTitle, setCustomTitle] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState('');

  if (user) {
    return <Navigate to="/cantam" replace />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setInfoMessage('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await signIn({ email, password });
        onNotify?.('RehberKutu’ya hoş geldiniz!', 'success');
        navigate('/cantam');
      } else {
        const finalTitle =
          title === 'Diğer' ? customTitle.trim() || 'PDR Öğrencisi' : title;
        const result = await signUp({
          email,
          password,
          fullName,
          title: finalTitle,
        });

        if (result?.session) {
          onNotify?.('Hesabınız oluşturuldu ve giriş yapıldı!', 'success');
          navigate('/cantam');
        } else {
          setInfoMessage(
            'Kayıt işleminiz alındı! E-posta doğrulaması aktifse gelen kutunuzdaki onay bağlantısına tıkladıktan sonra giriş yapabilirsiniz.'
          );
          setMode('login');
        }
      }
    } catch (err) {
      setError(err.message || 'İşlem sırasında bir hata oluştu.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto flex max-w-5xl items-center justify-center px-4 py-10 sm:px-6 lg:py-16">
      <div className="grid w-full grid-cols-1 overflow-hidden rounded-3xl border border-sage-200/80 bg-white shadow-card lg:grid-cols-12">
        {/* Left Info Panel */}
        <div className="flex flex-col justify-between bg-gradient-to-br from-sage-700 via-sage-600 to-navy-800 p-8 text-white lg:col-span-5 lg:p-10">
          <div>
            <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-sm">
              <HeartHandshake className="h-6 w-6 text-white" />
            </div>
            <h1 className="mt-6 text-2xl font-extrabold leading-tight sm:text-3xl">
              RehberKutu ile Sınıf Rehberliği Hep Yanınızda
            </h1>
            <p className="mt-3 text-sm leading-relaxed text-sage-100">
              PDR öğrencileri ve okul psikolojik danışmanları için tasarlanan dijital çantanızla
              etkinliklerinizi düzenleyin, canlı oturum yönetin ve staj notlarınızı güvenle saklayın.
            </p>
          </div>

          <ul className="mt-8 space-y-3 text-xs font-medium text-sage-50">
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-200" />
              Etkinlik ekleyin, beğenin ve favorilerinize kaydedin
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-200" />
              Sadece size özel (RLS korumalı) staj &amp; oturum notları tutun
            </li>
            <li className="flex items-center gap-2.5">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-sage-200" />
              Canlı Moderatör Modu ile süre yönetimini kolaylaştırın
            </li>
          </ul>
        </div>

        {/* Right Form Panel */}
        <div className="p-7 sm:p-10 lg:col-span-7">
          {/* Switch Tabs */}
          <div className="grid grid-cols-2 rounded-2xl bg-cream-100 p-1">
            <button
              type="button"
              onClick={() => {
                setMode('login');
                setError('');
              }}
              className={`rounded-xl py-2.5 text-sm font-bold transition-all ${
                mode === 'login'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-500 hover:text-navy-800'
              }`}
            >
              Giriş Yap
            </button>
            <button
              type="button"
              onClick={() => {
                setMode('register');
                setError('');
              }}
              className={`rounded-xl py-2.5 text-sm font-bold transition-all ${
                mode === 'register'
                  ? 'bg-white text-navy-900 shadow-sm'
                  : 'text-slate-500 hover:text-navy-800'
              }`}
            >
              Kayıt Ol
            </button>
          </div>

          {!isSupabaseConfigured && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50 p-3.5 text-xs text-amber-900">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                Kimlik doğrulama için <code className="font-mono font-bold">.env</code> dosyasında{' '}
                <code className="font-mono">VITE_SUPABASE_URL</code> ve{' '}
                <code className="font-mono">VITE_SUPABASE_ANON_KEY</code> değerlerinin tanımlı
                olması gerekir.
              </span>
            </div>
          )}

          {error && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm font-medium text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {infoMessage && (
            <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-sage-200 bg-sage-50 p-3.5 text-sm font-medium text-sage-800">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-sage-600" />
              <span>{infoMessage}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                    Ad Soyad *
                  </label>
                  <div className="relative">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="Örn: Ayşe Demir"
                      className="input-field pl-10"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                    Ünvan *
                  </label>
                  <div className="relative">
                    <Briefcase className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                    <select
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      className="input-field pl-10"
                    >
                      {USER_TITLES.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                      <option value="Diğer">Diğer (Kendim yazacağım)</option>
                    </select>
                  </div>
                </div>

                {title === 'Diğer' && (
                  <div>
                    <input
                      type="text"
                      required
                      value={customTitle}
                      onChange={(e) => setCustomTitle(e.target.value)}
                      placeholder="Ünvanınızı yazın (Örn: Aile Danışmanı)"
                      className="input-field"
                    />
                  </div>
                )}
              </>
            )}

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                E-posta Adresi *
              </label>
              <div className="relative">
                <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="ornek@okul.edu.tr"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-bold uppercase tracking-wide text-navy-700">
                Şifre *
              </label>
              <div className="relative">
                <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="En az 6 karakter"
                  className="input-field pl-10"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-primary mt-2 w-full py-3 text-sm"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  {mode === 'login' ? 'Giriş Yapılıyor...' : 'Hesap Oluşturuluyor...'}
                </>
              ) : mode === 'login' ? (
                'Giriş Yap'
              ) : (
                'Ücretsiz Hesap Oluştur'
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
