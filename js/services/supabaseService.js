import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

// GANTI dengan Project URL & Anon Key dari Supabase Dashboard -> Project Settings -> API
const SUPABASE_URL = 'https://oezpcfssqzunctmitjgy.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_C7RcI1gn2YyT6snUm3X6gg_FePvrG7X';

const isConfigured = !SUPABASE_URL.includes('YOUR_PROJECT_ID') && !SUPABASE_ANON_KEY.includes('YOUR_ANON_PUBLIC_KEY');
export const supabase = isConfigured ? createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;

// Konversi format kolom database (snake_case) <-> format app (camelCase)
function fromDb(row) {
  return {
    id: row.id,
    status: row.status,
    deadlineDate: row.deadline_date,
    briefScore: row.brief_score,
    brief: row.brief || {},
    revisionQuota: row.revision_quota || { majorMax: 1, majorUsed: 0, minorMax: 3, minorUsed: 0 },
    versions: row.versions || [],
    revisions: row.revisions || []
  };
}

function toDb(p) {
  return {
    id: p.id,
    status: p.status,
    deadline_date: p.deadlineDate,
    brief_score: p.briefScore ?? 0,
    brief: p.brief,
    revision_quota: p.revisionQuota,
    versions: p.versions || [],
    revisions: p.revisions || []
  };
}

// READ: Ambil semua proyek dari Supabase
export async function fetchProjectsFromDb() {
  if (!supabase) return null;
  const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(fromDb);
}

// CREATE: Tambah proyek baru
export async function createProjectInDb(project) {
  if (!supabase) return null;
  const { error } = await supabase.from('projects').insert([toDb(project)]);
  if (error) throw error;
  return project;
}

// UPDATE: Perbarui proyek (Edit Brief, Upload Versi, Revisi, Approve)
export async function updateProjectInDb(project) {
  if (!supabase) return null;
  const { error } = await supabase.from('projects').update(toDb(project)).eq('id', project.id);
  if (error) throw error;
  return project;
}

// DELETE: Hapus proyek
export async function deleteProjectInDb(id) {
  if (!supabase) return null;
  const { error } = await supabase.from('projects').delete().eq('id', id);
  if (error) throw error;
  return true;
}

export async function fetchUsersFromDb() {
  if (!supabase) return null;
  const { data, error } = await supabase.from('users').select('*');
  if (error) throw error;
  return data.map(u => ({
    id: u.id,
    name: u.name,
    email: u.email,
    password: u.password,
    role: u.role,
    initials: u.initials,
    roleLabel: u.role_label
  }));
}

// Helper: Hash password dengan SHA-256 agar tidak terbaca di database
async function hashPassword(pw) {
  if (window.crypto?.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(pw));
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  // Fallback jika crypto.subtle tidak tersedia (non-HTTPS / file://)
  return CryptoJS.SHA256(pw).toString(CryptoJS.enc.Hex);
}

export async function loginUserInDb(email, password) {
  if (!supabase) return null;
  const hashedPassword = await hashPassword(password);
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('email', email)
    .eq('password', hashedPassword)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    initials: data.initials,
    roleLabel: data.role_label
  };
}

export async function registerUserInDb(acc) {
  if (!supabase) return null;
  const hashedPassword = await hashPassword(acc.password);
  const { data, error } = await supabase
    .from('users')
    .insert([{
      name: acc.name,
      email: acc.email,
      password: hashedPassword,
      role: acc.role,
      initials: acc.initials,
      role_label: acc.roleLabel
    }])
    .select()
    .single();
  if (error) throw error;
  return {
    id: data.id,
    name: data.name,
    email: data.email,
    role: data.role,
    initials: data.initials,
    roleLabel: data.role_label
  };
}