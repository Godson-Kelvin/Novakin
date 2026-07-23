import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ShieldCheck, Sparkles } from 'lucide-react';
import Logo from '../components/Logo';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-clinic-gradient">
      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <button
          onClick={() => navigate('/login/admin')}
          className="flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-800 px-4 py-2.5 rounded-xl hover:opacity-95 transition shadow-lg"
        >
          <ShieldCheck className="w-4 h-4" /> Admin Portal
        </button>
      </header>

      <main className="max-w-7xl mx-auto px-6 pb-16">
        <section className="grid gap-12 lg:grid-cols-[1.2fr_0.8fr] items-center">
          <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
            <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur rounded-full px-4 py-2 border border-pink-200 text-xs font-semibold text-pink-700 mb-6">
              <Sparkles className="w-3.5 h-3.5" /> Egg Donors · Sperm Donors · Surrogates
            </div>
            <h1 className="text-4xl sm:text-5xl font-black text-maroon leading-tight">
              Building families through <span className="bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">kinship</span> and care.
            </h1>
            <p className="mt-5 text-gray-600 text-lg max-w-2xl">
              NovaKin connects hopeful parents with trusted egg donors, sperm donors, and surrogates.
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              <Badge text="Egg & Sperm Donors" />
              <Badge text="Verified Surrogates" />
              <Badge text="Full Lab Screening" />
              <Badge text="Confidential & Secure" />
            </div>
          </motion.div>

          <motion.div initial={{ opacity: 0, scale: 0.96 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}>
            <div className="rounded-[32px] overflow-hidden shadow-2xl border border-white/20">
              <img
                src="/hero-baby.jpg"
                alt="Newborn baby with loving care"
                className="w-full h-[420px] object-cover"
              />
            </div>
          </motion.div>
        </section>

        <section className="mt-12 grid gap-5 lg:grid-cols-3">
          <AgreementCard
            title="Intended Parent(s) & Surrogate"
            description="The core agreement between hopeful parents and their chosen surrogate — covering intentions, medical procedures, parental rights, lifestyle, and confidentiality."
            icon="📜"
            badge="PUBLIC"
            badgeClass="bg-emerald-50 text-emerald-700"
            buttonText="Read now"
            onClick={() => navigate('/agreement?view=intended-parent-surrogate')}
          />
          <AgreementCard
            title="Surrogate & NovaKin Agency"
            description="The private agreement between a Surrogate and NovaKin Agency Limited — governing responsibilities, coordination, and support throughout the surrogacy process."
            icon="🤝"
            badge="LOGIN REQUIRED"
            badgeClass="bg-rose-50 text-rose-700"
            buttonText="Surrogate Login"
            onClick={() => navigate('/login/surrogate-user')}
            note="This agreement is confidential and available only to registered surrogates."
          />
          <AgreementCard
            title="Parent & Agency Agreement"
            description="The formal agreement between Intended Parents and the Agency — access restricted to verified parents."
            icon="🤝"
            badge="LOGIN REQUIRED"
            badgeClass="bg-rose-50 text-rose-700"
            buttonText="Parent Login"
            onClick={() => navigate(`/login/visitor?redirect=${encodeURIComponent('/agreement?view=parent-agency')}`)}
            note="This agreement is confidential and available only to registered intended parents."
          />
        </section>

        <section className="mt-16">
          <div className="mb-8">
            <div className="text-sm uppercase tracking-[0.24em] text-pink-600 font-bold">Quick access</div>
            <h2 className="mt-4 text-3xl font-black text-maroon">Portal access for donors and surrogates</h2>
            <p className="mt-2 text-gray-600 max-w-2xl">
              Access the Egg Donor, Sperm Donor, and Surrogate portals directly from the homepage.
            </p>
          </div>

          <div className="grid gap-5 lg:grid-cols-3">
            <PortalCard
              title="Egg Donor Portal"
              description="Browse young, healthy egg donors. Use egg@novakin.com to login."
              icon="🥚"
              onClick={() => navigate('/login/visitor?cat=egg-donor')}
            />
            <PortalCard
              title="Sperm Donor Portal"
              description="Browse screened sperm donors. Use sperm@novakin.com to login."
              icon="💧"
              onClick={() => navigate('/login/visitor?cat=sperm-donor')}
            />
            <PortalCard
              title="Surrogate Portal"
              description="Browse experienced surrogates. Use surrogate-list@novakin.com to login."
              icon="🤱"
              onClick={() => navigate('/login/visitor?cat=surrogate')}
            />
          </div>
        </section>
      </main>
    </div>
  );
}

function Badge({ text }: { text: string }) {
  return (
    <div className="rounded-full bg-white/90 border border-pink-100 px-4 py-2 text-xs font-semibold text-maroon shadow-sm">
      {text}
    </div>
  );
}

function AgreementCard({ title, description, icon, badge, badgeClass, buttonText, onClick, note }: { title: string; description: string; icon: string; badge: string; badgeClass: string; buttonText: string; onClick: () => void; note?: string }) {
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-[32px] border border-pink-100 bg-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-pink-100 opacity-60 blur-2xl" />
      <div className="absolute -left-10 bottom-6 h-24 w-24 rounded-full bg-rose-100 opacity-70 blur-2xl" />
      <div className="relative p-8 lg:p-10">
        <div className="mb-6 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-pink-500 to-rose-600 text-2xl text-white shadow-lg">
          {icon}
        </div>

        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="text-xl font-black text-maroon">{title}</div>
          <span className={`rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-wide ${badgeClass}`}>
            {badge}
          </span>
        </div>

        <p className="text-sm leading-6 text-gray-600">{description}</p>

        <div className="mt-8 flex flex-col gap-4">
          <button
            type="button"
            className="inline-flex items-center justify-center rounded-full bg-maroon px-5 py-3 text-sm font-semibold text-white shadow-lg transition group-hover:bg-rose-600"
          >
            {buttonText}
            <span className="ml-2">→</span>
          </button>
          {note ? <p className="text-xs text-gray-500">{note}</p> : <div className="h-4" />}
        </div>
      </div>
    </button>
  );
}

function PortalCard({ title, description, icon, onClick }: { title: string; description: string; icon: string; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      className="group relative overflow-hidden rounded-[32px] border border-slate-100 bg-white shadow-xl transition hover:-translate-y-1 hover:shadow-2xl"
    >
      <div className="absolute -right-8 top-6 h-28 w-28 rounded-full bg-sky-100 opacity-70 blur-2xl" />
      <div className="relative p-6 lg:p-8">
        <div className="mb-5 inline-flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-2xl text-white shadow-lg">
          {icon}
        </div>
        <div className="text-xl font-black text-maroon">{title}</div>
        <p className="mt-3 text-sm leading-6 text-gray-600">{description}</p>
      </div>
    </button>
  );
}

function Feature({ icon: Icon, label }: any) {
  return (
    <div className="inline-flex items-center gap-2 bg-white rounded-full px-3 py-1.5 border border-pink-100 text-xs font-semibold text-maroon shadow-sm">
      <Icon className="w-3.5 h-3.5 text-pink-600" /> {label}
    </div>
  );
}
