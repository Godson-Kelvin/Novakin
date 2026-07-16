import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, ShieldCheck, ScrollText, Heart } from 'lucide-react';
import Logo from '../components/Logo';
import { useStore } from '../store/useStore';
import { SurrogateAgencyAgreement } from '../components/AgreementDocs';

export default function SurrogatePortal() {
  const nav = useNavigate();
  const logout = useStore(s => s.logout);
  const push = useStore(s => s.pushToast);
  const user = useStore(s => s.currentUser());

  return (
    <div className="min-h-screen bg-clinic-gradient">
      <header className="bg-white/90 backdrop-blur border-b border-pink-100 sticky top-0 z-30">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="hidden sm:inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded-full text-rose-700 bg-rose-50 border border-rose-200">
              <ShieldCheck className="w-3 h-3" /> Surrogate Access
            </span>
            <button
              onClick={() => { logout(); push({ type: 'success', message: 'Logged out.' }); nav('/'); }}
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-semibold text-rose-700 hover:bg-rose-50"
            >
              <LogOut className="w-4 h-4" /> Log out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-6">
        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
          className="flex items-center gap-3"
        >
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center">
            <Heart className="w-6 h-6 fill-current" />
          </div>
          <div>
            <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 uppercase tracking-widest">
              Surrogate Portal
            </div>
            <h1 className="text-2xl sm:text-3xl font-black text-maroon">Welcome, {user?.name ?? 'Surrogate'}</h1>
            <div className="text-sm text-gray-500">Review your official agreement with NovaKin Agency below.</div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.05 }}
          className="bg-gradient-to-r from-emerald-50 to-white border border-emerald-200 rounded-xl p-4 flex items-start gap-3"
        >
          <ScrollText className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
          <div className="text-sm text-emerald-900">
            <div className="font-bold mb-0.5">Your Agreement with NovaKin Agency</div>
            This document outlines the terms and conditions of your engagement as a surrogate with
            NOVAKIN AGENCY LIMITED. Please read carefully, print or download for your records, and
            reach out to the Agency for any questions.
          </div>
        </motion.div>

        <SurrogateAgencyAgreement />
      </main>
    </div>
  );
}
