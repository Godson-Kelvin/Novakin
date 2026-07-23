import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export type UserRole = 'man' | 'woman' | 'admin' | 'visitor' | 'surrogate-user';
export type PatientCategory = 'egg-donor' | 'sperm-donor' | 'surrogate' | 'patient';
export type AgreementStatus = 'draft' | 'active' | 'completed' | 'terminated';

export interface Agreement {
  id: string;
  status: AgreementStatus;
  createdAt: string;
  effectiveDate: string;
  // Parties
  intendedParentName: string;
  intendedParentName2?: string;
  intendedParentId?: string; // link to user
  surrogateName: string;
  surrogateId?: string; // link to user (surrogate)
  // Clinic
  clinicName: string;
  clinicLocation: string;
  // Compensation (defaults from Ghana template)
  deliveryFee: number; // GH¢
  monthlyStipend: number;
  postDeliveryMonths: number;
  cesarianBonus: number;
  multipleBirthsBonus: number;
  // Custom clauses / notes
  notes?: string;
  // Signatures
  intendedParentSignature?: string;
  intendedParentSignatureDate?: string;
  witness1Name?: string;
  witness1Signature?: string;
  witness1Date?: string;
  surrogateSignature?: string;
  surrogateSignatureDate?: string;
  witness2Name?: string;
  witness2Signature?: string;
  witness2Date?: string;
  // Pregnancy tracking
  pregnancyStartDate?: string;
  expectedDeliveryDate?: string;
  actualDeliveryDate?: string;
  babiesDelivered?: number;
  cesarian?: boolean;
  // Payment tracking
  payments?: Array<{
    id: string;
    date: string;
    amount: number;
    type: 'stipend' | 'delivery' | 'cesarian' | 'multiple-birth' | 'other';
    note?: string;
  }>;
}

export interface LabChecklist {
  investigation: Record<string, boolean>;
  infectionScreen: Record<string, boolean>;
  hormoneProfile: Record<string, boolean>;
  biochemistry: Record<string, boolean>;
  semenAnalysis?: Record<string, boolean>;
}

export interface User {
  id: string;
  role: UserRole;
  category?: PatientCategory; // egg-donor, sperm-donor, surrogate, or generic patient
  name: string;
  email: string;
  password: string;
  age?: number;
  location?: string;
  address?: string;
  bloodGroup?: string;
  height?: number; // cm
  weight?: number; // kg
  bmi?: number;
  availability?: 'Available' | 'Busy' | 'Consultation';
  phone?: string; // only admin can see
  occupation?: string;
  bio?: string;
  createdAt: string;
  checklist?: LabChecklist;
  photo?: string;
  photo2?: string;
  dateOfForm?: string;
  chosenId?: string | null;
  chosenAt?: string; // ISO timestamp when the choice was made
}

