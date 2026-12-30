import { Link } from 'react-router-dom';
import { HeartHandshake, ShieldCheck } from 'lucide-react';

export default function Footer() {
  return (
    <footer className="mt-16 border-t border-sage-100 bg-white/80">
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-center sm:flex-row sm:px-6 sm:text-left lg:px-8">
        <div className="flex items-center gap-2.5">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-sage-100 text-sage-700">
            <HeartHandshake className="h-4 w-4" />
          </div>
          <div>
            <p className="text-sm font-bold text-navy-900">RehberKutu</p>
            <p className="text-xs text-slate-500">
              Okul psikolojik danışmanları ve PDR öğrencileri için dijital asistan
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-slate-500">
          <Link to="/" className="hover:text-sage-700">
            Etkinlik Bankası
          </Link>
          <Link to="/pano" className="hover:text-sage-700">
            Pano & Broşür
          </Link>
          <Link to="/cantam" className="hover:text-sage-700">
            Çantam
          </Link>
          <span className="inline-flex items-center gap-1 text-sage-700">
            <ShieldCheck className="h-3.5 w-3.5" />
            Supabase RLS Korumalı
          </span>
        </div>
      </div>
    </footer>
  );
}
