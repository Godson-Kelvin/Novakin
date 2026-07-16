import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck, HeartPulse, Sparkles, Baby, Users2,
} from 'lucide-react';
import Logo from '../components/Logo';

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-clinic-gradient">
      <header className="max-w-7xl mx-auto px-6 py-6 flex items-center justify-between">
        <Logo />
        <button
          onClick={() => navigate('/login/admin')}
          className="flex items-center gap-2 text-sm font-semibold text-white bg-gradient-to-r from-rose-600 to-red-800 px-4 py-2.5 rounded-xl hover:opacity-95 transition card-shadow"
        >
          <ShieldCheck className="w-4 h-4" /> Admin Portal
        </button>
      </header>

      {/* HERO */}
      <section className="max-w-7xl mx-auto px-6 pt-4 pb-12 grid lg:grid-cols-2 gap-12 items-center">
        <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.6 }}>
          <div className="inline-flex items-center gap-2 bg-white/70 backdrop-blur rounded-full px-3 py-1.5 border border-pink-200 text-xs font-semibold text-pink-700 mb-4">
            <Sparkles className="w-3.5 h-3.5" /> Egg Donors · Sperm Donors · Surrogates
          </div>
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-maroon leading-tight">
            Building families through <span className="bg-gradient-to-r from-pink-500 to-rose-600 bg-clip-text text-transparent">kinship</span> and care.
          </h1>
          <p className="mt-5 text-gray-600 text-lg max-w-xl">
            NovaKin connects hopeful parents with trusted <span className="font-semibold text-maroon">egg donors</span>,{' '}
            <span className="font-semibold text-maroon">sperm donors</span>, and{' '}
            <span className="font-semibold text-maroon">surrogates</span>.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <Feature icon={Baby} label="Egg & Sperm Donors" />
            <Feature icon={Users2} label="Verified Surrogates" />
            <Feature icon={HeartPulse} label="Full Lab Screening" />
            <Feature icon={ShieldCheck} label="Confidential & Secure" />
          </div>
        </motion.div>

        {/* Hero Image */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.7, delay: 0.15 }}
          className="relative"
        >
          <div className="relative rounded-3xl overflow-hidden card-shadow border border-pink-200">
            <img src="/hero-baby.jpg" alt="Handing over a baby with love" className="w-full h-[420px] sm:h-[500px] object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-maroon/60 via-transparent to-transparent" />
          </div>
        </motion.div>
      </section>

      {/* PORTAL CARDS */}
      <section className="max-w-7xl mx-auto px-6 pb-16">
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          <OfferCard
            title="Egg Donor Portal" icon="🥚" delay={0}
            desc="Browse young, healthy egg donors. Use egg@novakin.com to login."
            gradient="from-pink-500 to-fuchsia-600"
            onClick={() => navigate('/login/visitor?cat=egg-donor')}
          />
          <OfferCard
            title="Sperm Donor Portal" icon="💧" delay={0.1}
            desc="Browse screened sperm donors. Use sperm@novakin.com to login."
            gradient="from-sky-500 to-indigo-600"
            onClick={() => navigate('/login/visitor?cat=sperm-donor')}
          />
          <OfferCard
            title="Surrogate Portal" icon="🤱" delay={0.2}
            desc="Browse experienced surrogates. Use surrogate-list@novakin.com to login."
            gradient="from-emerald-500 to-teal-600"
            onClick={() => navigate('/login/visitor?cat=surrogate')}
          />
          <OfferCard
            title="Parent & Surrogate Agreement" icon="📜" delay={0.3}
            desc="Mutual understanding template between hopeful parents and surrogates."
            gradient="from-maroon to-rose-800"
            onClick={() => navigate('/agreement?view=intended-parent-surrogate')}
          />
          <OfferCard
            title="Surrogate & Agency Agreement" icon="🤝" delay={0.4}
            desc="Private legal framework between the Surrogate and NovaKin Agency."
            gradient="from-teal-600 to-emerald-800"
            onClick={() => navigate('/login/surrogate-user')}
          />
        </div>
      </section>

      <footer className="max-w-7xl mx-auto px-6 py-6 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} NovaKin · Egg Donors · Sperm Donors · Surrogates
      </footer>
    </div>
  );
}

function Feature({ icon: Icon, label }: any) {
  return (
    <div className="inline-flex items-center gap-2 bg-white rounded-full px-3 py-1.5 border border-pink-100 text-xs font-semibold text-maroon card-shadow">
      <Icon className="w-3.5 h-3.5 text-pink-600" /> {label}
    </div>
  );
}

function OfferCard({ title, icon, desc, gradient, delay, onClick }: { title: string; icon: string; desc: string; gradient: string; delay: number; onClick?: () => void }) {
  return (
    <motion.button
      onClick={onClick}
      initial={{ opacity: 0, y: 20 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }}
      transition={{ delay }} whileHover={{ y: -6 }}
      className="text-left bg-white rounded-2xl p-6 border border-pink-100 card-shadow relative overflow-hidden group"
    >
      <div className={`absolute -top-10 -right-10 w-40 h-40 rounded-full bg-gradient-to-br ${gradient} opacity-10 group-hover:opacity-20 transition`} />
      <div className="relative">
        <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${gradient} text-white flex items-center justify-center text-2xl mb-4`}>
          {icon}
        </div>
        <div className="text-xl font-black text-maroon">{title}</div>
        <div className="mt-2 text-sm text-gray-600 leading-relaxed">{desc}</div>
      </div>
    </motion.button>
  );
}
