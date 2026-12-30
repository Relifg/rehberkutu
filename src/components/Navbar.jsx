import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  Briefcase,
  LayoutGrid,
  LogIn,
  LogOut,
  Menu,
  X,
  HeartHandshake,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar({ onNotify }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Etkinlik Bankası', icon: BookOpen, end: true },
    { to: '/pano', label: 'Pano & Broşür', icon: LayoutGrid },
    { to: '/cantam', label: 'Çantam', icon: Briefcase },
  ];

  const handleSignOut = async () => {
    try {
      await signOut();
      setMobileOpen(false);
      onNotify?.('Hesabınızdan güvenle çıkış yapıldı.', 'info');
      navigate('/');
    } catch (err) {
      onNotify?.(err.message, 'error');
    }
  };

  const navLinkClass = ({ isActive }) =>
    `inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-sm font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-sage-100 text-sage-800 shadow-sm'
        : 'text-navy-700 hover:bg-sage-50 hover:text-sage-700'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-sage-100/90 bg-cream-50/90 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          to="/"
          className="group flex items-center gap-2.5 focus:outline-none"
          onClick={() => setMobileOpen(false)}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sage-600 text-white shadow-sm transition-transform duration-200 group-hover:scale-105">
            <HeartHandshake className="h-5 w-5" />
          </div>
          <div className="leading-tight">
            <span className="block text-lg font-extrabold tracking-tight text-navy-900">
              Rehber<span className="text-sage-600">Kutu</span>
            </span>
            <span className="hidden text-[11px] font-medium text-slate-500 sm:block">
              PDR Dijital Asistanı
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1.5 md:flex" aria-label="Ana menü">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end} className={navLinkClass}>
              <Icon className="h-4 w-4" />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop User Actions */}
        <div className="hidden items-center gap-3 md:flex">
          {user ? (
            <>
              <Link
                to="/cantam"
                className="flex items-center gap-2.5 rounded-xl border border-sage-100 bg-white px-3 py-1.5 text-left shadow-sm transition-colors hover:border-sage-300"
              >
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-100 text-xs font-bold text-sage-800">
                  {(profile?.full_name || 'RK')
                    .split(' ')
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join('')
                    .toUpperCase()}
                </div>
                <div className="max-w-[150px] leading-tight">
                  <p className="truncate text-xs font-bold text-navy-900">
                    {profile?.full_name || 'Kullanıcı'}
                  </p>
                  <p className="truncate text-[11px] text-sage-700">
                    {profile?.title || 'PDR Öğrencisi'}
                  </p>
                </div>
              </Link>
              <button
                type="button"
                onClick={handleSignOut}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-600 transition-colors hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700"
                title="Çıkış Yap"
              >
                <LogOut className="h-4 w-4" />
                Çıkış
              </button>
            </>
          ) : (
            <Link to="/giris" className="btn-primary py-2 text-xs sm:text-sm">
              <LogIn className="h-4 w-4" />
              Giriş Yap / Kayıt Ol
            </Link>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-sage-200 bg-white p-2 text-navy-800 md:hidden"
          aria-label="Menüyü aç veya kapat"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-sage-100 bg-cream-50 px-4 pb-5 pt-3 shadow-lg md:hidden">
          <div className="flex flex-col gap-1.5">
            {navItems.map(({ to, label, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setMobileOpen(false)}
                className={navLinkClass}
              >
                <Icon className="h-4 w-4" />
                {label}
              </NavLink>
            ))}
          </div>

          <div className="mt-4 border-t border-sage-100 pt-4">
            {user ? (
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="truncate text-sm font-bold text-navy-900">
                    {profile?.full_name}
                  </p>
                  <p className="truncate text-xs text-sage-700">{profile?.title}</p>
                </div>
                <button
                  type="button"
                  onClick={handleSignOut}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2 text-xs font-semibold text-rose-700"
                >
                  <LogOut className="h-4 w-4" />
                  Çıkış Yap
                </button>
              </div>
            ) : (
              <Link
                to="/giris"
                onClick={() => setMobileOpen(false)}
                className="btn-primary w-full"
              >
                <LogIn className="h-4 w-4" />
                Giriş Yap / Kayıt Ol
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
