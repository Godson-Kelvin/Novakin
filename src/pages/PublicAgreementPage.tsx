import { Link, useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, ScrollText, Users, Building2, Lock, ArrowRight } from 'lucide-react';
import Logo from '../components/Logo';
import { IntendedParentSurrogateAgreement, ParentAgencyAgreement } from '../components/AgreementDocs';
import { useStore } from '../store/useStore';

type Template = 'menu' | 'intended-parent-surrogate' | 'surrogate-agency' | 'parent-agency';

export default function PublicAgreementPage() {
  const [params, setParams] = useSearchParams();
  const view = (params.get('view') ?? 'menu') as Template;

  const setView = (v: Template) => {
    if (v === 'menu') setParams({});
    else setParams({ view: v });
  };

  return (
    <div className="min-h-screen bg-clinic-gradient">
      <header className="max-w-5xl mx-auto px-6 py-6 flex items-center justify-between">
        {view === 'menu' ? (
          <Link to="/" className="flex items-center gap-2 text-sm text-maroon hover:text-pink-600 font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back to home
          </Link>
        ) : (
          <button onClick={() => setView('menu')}
            className="flex items-center gap-2 text-sm text-maroon hover:text-pink-600 font-semibold">
            <ArrowLeft className="w-4 h-4" /> Back to agreements
          </button>
        )}
        <Logo compact />
      </header>

      <main className="max-w-5xl mx-auto px-6 pb-16">
        <AnimatePresence mode="wait">
          {view === 'menu' && (
            <motion.div key="menu"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur rounded-full px-3 py-1.5 border border-pink-200 text-xs font-semibold text-pink-700 mb-4">
                  <ScrollText className="w-3.5 h-3.5" /> Legal Documents
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-maroon">Agreement Templates</h1>
                <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
                  Choose an agreement template to review. NovaKin provides two agreement templates that
                  govern the surrogacy journey.
                </p>
              </div>

              <div className="grid md:grid-cols-2 gap-5">
                {/* Template 1: Public */}
                <motion.button
                  onClick={() => setView('intended-parent-surrogate')}
                  whileHover={{ y: -6 }}
                  className="text-left bg-white rounded-2xl border border-pink-100 card-shadow p-6 relative overflow-hidden group"
                >
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gradient-to-br from-pink-500 to-rose-600 opacity-10 group-hover:opacity-20 transition" />
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-pink-500 to-rose-600 text-white flex items-center justify-center mb-4">
                      <Users className="w-7 h-7" />
                    </div>
                    <div className="text-xl font-black text-maroon">
                      Intended Parent(s) & Surrogate
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      The core agreement between hopeful parents and their chosen surrogate — covering
                      intentions, medical procedures, parental rights, lifestyle, and confidentiality.
                    </div>
                    <div className="mt-4 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-emerald-700 bg-emerald-50 px-2 py-1 rounded-full">
                        🔓 Public
                      </span>
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-pink-600">
                        Read now <ArrowRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </motion.button>

                {/* Template 2: Login required */}
                <motion.div
                  whileHover={{ y: -6 }}
                  className="text-left bg-white rounded-2xl border border-emerald-100 card-shadow p-6 relative overflow-hidden group"
                >
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gradient-to-br from-emerald-500 to-teal-600 opacity-10 group-hover:opacity-20 transition" />
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mb-4">
                      <Building2 className="w-7 h-7" />
                    </div>
                    <div className="text-xl font-black text-maroon">
                      Surrogate & NovaKin Agency
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      The private agreement between a Surrogate and NovaKin Agency Limited — governing
                      responsibilities, coordination, and support throughout the surrogacy process.
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-rose-700 bg-rose-50 px-2 py-1 rounded-full">
                        <Lock className="w-3 h-3" /> Login required
                      </span>
                      <Link to="/login/surrogate-user"
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-emerald-500 to-teal-600 text-white font-semibold text-xs shadow hover:opacity-95">
                        Surrogate Login <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <div className="mt-3 text-[11px] text-gray-500 italic">
                      This agreement is confidential and available only to registered surrogates.
                    </div>
                  </div>
                </motion.div>
                {/* Template 3: Parent & Agency (login required) */}
                <motion.div
                  whileHover={{ y: -6 }}
                  className="text-left bg-white rounded-2xl border border-emerald-100 card-shadow p-6 relative overflow-hidden group"
                >
                  <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gradient-to-br from-sky-500 to-indigo-600 opacity-10 group-hover:opacity-20 transition" />
                  <div className="relative">
                    <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center mb-4">
                      <Building2 className="w-7 h-7" />
                    </div>
                    <div className="text-xl font-black text-maroon">
                      Parent & Agency Agreement
                    </div>
                    <div className="mt-2 text-sm text-gray-600">
                      The formal agreement between the Intended Parents and the Agency — access restricted to verified parents.
                    </div>
                    <div className="mt-4 flex items-center justify-between gap-2 flex-wrap">
                      <span className="inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wide text-rose-700 bg-rose-50 px-2 py-1 rounded-full">
                        <Lock className="w-3 h-3" /> Login required
                      </span>
                      <Link to={`/login/visitor?redirect=${encodeURIComponent('/agreement?view=parent-agency')}`}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-gradient-to-r from-sky-500 to-indigo-600 text-white font-semibold text-xs shadow hover:opacity-95">
                        Parent Login <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                    <div className="mt-3 text-[11px] text-gray-500 italic">
                      This agreement is confidential and available only to registered intended parents.
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {view === 'intended-parent-surrogate' && (
            <motion.div key="ip-s"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur rounded-full px-3 py-1.5 border border-pink-200 text-xs font-semibold text-pink-700 mb-4">
                  <ScrollText className="w-3.5 h-3.5" /> Template 1 of 2
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-maroon">
                  Agreement between Intended Parent(s) and Surrogate
                </h1>
                <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
                  The template below outlines the mutual understanding between hopeful parents and their
                  chosen surrogate. NovaKin facilitates every step to ensure clarity, care, and
                  protection for all parties.
                </p>
              </div>
              <IntendedParentSurrogateAgreement />
            </motion.div>
          )}
          {view === 'parent-agency' && (
            <motion.div key="parent-agency"
              initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.25 }}
            >
              <div className="text-center mb-8">
                <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur rounded-full px-3 py-1.5 border border-pink-200 text-xs font-semibold text-pink-700 mb-4">
                  <ScrollText className="w-3.5 h-3.5" /> Private Template
                </div>
                <h1 className="text-3xl sm:text-4xl font-black text-maroon">
                  Agreement between Intended Parent(s) and Agency
                </h1>
                <p className="text-sm text-gray-600 mt-2 max-w-2xl mx-auto">
                  The template below outlines the formal agency agreement. You must log in as an intended parent to view this document.
                </p>
              </div>
              {/* gated view: show agreement only to logged-in visitor/admin */}
              {(() => {
                const user = useStore.getState().currentUser ? useStore.getState().users.find(u => u.id === useStore.getState().currentUserId) : null;
                const current = useStore(s => s.currentUser());
                if (!current || (current.role !== 'visitor' && current.role !== 'admin')) {
                  return (
                    <div className="bg-white rounded-2xl border border-pink-100 p-6 text-center">
                      <p className="text-sm text-gray-600 mb-4">You must be logged in as an intended parent to view this agreement.</p>
                      <Link to={`/login/visitor?redirect=${encodeURIComponent('/agreement?view=parent-agency')}`}
                        className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-gradient-to-r from-pink-500 to-rose-600 text-white font-semibold text-sm hover:opacity-95 transition">
                        🔒 Login as parent
                      </Link>
                    </div>
                  );
                }
                return <ParentAgencyAgreement />;
              })()}
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
