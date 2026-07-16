/**
 * Automatic sync layer between the Zustand store and Supabase.
 *
 * Behavior:
 * - If Supabase is NOT configured (no env vars), everything runs locally
 *   with the existing zustand `persist` middleware — no changes to UX.
 * - If Supabase IS configured, on startup we:
 *     1. Try to pull all users + agreements from Supabase.
 *     2. If Supabase has data, we replace the local seed with it.
 *     3. If Supabase is empty, we push our seed data to it (bootstrap).
 * - After that, every change to the store is mirrored to Supabase
 *   using upsert / delete operations. Simple last-write-wins strategy.
 */

import { supabase, isSupabaseConfigured, type DbUser } from './supabase';
import { useStore, type User, type Agreement } from '../store/useStore';

const userToDb = (u: User): DbUser => ({
  id: u.id,
  role: u.role,
  category: u.category ?? null,
  name: u.name,
  email: u.email,
  password: u.password,
  age: u.age ?? null,
  location: u.location ?? null,
  address: u.address ?? null,
  blood_group: u.bloodGroup ?? null,
  height: u.height ?? null,
  weight: u.weight ?? null,
  bmi: u.bmi ?? null,
  availability: u.availability ?? null,
  phone: u.phone ?? null,
  occupation: u.occupation ?? null,
  bio: u.bio ?? null,
  created_at: u.createdAt,
  checklist: u.checklist ?? null,
  photo: u.photo ?? null,
  photo2: u.photo2 ?? null,
  date_of_form: u.dateOfForm ?? null,
  chosen_id: u.chosenId ?? null,
  chosen_at: u.chosenAt ?? null,
});

const dbToUser = (r: DbUser): User => ({
  id: r.id,
  role: r.role as any,
  category: (r.category ?? undefined) as any,
  name: r.name,
  email: r.email,
  password: r.password,
  age: r.age ?? undefined,
  location: r.location ?? undefined,
  address: r.address ?? undefined,
  bloodGroup: r.blood_group ?? undefined,
  height: r.height ?? undefined,
  weight: r.weight ?? undefined,
  bmi: r.bmi ?? undefined,
  availability: (r.availability ?? undefined) as any,
  phone: r.phone ?? undefined,
  occupation: r.occupation ?? undefined,
  bio: r.bio ?? undefined,
  createdAt: r.created_at,
  checklist: r.checklist ?? undefined,
  photo: r.photo ?? undefined,
  photo2: r.photo2 ?? undefined,
  dateOfForm: r.date_of_form ?? undefined,
  chosenId: r.chosen_id ?? undefined,
  chosenAt: r.chosen_at ?? undefined,
});

let bootstrapped = false;
let lastUserIds = new Set<string>();
let lastAgreementIds = new Set<string>();

export async function initSupabaseSync() {
  if (!isSupabaseConfigured || !supabase) return { ok: false, reason: 'not-configured' as const };

  try {
    // 1. Fetch existing data
    const [{ data: users, error: uErr }, { data: agreements, error: aErr }] = await Promise.all([
      supabase.from('users').select('*'),
      supabase.from('agreements').select('*'),
    ]);
    if (uErr) throw uErr;
    if (aErr) throw aErr;

    const s = useStore.getState();

    if (users && users.length > 0) {
      // Load Supabase data into store
      const mapped = users.map(dbToUser);
      // HARD FIX: If Supabase still has the old name, rename it here
      const cleaned = mapped.map(u => {
        if (u.id === 'admin-1' && u.name.includes('Williams')) return { ...u, name: 'CEO' };
        return u;
      });
      useStore.setState({ users: cleaned });
      // If we cleaned it, push back to Supabase
      if (cleaned.some((u, i) => u.name !== mapped[i].name)) {
        await supabase.from('users').upsert(cleaned.map(userToDb));
      }
    } else {
      // Bootstrap: push seed users to Supabase
      const rows = s.users.map(userToDb);
      if (rows.length > 0) await supabase.from('users').upsert(rows);
    }

    if (agreements && agreements.length > 0) {
      useStore.setState({ agreements: agreements as unknown as Agreement[] });
    } else if (s.agreements.length > 0) {
      await supabase.from('agreements').upsert(s.agreements as any);
    }

    // Track IDs for delete detection
    lastUserIds = new Set(useStore.getState().users.map(u => u.id));
    lastAgreementIds = new Set(useStore.getState().agreements.map(a => a.id));

    bootstrapped = true;

    // 2. Subscribe to store changes → push to Supabase
    useStore.subscribe((state) => {
      if (!bootstrapped || !supabase) return;

      // ------- USERS -------
      const currentIds = new Set(state.users.map(u => u.id));
      // Deleted
      for (const id of lastUserIds) {
        if (!currentIds.has(id)) {
          supabase.from('users').delete().eq('id', id).then();
        }
      }
      // Upsert everything (last-write-wins). Small dataset → cheap.
      const rows = state.users.map(userToDb);
      if (rows.length > 0) supabase.from('users').upsert(rows).then();
      lastUserIds = currentIds;

      // ------- AGREEMENTS -------
      const currentAgIds = new Set(state.agreements.map(a => a.id));
      for (const id of lastAgreementIds) {
        if (!currentAgIds.has(id)) {
          supabase.from('agreements').delete().eq('id', id).then();
        }
      }
      if (state.agreements.length > 0) {
        supabase.from('agreements').upsert(state.agreements as any).then();
      }
      lastAgreementIds = currentAgIds;
    });

    // 3. Realtime subscription — listen to remote changes
    const sb = supabase;
    sb.channel('users-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'users' }, async () => {
        const { data } = await sb.from('users').select('*');
        if (data) {
          bootstrapped = false;
          useStore.setState({ users: data.map(dbToUser) });
          lastUserIds = new Set(data.map(r => r.id));
          bootstrapped = true;
        }
      })
      .subscribe();

    return { ok: true as const };
  } catch (e: any) {
    console.warn('Supabase sync init failed:', e?.message ?? e);
    return { ok: false as const, reason: 'error' as const, error: e };
  }
}
