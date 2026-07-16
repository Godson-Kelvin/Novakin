import { useEffect, useState } from 'react';
import { Database, WifiOff } from 'lucide-react';
import { isSupabaseConfigured, supabase } from '../lib/supabase';

export default function SupabaseStatus() {
  const [ok, setOk] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) { setOk(false); return; }
    supabase.from('users').select('id', { count: 'exact', head: true })
      .then(({ error }) => setOk(!error));
  }, []);

  if (ok === null) return null;

  return (
    <div
      title={ok ? 'Connected to Supabase — data syncs automatically' : 'Running locally (Supabase not configured)'}
      className={`hidden md:inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${
        ok ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-gray-100 text-gray-600 border border-gray-200'
      }`}
    >
      {ok ? <Database className="w-3 h-3" /> : <WifiOff className="w-3 h-3" />}
      {ok ? 'Cloud' : 'Local'}
    </div>
  );
}
