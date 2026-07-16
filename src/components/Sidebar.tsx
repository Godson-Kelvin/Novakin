import { NavLink, useNavigate, useLocation } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, User as UserIcon, FlaskConical, Settings, LogOut, Menu, X, Heart,
  UserPlus, HeartPulse, Egg, Droplet, ChevronDown,
} from 'lucide-react';
import { useState, useEffect, useRef } from 'react';
import Logo from './Logo';
import { useStore } from '../store/useStore';
import SupabaseStatus from './SupabaseStatus';

interface Props {
  base: string;
}

export default function Sidebar({ base }: Props) {
  const [open, setOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const logout = useStore(s => s.logout);
  const push = useStore(s => s.pushToast);
  const user = useStore(s => s.currentUser());
  const userMenuRef = useRef<HTMLDivElement>(null);

  const items = [
    { to: `${base}`, label: 'Overview', icon: LayoutDashboard, end: true },
    { to: `${base}/portal/egg-donor`, label: 'Egg Donors', icon: Egg },
    { to: `${base}/portal/sperm-donor`, label: 'Sperm Donors', icon: Droplet },
    { to: `${base}/portal/surrogate`, label: 'Surrogates', icon: HeartPulse },
    { to: '/visitor?cat=egg-donor', label: 'Egg Donor Portal', icon: Egg },
    { to: '/visitor?cat=sperm-donor', label: 'Sperm Donor Portal', icon: Droplet },
    { to: '/visitor?cat=surrogate', label: 'Surrogate Portal', icon: HeartPulse },
    { to: `${base}/users`, label: 'Patients', icon: UserIcon },
    { to: `${base}/add-patient`, label: 'Add', icon: UserPlus },
    { to: `${base}/lab-info`, label: 'Lab Info', icon: FlaskConical },
    { to: `${base}/choices`, label: 'Chosen', icon: Heart },
    { to: `${base}/settings`, label: 'Settings', icon: Settings },
  ];

  const doLogout = () => {
    logout();
    push({ type: 'success', message: 'You have been logged out.' });
    navigate('/');
  };

  useEffect(() => { setOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  // Close user menu when clicking outside
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, []);

  const isActive = (to: string, end?: boolean) =>
    end ? location.pathname === to : location.pathname === to || location.pathname.startsWith(to + '/');

  return (
    <div className="sticky top-0 z-40">
      {/* Ambient gradient blur behind nav */}
      <div className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-pink-100/40 via-pink-50/20 to-transparent pointer-events-none" />

      <div className="relative">
        {/* Main nav bar */}
        <div className="mx-3 md:mx-4 mt-3 md:mt-4">
          <div className="bg-white/80 backdrop-blur-xl border border-white/60 rounded-2xl shadow-[0_8px_32px_-8px_rgba(122,16,48,0.2)]">
            <div className="flex items-center h-14 px-3">
              {/* Logo */}
              <NavLink to={base} className="flex items-center gap-2 px-2 py-1.5 rounded-xl hover:bg-pink-50/60 transition">
                <Logo compact />
                <div className="hidden sm:block leading-tight border-l border-pink-200 pl-2 ml-1">
                  <div className="text-[10px] font-bold text-pink-600 uppercase tracking-widest">NovaKin</div>
                  <div className="text-[10px] text-gray-500 font-semibold">Admin</div>
                </div>
              </NavLink>

              {/* Divider */}
              <div className="hidden xl:block w-px h-8 bg-pink-100 mx-3" />

              {/* Desktop pill nav (xl+) */}
              <nav className="hidden xl:flex items-center gap-0.5 flex-1 justify-start">
                {items.map(it => {
                  const active = isActive(it.to, it.end);
                  const Icon = it.icon;
                  return (
                    <NavLink
                      key={it.to} to={it.to} end={it.end}
                      className="relative px-3 py-2 rounded-xl text-sm font-semibold transition group"
                    >
                      {active && (
                        <motion.div
                          layoutId="active-nav"
                          className="absolute inset-0 bg-gradient-to-br from-pink-500 to-rose-600 rounded-xl shadow-lg shadow-pink-500/30"
                          transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        />
                      )}
                      <span className={`relative flex items-center gap-1.5 whitespace-nowrap ${active ? 'text-white' : 'text-gray-600 group-hover:text-maroon'}`}>
                        <Icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-pink-500'}`} />
                        {it.label}
                      </span>
                    </NavLink>
                  );
                })}
              </nav>

              {/* Right side (spacer + actions) */}
              <div className="ml-auto flex items-center gap-1.5">
                <SupabaseStatus />

                {/* User dropdown */}
                {user && (
                  <div className="relative" ref={userMenuRef}>
                    <button
                      onClick={() => setUserMenuOpen(o => !o)}
                      className={`flex items-center gap-2 px-1.5 py-1 rounded-xl transition ${
                        userMenuOpen ? 'bg-pink-50' : 'hover:bg-pink-50/70'
                      }`}
                    >
                      <div className="w-9 h-9 rounded-xl overflow-hidden bg-gradient-to-br from-pink-500 via-rose-500 to-fuchsia-600 text-white flex items-center justify-center font-bold text-sm ring-2 ring-white shadow-md">
                        {user.photo
                          ? <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                          : user.name.charAt(0)}
                      </div>
                      <div className="hidden lg:block leading-tight text-left min-w-0">
                        <div className="text-xs font-bold text-maroon truncate max-w-[120px]">{user.name}</div>
                        <div className="text-[10px] text-gray-500 truncate max-w-[120px]">{user.email}</div>
                      </div>
                      <ChevronDown className={`hidden md:block w-3.5 h-3.5 text-gray-400 transition ${userMenuOpen ? 'rotate-180' : ''}`} />
                    </button>

                    <AnimatePresence>
                      {userMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: -8, scale: 0.95 }}
                          animate={{ opacity: 1, y: 0, scale: 1 }}
                          exit={{ opacity: 0, y: -8, scale: 0.95 }}
                          transition={{ duration: 0.15 }}
                          className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl border border-pink-100 shadow-2xl overflow-hidden"
                        >
                          <div className="p-4 bg-gradient-to-br from-pink-50 to-rose-50 border-b border-pink-100">
                            <div className="flex items-center gap-3">
                              <div className="w-12 h-12 rounded-xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center font-bold shrink-0">
                                {user.photo
                                  ? <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                                  : user.name.charAt(0)}
                              </div>
                              <div className="min-w-0">
                                <div className="text-sm font-bold text-maroon truncate">{user.name}</div>
                                <div className="text-xs text-gray-500 truncate">{user.email}</div>
                                <div className="mt-1 inline-flex items-center gap-1 text-[9px] uppercase tracking-wide font-bold text-rose-700 bg-white/70 px-1.5 py-0.5 rounded-full">
                                  {user.role}
                                </div>
                              </div>
                            </div>
                          </div>
                          <div className="p-2">
                            <NavLink to={`${base}/settings`}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-gray-700 hover:bg-pink-50 transition">
                              <Settings className="w-4 h-4 text-pink-500" /> Settings
                            </NavLink>
                            <button onClick={doLogout}
                              className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-rose-700 hover:bg-rose-50 transition">
                              <LogOut className="w-4 h-4" /> Logout
                            </button>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                )}

                {/* Mobile hamburger */}
                <button
                  onClick={() => setOpen(o => !o)}
                  className="xl:hidden ml-1 relative w-10 h-10 flex items-center justify-center rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 text-white shadow-md hover:shadow-lg transition"
                  aria-label="Menu"
                >
                  <AnimatePresence mode="wait" initial={false}>
                    {open ? (
                      <motion.div key="x" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.15 }}>
                        <X className="w-5 h-5" />
                      </motion.div>
                    ) : (
                      <motion.div key="menu" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }} transition={{ duration: 0.15 }}>
                        <Menu className="w-5 h-5" />
                      </motion.div>
                    )}
                  </AnimatePresence>
                </button>
              </div>
            </div>

            {/* Tablet horizontal chip nav (md-lg) */}
            <div className="hidden md:block xl:hidden border-t border-pink-100/70 px-2 py-2">
              <nav className="flex items-center gap-1 overflow-x-auto no-scrollbar">
                {items.map(it => {
                  const active = isActive(it.to, it.end);
                  const Icon = it.icon;
                  return (
                    <NavLink key={it.to} to={it.to} end={it.end}
                      className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition ${
                        active
                          ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/30'
                          : 'bg-pink-50/70 text-gray-700 hover:bg-pink-100'
                      }`}
                    >
                      <Icon className={`w-3 h-3 ${active ? 'text-white' : 'text-pink-500'}`} />
                      {it.label}
                    </NavLink>
                  );
                })}
              </nav>
            </div>
          </div>
        </div>

        {/* Mobile fullscreen menu */}
        <AnimatePresence>
          {open && (
            <>
              <motion.div
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                className="md:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
                onClick={() => setOpen(false)}
              />
              <motion.div
                initial={{ opacity: 0, y: -10, scale: 0.98 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -10, scale: 0.98 }}
                transition={{ duration: 0.2, ease: 'easeOut' }}
                className="md:hidden mx-3 mt-2 relative z-50 bg-white rounded-2xl border border-pink-100 shadow-2xl overflow-hidden"
              >
                <div className="p-4 bg-gradient-to-br from-pink-50 via-rose-50 to-fuchsia-50 border-b border-pink-100">
                  {user && (
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-xl overflow-hidden bg-gradient-to-br from-pink-500 to-rose-700 text-white flex items-center justify-center font-bold shrink-0">
                        {user.photo
                          ? <img src={user.photo} alt={user.name} className="w-full h-full object-cover" />
                          : user.name.charAt(0)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="text-sm font-bold text-maroon truncate">{user.name}</div>
                        <div className="text-xs text-gray-500 truncate">{user.email}</div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="p-2 max-h-[65vh] overflow-y-auto">
                  {items.map((it, i) => {
                    const active = isActive(it.to, it.end);
                    const Icon = it.icon;
                    return (
                      <motion.div
                        key={it.to}
                        initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: i * 0.03 }}
                      >
                        <NavLink to={it.to} end={it.end} onClick={() => setOpen(false)}
                          className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold transition ${
                            active
                              ? 'bg-gradient-to-r from-pink-500 to-rose-600 text-white shadow-md shadow-pink-500/30'
                              : 'text-gray-700 hover:bg-pink-50'
                          }`}
                        >
                          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
                            active ? 'bg-white/20' : 'bg-pink-100'
                          }`}>
                            <Icon className={`w-4 h-4 ${active ? 'text-white' : 'text-pink-600'}`} />
                          </div>
                          {it.label}
                        </NavLink>
                      </motion.div>
                    );
                  })}
                  <motion.button
                    initial={{ opacity: 0, x: -12 }} animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: items.length * 0.03 }}
                    onClick={doLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-semibold text-rose-700 hover:bg-rose-50 transition mt-2 border-t border-pink-100 pt-3"
                  >
                    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-rose-100">
                      <LogOut className="w-4 h-4 text-rose-600" />
                    </div>
                    Logout
                  </motion.button>
                </div>
              </motion.div>
            </>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