interface Toast {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

interface AppState {
  users: User[];
  currentUserId: string | null;
  toasts: Toast[];
  agreements: Agreement[];
  addUser: (u: Omit<User, 'id' | 'createdAt'>) => User | { error: string };
  login: (email: string, password: string, role: UserRole) => User | { error: string };
  logout: () => void;
  updateUser: (id: string, patch: Partial<User>) => void;
  deleteUser: (id: string) => void;
  toggleChecklistItem: (userId: string, category: keyof LabChecklist, key: string) => void;
  currentUser: () => User | null;
  pushToast: (t: Omit<Toast, 'id'>) => void;
  removeToast: (id: number) => void;
  choosePartner: (userId: string, partnerId: string) => void;
  clearChoice: (userId: string) => void;
  adminAddPatient: (u: Omit<User, 'id' | 'createdAt'>) => User | { error: string };
  addAgreement: (a: Omit<Agreement, 'id' | 'createdAt'>) => Agreement;
  updateAgreement: (id: string, patch: Partial<Agreement>) => void;
  deleteAgreement: (id: string) => void;
  addPayment: (agreementId: string, payment: Omit<NonNullable<Agreement['payments']>[number], 'id'>) => void;
}

function makeDefaultChecklist(role: UserRole | 'man' | 'woman'): LabChecklist {
  const investigation: Record<string, boolean> = {
    'Haemoglobin (Hb)': false, 'Blood Group': false, 'Sickling': false,
    'Hb Electrophoresis': false, 'Full Blood Count': false, 'Blood film for mps': false,
    'FBS + 2 hours PP': false, 'OGTT': false, 'G6PD': false, 'Stool RE': false,
    'Urine RE': false, 'Urine Culture and Sensitivity': false, 'Blood Culture and Sensitivity': false,
    'Glucose Profile': false, 'Other': false,
  };
  const infectionScreen: Record<string, boolean> = {
    'HIV (1+2) antibodies': false, 'HBsAg': false, 'HCV': false, 'VDRL': false,
    'Rubella': false, 'CMV': false, 'Herpes Simplex Virus antibodies': false,
    'HVS for Culture & Sensitivity': false, 'Endocervical Swab for Culture & Sensitivity': false,
    'TPHA': false, 'Wound swab for Culture & Sensitivity': false, 'Pap Smear': false,
    'VIA': false, 'Other': false,
  };
  const hormoneProfile: Record<string, boolean> = {
    'Serum AMH': false, 'Serum LH': false, 'Serum FSH': false, 'Serum Free T4, T3': false,
    'Serum TSH': false, 'Serum Prolactin': false, 'Serum Testosterone': false,
    'Serum SHBG': false, 'Serum DHEAS': false, 'Fasting Insulin': false, 'Screen Progesterone': false,
    'Serum B-h CG': false, 'Serum E2': false, 'Serum E3': false, 'AFP': false,
    'Ca 125': false, 'PSA': false, 'Other': false,
  };
  const biochemistry: Record<string, boolean> = {
    'Liver Function Test': false, 'Renal Function Test': false, 'Uric Acid': false,
    'Lipid Profile': false, 'Urea': false, 'Creatinine': false, 'Serum Protein': false, 'Other': false,
  };
  const base: LabChecklist = { investigation, infectionScreen, hormoneProfile, biochemistry };
  if (role === 'man' || role === 'sperm-donor' as any) {
    base.semenAnalysis = { 'Semen Analysis': false };
  }
  return base;
}

export const defaultChecklist = makeDefaultChecklist;

function seededChecklist(role: UserRole, checked: string[]): LabChecklist {
  const cl = makeDefaultChecklist(role);
  const set = new Set(checked);
  (Object.keys(cl) as (keyof LabChecklist)[]).forEach(cat => {
    const group = cl[cat] as Record<string, boolean> | undefined;
    if (!group) return;
    Object.keys(group).forEach(k => { if (set.has(k)) group[k] = true; });
  });
  return cl;
}

const computeBmi = (h?: number, w?: number) => {
  if (!h || !w) return undefined;
  const m = h / 100;
  return Math.round((w / (m * m)) * 10) / 10;
};

const seedUsers: User[] = [
  {
    id: 'admin-1', role: 'admin', name: 'CEO',
    email: 'admin@novakin.com', password: 'admin123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'egg-access', role: 'visitor', category: 'egg-donor', name: 'Egg Donor Access',
    email: 'egg@novakin.com', password: 'egg123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'sperm-access', role: 'visitor', category: 'sperm-donor', name: 'Sperm Donor Access',
    email: 'sperm@novakin.com', password: 'sperm123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'surrogate-access', role: 'visitor', category: 'surrogate', name: 'Surrogate Access',
    email: 'surrogate-list@novakin.com', password: 'surrogate123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'parent-access', role: 'visitor', category: 'patient', name: 'Parent & Agency Access',
    email: 'visitor@novakin.com', password: 'parent123',
    createdAt: new Date().toISOString(),
  },
  {
    id: 'surrogate-user-1', role: 'surrogate-user', name: 'Agency Agreement Access',
    email: 'surrogate@novakin.com', password: 'agency123',
    createdAt: new Date().toISOString(),
  },
  // Sperm donor
  {
    id: 'man-1', role: 'man', category: 'sperm-donor',
    name: 'James Okafor', email: 'james@example.com', password: 'password1',
    age: 28, location: 'Lagos', address: '12 Adeola Odeku St, Victoria Island, Lagos',
    bloodGroup: 'O+', height: 182, weight: 78, bmi: computeBmi(182, 78),
    availability: 'Available', phone: '+234 801 234 5678',
    occupation: 'Engineer',
    bio: 'Registered sperm donor. Healthy, non-smoker, athletic. Willing to help build families.',
    dateOfForm: new Date(Date.now() - 86400000 * 12).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 12).toISOString(),
    checklist: seededChecklist('man', ['Haemoglobin (Hb)', 'Blood Group', 'Sickling', 'HIV (1+2) antibodies', 'HBsAg', 'Serum Testosterone', 'Serum LH', 'Liver Function Test', 'Semen Analysis']),
    chosenId: 'woman-1', // James chose Ada
    chosenAt: new Date(Date.now() - 1000 * 60 * 60 * 6).toISOString(), // 6 hours ago
  },
  // Sperm donor
  {
    id: 'man-2', role: 'man', category: 'sperm-donor',
    name: 'Michael Adeyemi', email: 'michael@example.com', password: 'password1',
    age: 32, location: 'Abuja', address: '5 Aminu Kano Cres, Wuse II, Abuja',
    bloodGroup: 'A+', height: 178, weight: 82, bmi: computeBmi(178, 82),
    availability: 'Consultation', phone: '+234 802 987 6543',
    occupation: 'Teacher',
    bio: 'Sperm donor — completed all screenings. Post-graduate education, no family history of hereditary disease.',
    dateOfForm: new Date(Date.now() - 86400000 * 5).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 5).toISOString(),
    checklist: seededChecklist('man', ['Full Blood Count', 'Blood Group', 'HIV (1+2) antibodies', 'Serum FSH', 'PSA']),
    chosenId: 'woman-4', // Michael chose Blessing (surrogate)
    chosenAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 3).toISOString(), // 3 days ago
  },
  // Egg donor
  {
    id: 'woman-1', role: 'woman', category: 'egg-donor',
    name: 'Ada Nwosu', email: 'ada@example.com', password: 'password1',
    age: 26, location: 'Port Harcourt', address: '22 Aba Rd, Port Harcourt',
    bloodGroup: 'B+', height: 165, weight: 58, bmi: computeBmi(165, 58),
    availability: 'Available', phone: '+234 803 111 2222',
    occupation: 'Nurse',
    bio: 'Egg donor — regular cycle, healthy AMH. Kind, empathetic, wants to help families.',
    dateOfForm: new Date(Date.now() - 86400000 * 21).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 21).toISOString(),
    checklist: seededChecklist('woman', ['Haemoglobin (Hb)', 'Blood Group', 'Full Blood Count', 'HIV (1+2) antibodies', 'HBsAg', 'Rubella', 'Serum AMH', 'Serum FSH', 'Serum LH', 'Liver Function Test', 'Renal Function Test', 'Pap Smear']),
    chosenId: 'man-1', // Ada chose James (mutual match!)
    chosenAt: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 min ago
  },
  // Surrogate
  {
    id: 'woman-2', role: 'woman', category: 'surrogate',
    name: 'Chidinma Eze', email: 'chidinma@example.com', password: 'password1',
    age: 29, location: 'Enugu', address: '8 Independence Layout, Enugu',
    bloodGroup: 'AB+', height: 168, weight: 65, bmi: computeBmi(168, 65),
    availability: 'Busy', phone: '+234 809 555 4444',
    occupation: 'Designer',
    bio: 'Surrogate — has one child of her own. Non-smoker, healthy pregnancy history. Warm and reliable.',
    dateOfForm: new Date(Date.now() - 86400000 * 2).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    checklist: seededChecklist('woman', ['Serum AMH', 'Serum FSH', 'Serum E2', 'Serum Prolactin']),
    chosenId: 'man-3', // Chidinma (surrogate) chose David
    chosenAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 14).toISOString(), // 2 weeks ago
  },
  // Another egg donor
  {
    id: 'woman-3', role: 'woman', category: 'egg-donor',
    name: 'Ngozi Okonkwo', email: 'ngozi@example.com', password: 'password1',
    age: 24, location: 'Ibadan', address: '15 Ring Rd, Ibadan',
    bloodGroup: 'A+', height: 162, weight: 55, bmi: computeBmi(162, 55),
    availability: 'Available', phone: '+234 806 777 8888',
    occupation: 'Student',
    bio: 'Egg donor — young, healthy. Excellent AMH levels.',
    dateOfForm: new Date(Date.now() - 86400000 * 7).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
    checklist: seededChecklist('woman', ['Blood Group', 'Serum AMH', 'HIV (1+2) antibodies']),
  },
  // Another surrogate
  {
    id: 'woman-4', role: 'woman', category: 'surrogate',
    name: 'Blessing Ibe', email: 'blessing@example.com', password: 'password1',
    age: 31, location: 'Lagos', address: '10 Lekki Phase 1, Lagos',
    bloodGroup: 'O+', height: 170, weight: 68, bmi: computeBmi(170, 68),
    availability: 'Available', phone: '+234 807 222 3333',
    occupation: 'Nutritionist',
    bio: 'Experienced surrogate — has completed one successful surrogacy previously.',
    dateOfForm: new Date(Date.now() - 86400000 * 15).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
    checklist: seededChecklist('woman', ['Full Blood Count', 'Blood Group', 'HIV (1+2) antibodies', 'HBsAg', 'Pap Smear']),
  },
  // Another sperm donor
  {
    id: 'man-3', role: 'man', category: 'sperm-donor',
    name: 'David Chukwu', email: 'david@example.com', password: 'password1',
    age: 30, location: 'Lagos', address: '3 Ozumba Mbadiwe, Victoria Island, Lagos',
    bloodGroup: 'B+', height: 185, weight: 84, bmi: computeBmi(185, 84),
    availability: 'Available', phone: '+234 805 999 1111',
    occupation: 'Doctor',
    bio: 'Sperm donor — medical professional, thorough health record.',
    dateOfForm: new Date(Date.now() - 86400000 * 3).toISOString().slice(0, 10),
    createdAt: new Date(Date.now() - 86400000 * 3).toISOString(),
    checklist: seededChecklist('man', ['Full Blood Count', 'Blood Group', 'HIV (1+2) antibodies', 'HBsAg', 'HCV', 'Semen Analysis', 'Serum Testosterone']),
    chosenId: 'woman-3', // David chose Ngozi (egg donor)
    chosenAt: new Date(Date.now() - 1000 * 60 * 60 * 24 * 45).toISOString(), // 45 days ago
  },
];

