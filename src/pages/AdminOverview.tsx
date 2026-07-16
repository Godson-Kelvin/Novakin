import { useStore, CATEGORY_META } from '../store/useStore';
import StatCard from '../components/StatCard';
import { Users, UserRound, HeartPulse, ClipboardList, TrendingUp, ArrowRight, Heart } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, ResponsiveContainer, Tooltip, PieChart, Pie, Cell, LineChart, Line, CartesianGrid, Legend,
} from 'recharts';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';

export default function AdminOverview() {
  const users = useStore(s => s.users);

  const patients = users.filter(u => u.role === 'man' || u.role === 'woman');
  const men = users.filter(u => u.role === 'man');
  const women = users.filter(u => u.role === 'woman');
  const eggDonors = patients.filter(u => u.category === 'egg-donor');
  const spermDonors = patients.filter(u => u.category === 'sperm-donor');
  const surrogates = patients.filter(u => u.category === 'surrogate');


  const testStats = (() => {
    let total = 0, done = 0;
    patients.forEach(u => {
      const cl = u.checklist;
      if (!cl) return;
      Object.values(cl).forEach(cat => {
        if (!cat) return;
        Object.values(cat as Record<string, boolean>).forEach(v => {
          total++;
          if (v) done++;
        });
      });
    });
    return { total, done, pending: total - done };
  })();

  const pieData = [
    { name: 'Egg Donors', value: eggDonors.length, fill: '#ec4899' },
    { name: 'Sperm Donors', value: spermDonors.length, fill: '#3b82f6' },
    { name: 'Surrogates', value: surrogates.length, fill: '#10b981' },
  ];

  const dayBuckets = Array.from({ length: 14 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (13 - i));
    return { date: d, key: d.toISOString().slice(0, 10), label: `${d.getMonth() + 1}/${d.getDate()}`, count: 0 };
  });
  users.forEach(u => {
    const k = new Date(u.createdAt).toISOString().slice(0, 10);
    const b = dayBuckets.find(x => x.key === k);
    if (b) b.count++;
  });

  const categoryData = ['investigation', 'infectionScreen', 'hormoneProfile', 'biochemistry'].map(key => {
    let total = 0, done = 0;
    patients.forEach(u => {
      const c = u.checklist?.[key as keyof typeof u.checklist] as Record<string, boolean> | undefined;
      if (!c) return;
      Object.values(c).forEach(v => { total++; if (v) done++; });
    });
    return {
      name: key === 'investigation' ? 'Investig.' :
            key === 'infectionScreen' ? 'Infection' :
            key === 'hormoneProfile' ? 'Hormone' : 'Biochem.',
      Completed: done, Pending: total - done,
    };
  });

  const recent = [...patients].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 5);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-black text-maroon">Admin Overview</h1>
        <div className="text-sm text-gray-500">Snapshot of NovaKin activity across donors, surrogates and patients.</div>
      </div>

      {/* Portal quick-access cards */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
        <QuickNavCard
          title="Egg Donors Portal" count={eggDonors.length}
          icon={HeartPulse} color="from-pink-500 to-fuchsia-600"
          desc="Browse & manage egg donors"
          to="/admin/portal/egg-donor"
        />
        <QuickNavCard
          title="Sperm Donors Portal" count={spermDonors.length}
          icon={HeartPulse} color="from-sky-500 to-indigo-600"
          desc="Browse & manage sperm donors"
          to="/admin/portal/sperm-donor"
        />
        <QuickNavCard
          title="Surrogates Portal" count={surrogates.length}
          icon={Heart} color="from-emerald-500 to-teal-600"
          desc="Browse & manage surrogates"
          to="/admin/portal/surrogate"
        />
      </div>

      <div className="grid sm:grid-cols-2 gap-3">
        <QuickNavCard
          title="All Patients" count={patients.length}
          icon={Users} color="from-rose-500 to-pink-600"
          desc="Full patient directory"
          to="/admin/users"
        />
        <QuickNavCard
          title="Visitor View" count="👁"
          icon={Users} color="from-amber-500 to-orange-600"
          desc="Preview what visitors see"
          to="/visitor"
        />
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard icon={Users} label="Total Patients" value={patients.length} hint="On file" gradient="from-pink-500 to-rose-600" delay={0.0} />
        <StatCard icon={UserRound} label="Men" value={men.length} hint={`${Math.round((men.length / Math.max(1, patients.length)) * 100)}%`} gradient="from-sky-500 to-indigo-600" delay={0.05} />
        <StatCard icon={HeartPulse} label="Women" value={women.length} hint={`${Math.round((women.length / Math.max(1, patients.length)) * 100)}%`} gradient="from-fuchsia-500 to-pink-600" delay={0.1} />
        <StatCard icon={ClipboardList} label="Pending Tests" value={testStats.pending} hint={`${testStats.done} completed`} gradient="from-amber-500 to-orange-500" delay={0.15} />
      </div>

      <div className="grid lg:grid-cols-3 gap-4">
        <ChartCard title="Signups (last 14 days)" delay={0.05} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={240}>
            <LineChart data={dayBuckets}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
              <XAxis dataKey="label" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={11} allowDecimals={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #fce7f3' }} />
              <Line type="monotone" dataKey="count" stroke="#ec4899" strokeWidth={3} dot={{ fill: '#ec4899', r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Donor Categories" delay={0.1}>
          <ResponsiveContainer width="100%" height={240}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={45} outerRadius={80} dataKey="value" paddingAngle={4}>
                {pieData.map((d, i) => <Cell key={i} fill={d.fill} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #fce7f3' }} />
              <Legend />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Lab Test Categories" delay={0.15} className="lg:col-span-2">
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={categoryData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#fce7f3" />
              <XAxis dataKey="name" stroke="#9ca3af" fontSize={11} />
              <YAxis stroke="#9ca3af" fontSize={11} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #fce7f3' }} />
              <Legend />
              <Bar dataKey="Completed" stackId="a" fill="#10b981" />
              <Bar dataKey="Pending" stackId="a" fill="#f59e0b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Recent Additions" delay={0.2}>
          <div className="space-y-2">
            {recent.map((u, i) => {
              const meta = u.category ? CATEGORY_META[u.category] : null;
              return (
                <motion.div
                  key={u.id}
                  initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.25 + i * 0.05 }}
                  className="flex items-center gap-3 p-2 rounded-xl hover:bg-pink-50"
                >
                  <div className={`w-9 h-9 rounded-lg overflow-hidden shrink-0 ${
                    u.role === 'man' ? 'bg-blue-500' : 'bg-pink-500'
                  } text-white flex items-center justify-center font-bold`}>
                    {u.photo ? <img src={u.photo} alt={u.name} className="w-full h-full object-cover" /> : u.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-maroon truncate">{u.name}</div>
                    <div className="text-[10px] text-gray-500 flex items-center gap-1">
                      {meta && <span>{meta.icon} {meta.label}</span>}
                    </div>
                  </div>
                  <TrendingUp className="w-4 h-4 text-emerald-500" />
                </motion.div>
              );
            })}
          </div>
        </ChartCard>
      </div>
    </div>
  );
}

function QuickNavCard({ title, count, icon: Icon, color, desc, to }: any) {
  return (
    <Link to={to}>
      <motion.div whileHover={{ y: -4 }}
        className="bg-white rounded-2xl border border-pink-100 card-shadow p-4 flex items-center gap-3 relative overflow-hidden group">
        <div className={`absolute -top-6 -right-6 w-24 h-24 rounded-full bg-gradient-to-br ${color} opacity-10 group-hover:opacity-20 transition`} />
        <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${color} text-white flex items-center justify-center shrink-0`}>
          <Icon className="w-6 h-6" />
        </div>
        <div className="flex-1 min-w-0 relative">
          <div className="text-xs text-gray-500 uppercase tracking-wide font-bold">{title}</div>
          <div className="text-2xl font-black text-maroon leading-none">{count}</div>
          <div className="text-[11px] text-gray-500 mt-0.5 truncate">{desc}</div>
        </div>
        <ArrowRight className="w-4 h-4 text-pink-500 shrink-0 group-hover:translate-x-1 transition" />
      </motion.div>
    </Link>
  );
}

function ChartCard({ title, children, delay = 0, className = '' }: any) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }}
      className={`bg-white rounded-2xl border border-pink-100 card-shadow p-5 ${className}`}
    >
      <div className="font-bold text-maroon mb-3">{title}</div>
      {children}
    </motion.div>
  );
}
