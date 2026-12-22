const STORAGE_KEY = 'designproof_state_v1';

export function getRelativeDate(daysFromToday = 0) {
  const d = new Date();
  d.setDate(d.getDate() + daysFromToday);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getDefaultState() {
  return {
    role: 'requester',
    lang: 'id',
    theme: 'light',
    page: 'dashboard',
    workspaceView: 'gallery',
    compareMode: 'side-by-side',
    showGrid: false,
    showPins: true,
    notifOpen: false,
    activeProjectId: null,
    geminiApiKey: '',
    figmaToken: '',
    currentUser: null, // null = belum login (akan diarahkan ke halaman Login)
    accounts: [
      {
        name: 'Super Admin',
        email: 'admin@designproof.com',
        password: 'admin',
        role: 'admin',
        initials: 'AD',
        roleLabel: 'Admin'
      },
      {
        name: 'Rina Kusuma',
        email: 'requester@designproof.com',
        password: '1234',
        role: 'requester',
        initials: 'RK',
        roleLabel: 'Requester'
      },
      {
        name: 'Raka Pratama',
        email: 'designer@designproof.com',
        password: '1234',
        role: 'designer',
        initials: 'RP',
        roleLabel: 'Designer'
      }
    ],
    users: {
      admin: {
        name: 'Super Admin',
        role: 'Administrator',
        initials: 'AD',
        roleLabel: 'Admin',
        email: 'designproof.official@gmail.com'
      },
      requester: {
        name: 'Rina Kusuma',
        role: 'Marketing Lead',
        initials: 'RK',
        roleLabel: 'Requester',
        email: 'designproof.official@gmail.com'
      },
      designer: {
        name: 'Raka Pratama',
        role: 'Senior Visual Designer',
        initials: 'RP',
        roleLabel: 'Designer',
        email: 'designproof.official@gmail.com'
      }
    },
    notifications: [],
    projects: [] // Kosongan — semua data murni dari Supabase
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultState();
    const parsed = JSON.parse(raw);
    const defaults = getDefaultState();
    return {
      ...defaults,
      ...parsed,
      users: defaults.users, // Pastikan properti users selalu lengkap (initials, roleLabel, email)
      accounts: Array.isArray(parsed.accounts) && parsed.accounts.length > 0
        ? parsed.accounts
        : defaults.accounts
    };
  } catch (err) {
    console.warn('Gagal membaca localStorage, menggunakan state default:', err);
    return getDefaultState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Gagal menyimpan ke localStorage:', err);
  }
}