const seedAgreements: Agreement[] = [];

let toastId = 1;

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      users: seedUsers,
      currentUserId: null,
      toasts: [],
      agreements: seedAgreements,
      addAgreement: (a) => {
        const agreement: Agreement = {
          ...a,
          id: `agr-${Date.now()}`,
          createdAt: new Date().toISOString(),
        };
        set({ agreements: [...get().agreements, agreement] });
        return agreement;
      },
      updateAgreement: (id, patch) =>
        set({ agreements: get().agreements.map(a => (a.id === id ? { ...a, ...patch } : a)) }),
      deleteAgreement: (id) =>
        set({ agreements: get().agreements.filter(a => a.id !== id) }),
      addPayment: (agreementId, payment) => {
        set({
          agreements: get().agreements.map(a => {
            if (a.id !== agreementId) return a;
            const payments = [...(a.payments ?? []), { ...payment, id: `p-${Date.now()}` }];
            return { ...a, payments };
          }),
        });
      },
      addUser: (u) => {
        const existing = get().users.find(x => x.email.toLowerCase() === u.email.toLowerCase());
        if (existing) return { error: 'An account with this email already exists.' };
        const user: User = {
          ...u,
          id: `${u.role}-${Date.now()}`,
          createdAt: new Date().toISOString(),
          checklist: u.checklist ?? makeDefaultChecklist(u.role),
        };
        set({ users: [...get().users, user], currentUserId: user.id });
        return user;
      },
      login: (email, password, role) => {
        const u = get().users.find(
          x => x.email.toLowerCase() === email.toLowerCase() && x.password === password && x.role === role,
        );
        if (!u) return { error: 'Invalid credentials for this portal.' };
        set({ currentUserId: u.id });
        return u;
      },
      logout: () => set({ currentUserId: null }),
      updateUser: (id, patch) =>
        set({ users: get().users.map(u => (u.id === id ? { ...u, ...patch } : u)) }),
      deleteUser: (id) =>
        set({ users: get().users.filter(u => u.id !== id) }),
      toggleChecklistItem: (userId, category, key) => {
        const users = get().users.map(u => {
          if (u.id !== userId) return u;
          const checklist = u.checklist ?? makeDefaultChecklist(u.role);
          const group = { ...(checklist[category] ?? {}) } as Record<string, boolean>;
          group[key] = !group[key];
          return { ...u, checklist: { ...checklist, [category]: group } };
        });
        set({ users });
      },
      currentUser: () => {
        const id = get().currentUserId;
        if (!id) return null;
        return get().users.find(u => u.id === id) ?? null;
      },
      pushToast: (t) => {
        const toast = { id: toastId++, ...t };
        set({ toasts: [...get().toasts, toast] });
        setTimeout(() => {
          set({ toasts: get().toasts.filter(x => x.id !== toast.id) });
        }, 3500);
      },
      removeToast: (id) => set({ toasts: get().toasts.filter(t => t.id !== id) }),
      choosePartner: (userId, partnerId) => {
        set({ users: get().users.map(u => (u.id === userId ? { ...u, chosenId: partnerId, chosenAt: new Date().toISOString() } : u)) });
      },
      clearChoice: (userId) => {
        set({ users: get().users.map(u => (u.id === userId ? { ...u, chosenId: null, chosenAt: undefined } : u)) });
      },
      adminAddPatient: (u) => {
        const existing = get().users.find(x => x.email.toLowerCase() === u.email.toLowerCase());
        if (existing) return { error: 'A user with this email already exists.' };
        const user: User = {
          ...u,
          id: `${u.role}-${Date.now()}`,
          createdAt: new Date().toISOString(),
          checklist: u.checklist ?? makeDefaultChecklist(u.role),
        };
        set({ users: [...get().users, user] });
        return user;
      },
    }),
    {
      name: 'novakin-store',
      partialize: (s) => ({ users: s.users, currentUserId: s.currentUserId, agreements: s.agreements }),
      version: 7,
      migrate: () => ({ users: seedUsers, currentUserId: null, agreements: seedAgreements } as any),
    },
  ),
);

export const CATEGORY_META: Record<PatientCategory, { label: string; short: string; color: string; icon: string }> = {
  'egg-donor': { label: 'Egg Donor', short: 'Egg', color: 'from-pink-500 to-fuchsia-600', icon: '🥚' },
  'sperm-donor': { label: 'Sperm Donor', short: 'Sperm', color: 'from-sky-500 to-indigo-600', icon: '💧' },
  'surrogate': { label: 'Surrogate', short: 'Surrogate', color: 'from-emerald-500 to-teal-600', icon: '🤱' },
  'patient': { label: 'Patient', short: 'Patient', color: 'from-rose-500 to-pink-600', icon: '👤' },
};
