import { loadState, saveState, getRelativeDate } from './services/storage.js';
import { generateDynamicBrief, auditBriefScore } from './services/aiBriefService.js';
import { fetchFigmaFileMetadata } from './services/designIntegrations.js';
import {
  supabase,
  fetchProjectsFromDb,
  createProjectInDb,
  updateProjectInDb,
  deleteProjectInDb,
  fetchUsersFromDb,
  loginUserInDb,
  registerUserInDb
} from './services/supabaseService.js';
import { renderNavbar } from './components/navbar.js';
import { renderDashboard } from './components/dashboard.js';
import { renderBriefBuilder } from './components/briefBuilder.js';
import { renderWorkspace } from './components/workspace.js';
import { renderReviewCompare } from './components/reviewCompare.js';
import { renderHistory } from './components/history.js';
import { renderSettingsModal, renderApprovalModal } from './components/modals.js';
import { renderAuthPage } from './components/auth.js';

let state = loadState();
let draftBrief = { deadlineDate: getRelativeDate(4) };
let aiStatusMessage = '';
let editingProjectId = null;
let authMode = 'login';
let authError = '';

function showToast(msg, type = 'info') {
  const el = document.createElement('div');
  const bg = type === 'success' ? 'bg-[#299D70]' : type === 'error' ? 'bg-[#C83E36]' : 'bg-[#292929]';
  el.className = `pointer-events-auto px-4 py-3 rounded-xl text-white text-xs font-semibold shadow-lg page-animate ${bg}`;
  el.textContent = msg;
  document.getElementById('toast-container').appendChild(el);
  setTimeout(() => el.remove(), 3500);
}

// Helper: Tambah notifikasi lonceng in-app + kirim email via EmailJS ke email user terdaftar
function pushNotification({ title, desc, projectId, targetRole }) {
  if (!state.notifications) state.notifications = [];
  state.notifications.unshift({
    id: `NTF-${Date.now()}`,
    title,
    desc,
    projectId: projectId || '-',
    targetRole: targetRole || null,
    time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }),
    unread: true
  });
  saveState(state);

  // Ambil akun TERBARU yang cocok dengan targetRole (bukan yang paling atas/default)
  const matchingAccounts = (state.accounts || []).filter(a => a.role === targetRole);
  const targetAcc = matchingAccounts[matchingAccounts.length - 1];

  const recipientEmail = targetAcc?.email || (
    targetRole === 'designer'
      ? state.users?.designer?.email
      : state.users?.requester?.email
  );

  console.log('Mengirim email notif ke:', recipientEmail, '| Role:', targetRole);

  if (window.sendEmailNotif && recipientEmail) {
    window.sendEmailNotif({
      to_email: recipientEmail,
      to_name: targetAcc?.name || (targetRole === 'designer' ? 'Designer' : 'Requester'),
      subject: `[DesignProof] ${title}`,
      message: `${desc} (Proyek: ${projectId || '-'})`
    });
  }
}

function renderAll() {
  document.documentElement.classList.toggle('dark', state.theme === 'dark');

  // Cegah akses sebelum login
  if (!state.currentUser) {
    document.getElementById('navbar-root').innerHTML = '';
    document.getElementById('app-view-container').innerHTML = renderAuthPage(authMode, authError);
    return;
  }

  document.getElementById('navbar-root').innerHTML = renderNavbar(state);

  const root = document.getElementById('app-view-container');
  if (state.page === 'dashboard') {
    root.innerHTML = renderDashboard(state);
  } else if (state.page === 'brief') {
    root.innerHTML = renderBriefBuilder(state, draftBrief, aiStatusMessage);
  } else if (state.page === 'workspace') {
    root.innerHTML = renderWorkspace(state);
  } else if (state.page === 'review') {
    root.innerHTML = renderReviewCompare(state);
  } else if (state.page === 'history') {
    root.innerHTML = renderHistory(state);
  }
}

window.appActions = {
  // ===== AUTH (SUPABASE LOGIN / REGISTER / LOGOUT) =====
  setAuthMode(mode) {
    authMode = mode;
    authError = '';
    renderAll();
  },

  async handleLogin(e) {
    e.preventDefault();
    const email = document.getElementById('auth-email').value.trim().toLowerCase();
    const password = document.getElementById('auth-password').value;

    try {
      let acc = null;
      if (supabase) {
        acc = await loginUserInDb(email, password);
      } else {
        acc = (state.accounts || []).find(a => a.email.toLowerCase() === email && a.password === password);
      }
      if (!acc) {
        authError = 'Email atau password salah!';
        return renderAll();
      }
      state.currentUser = acc;
      state.role = acc.role;
      authError = '';
      saveState(state);
      showToast(`Selamat datang, ${acc.name} (${acc.roleLabel})!`, 'success');
      renderAll();
    } catch (err) {
      authError = `Gagal login: ${err.message}`;
      renderAll();
    }
  },

  async handleRegister(e) {
    e.preventDefault();
    const name = document.getElementById('auth-name').value.trim();
    const email = document.getElementById('auth-email').value.trim().toLowerCase();
    const password = document.getElementById('auth-password').value;
    const role = document.getElementById('auth-role').value;
    const initials = name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2);
    const roleLabel = role === 'admin' ? 'Admin' : role === 'designer' ? 'Designer' : 'Requester';
    const newAcc = { name, email, password, role, initials, roleLabel };

    try {
      let savedAcc = newAcc;
      if (supabase) {
        savedAcc = await registerUserInDb(newAcc);
      }
      if (!state.accounts) state.accounts = [];
      state.accounts.push(savedAcc);
      state.currentUser = savedAcc;
      state.role = savedAcc.role;
      authError = '';
      saveState(state);
      showToast(`Akun berhasil dibuat sebagai ${roleLabel}!`, 'success');
      renderAll();
    } catch (err) {
      authError = err.message?.includes('duplicate') || err.code === '23505'
        ? 'Email sudah terdaftar! Silakan login.'
        : `Gagal daftar: ${err.message}`;
      renderAll();
    }
  },

  logout() {
    state.currentUser = null;
    state.notifOpen = false;
    state.mobileMenuOpen = false;
    authMode = 'login';
    saveState(state);
    this.closeModal();
    showToast('Anda telah keluar.', 'info');
    renderAll();
  },

  // ===== NAVIGASI & UI =====
  setLang(lang) {
    state.lang = lang;
    saveState(state);
    renderAll();
  },
  toggleMobileMenu() {
    state.mobileMenuOpen = !state.mobileMenuOpen;
    state.notifOpen = false;
    renderAll();
  },
  toggleNotif() {
    state.notifOpen = !state.notifOpen;
    state.mobileMenuOpen = false;
    renderAll();
  },
  markAllRead() {
    (state.notifications || []).forEach(n => {
      if (!n.targetRole || n.targetRole === state.role || state.role === 'admin') n.unread = false;
    });
    saveState(state);
    renderAll();
  },
  navigate(page) {
    state.page = page;
    state.notifOpen = false;
    state.mobileMenuOpen = false;
    saveState(state);
    renderAll();
  },
  toggleTheme() {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    saveState(state);
    renderAll();
  },
  toggleLang() {
    state.lang = state.lang === 'id' ? 'en' : 'id';
    saveState(state);
    renderAll();
  },
  setWorkspaceView(view) {
    state.workspaceView = view;
    saveState(state);
    renderAll();
  },
  setCompareMode(mode) {
    state.compareMode = mode;
    saveState(state);
    renderAll();
  },
  openProject(id, targetPage = 'review') {
    state.activeProjectId = id;
    state.page = targetPage;
    state.notifOpen = false;
    state.mobileMenuOpen = false;
    saveState(state);
    renderAll();
  },

  toggleGrid() { state.showGrid = !state.showGrid; saveState(state); renderAll(); },
  togglePins() { state.showPins = state.showPins === false ? true : false; saveState(state); renderAll(); },
  setCompareVersions(left, right) { state.cmpLeft = left; state.cmpRight = right; renderAll(); },
  showPinNote(note) { showToast(`Pin: ${note}`, 'info'); },
  expandPreview(id, verCode) {
    const p = state.projects.find(x => x.id === id);
    const v = p?.versions.find(x => x.version === verCode);
    if (!v) return;
    document.getElementById('modal-root').innerHTML = `
      <div class="fixed inset-0 z-50 bg-black/65 flex items-center justify-center p-4" onclick="if(event.target===this) window.appActions.closeModal()">
        <div class="bg-white rounded-2xl max-w-2xl w-full overflow-hidden shadow-studio">
          <div class="px-5 py-3 bg-[#FFF9F5] border-b border-[#EAE4DF] flex justify-between items-center text-xs">
            <span class="font-bold">${v.version} — ${v.fileName} (${v.platform})</span>
            <div class="flex items-center gap-2">
              <a href="${v.fileUrl}" target="_blank" class="px-3 py-1.5 rounded-lg bg-[#F26A38] text-white font-bold">Open in ${v.platform} ↗</a>
              <button onclick="window.appActions.closeModal()" class="text-lg px-2">&times;</button>
            </div>
          </div>
          <div class="p-10 text-white text-center space-y-2" style="background:${v.gradient || 'linear-gradient(135deg, #292929, #F26A38)'};">
            <h2 class="font-heading text-2xl font-extrabold">${v.headline || p.brief.projectName.toUpperCase()}</h2>
            <p class="text-sm text-white/90">${v.subheadline || p.brief.descriptionAndContent}</p>
          </div>
        </div>
      </div>
    `;
  },

  async generateBrief() {
    const title = document.getElementById('f-name')?.value.trim();
    if (!title) return showToast('Ketik judul proyek terlebih dahulu!', 'error');

    aiStatusMessage = 'AI sedang menyusun brief sesuai judul...';
    draftBrief.projectName = title;
    renderAll();

    const result = await generateDynamicBrief(title, state.geminiApiKey);
    if (result) {
      draftBrief = { ...draftBrief, ...result, projectName: title };
      aiStatusMessage = `✓ Disusun oleh ${result.source}`;
      showToast(`Brief berhasil dibuat untuk "${title}"`, 'success');
    }
    renderAll();
  },

  // CREATE & UPDATE (Edit Brief) + Sinkron Supabase + Notif
  async submitBrief(e) {
    e.preventDefault();
    const brief = {
      projectName: document.getElementById('f-name').value.trim(),
      designType: document.getElementById('f-type').value,
      dimensions: document.getElementById('f-dims').value,
      objectiveAndAudience: document.getElementById('f-obj').value.trim(),
      descriptionAndContent: document.getElementById('f-desc').value.trim(),
      references: document.getElementById('f-ref').value.trim()
    };
    const deadlineDate = document.getElementById('f-deadline').value;
    const briefScore = auditBriefScore(brief).score;

    if (editingProjectId) {
      const idx = state.projects.findIndex(x => x.id === editingProjectId);
      if (idx !== -1) {
        state.projects[idx] = { ...state.projects[idx], deadlineDate, briefScore, brief };
        try { await updateProjectInDb(state.projects[idx]); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
        pushNotification({
          title: `Brief Diperbarui: ${brief.projectName}`,
          desc: `Requester memperbarui detail brief proyek ${editingProjectId}.`,
          projectId: editingProjectId,
          targetRole: 'designer'
        });
        showToast(`Brief ${editingProjectId} berhasil diperbarui!`, 'success');
      }
      editingProjectId = null;
    } else {
      const id = `REQ-${String(Date.now()).slice(-4)}`;
      const newProject = {
        id,
        status: 'Under Review',
        deadlineDate,
        briefScore,
        brief,
        revisionQuota: { majorMax: 1, majorUsed: 0, minorMax: 3, minorUsed: 0 },
        versions: [],
        revisions: []
      };
      state.projects.unshift(newProject);
      try { await createProjectInDb(newProject); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
      pushNotification({
        title: `Brief Baru: ${brief.projectName}`,
        desc: `Proyek baru ${id} siap dikerjakan (Deadline: ${deadlineDate}).`,
        projectId: id,
        targetRole: 'designer'
      });
      state.activeProjectId = id;
      showToast(`Brief ${id} berhasil diajukan!`, 'success');
    }

    draftBrief = { deadlineDate: getRelativeDate(4) };
    aiStatusMessage = '';
    state.page = 'workspace';
    state.mobileMenuOpen = false;
    saveState(state);
    renderAll();
  },

  editBrief(id) {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    editingProjectId = id;
    draftBrief = { ...p.brief, deadlineDate: p.deadlineDate };
    aiStatusMessage = `Mode Edit: sedang mengedit brief ${id}`;
    state.page = 'brief';
    state.mobileMenuOpen = false;
    renderAll();
  },

  async deleteProject(id) {
    if (!confirm(`Yakin ingin menghapus proyek ${id}?`)) return;
    state.projects = state.projects.filter(x => x.id !== id);
    if (state.activeProjectId === id) {
      state.activeProjectId = state.projects[0]?.id || null;
    }
    try { await deleteProjectInDb(id); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
    pushNotification({
      title: `Proyek Dihapus: ${id}`,
      desc: `Proyek ${id} telah dihapus dari sistem.`,
      projectId: id,
      targetRole: null
    });
    saveState(state);
    showToast(`Proyek ${id} berhasil dihapus.`, 'info');
    renderAll();
  },

  async uploadVersion(e) {
    e.preventDefault();
    const p = state.projects.find(x => x.id === state.activeProjectId);
    if (!p) return;

    const platform = document.getElementById('up-platform').value;
    const url = document.getElementById('up-url').value.trim();
    let fileName = document.getElementById('up-name').value.trim();
    const changeRaw = document.getElementById('up-changes')?.value.trim();
    const changeSummary = changeRaw
      ? changeRaw.split('\n').map(s => s.trim()).filter(Boolean)
      : ['Update versi desain terbaru'];

    if (platform === 'Figma' && state.figmaToken) {
      try {
        const meta = await fetchFigmaFileMetadata(url, state.figmaToken);
        fileName = fileName || meta.name;
        showToast(`Terhubung ke Figma: ${meta.name}`, 'success');
      } catch (err) {
        showToast(err.message, 'error');
      }
    }

    p.versions.push({
      version: `V${p.versions.length + 1}`,
      platform,
      fileName: fileName || `${platform}_Design_V${p.versions.length + 1}`,
      fileUrl: url,
      uploadedAt: new Date().toLocaleDateString('id-ID'),
      uploadedBy: state.currentUser?.name || state.users.designer?.name || 'Raka Pratama',
      changeSummary
    });

    const revStatus = document.getElementById('up-rev-status')?.value;
    if (revStatus && p.revisions.length > 0) {
      p.revisions[p.revisions.length - 1].status = revStatus;
    }

    p.status = 'Pending Approval';
    try { await updateProjectInDb(p); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
    pushNotification({
      title: `Versi Baru V${p.versions.length} Diunggah`,
      desc: `Designer mengunggah ${platform} untuk proyek ${p.brief.projectName}.`,
      projectId: p.id,
      targetRole: 'requester'
    });
    saveState(state);
    showToast(`Versi V${p.versions.length} berhasil dikirim!`, 'success');
    renderAll();
  },

  async requestRevision(id, category) {
    const p = state.projects.find(x => x.id === id);
    const note = document.getElementById('rev-note')?.value.trim();
    if (!p) return;

    if (!p.revisionQuota) {
      p.revisionQuota = { majorMax: 1, majorUsed: 0, minorMax: 3, minorUsed: 0 };
    }

    const q = p.revisionQuota;
    const isMajor = category === 'Major';

    if (isMajor && q.majorUsed >= q.majorMax) {
      return showToast('Ditolak: Kuota Major Revision sudah habis (maksimal 1x).', 'error');
    }
    if (!isMajor && q.minorUsed >= q.minorMax) {
      return showToast('Ditolak: Kuota Minor Revision sudah habis (maksimal 3x).', 'error');
    }

    if (!note) {
      return showToast('Tulis catatan revisi terlebih dahulu!', 'error');
    }

    if (isMajor) q.majorUsed += 1;
    else q.minorUsed += 1;

    const latestVer = p.versions?.[p.versions.length - 1]?.version || 'V1';
    const nextVer = `V${(p.versions?.length || 1) + 1}`;

    p.revisions.push({
      id: `REV-${String(p.revisions.length + 1).padStart(2, '0')}`,
      category,
      linkedVersion: `${latestVer} → ${nextVer}`,
      feedback: note,
      date: new Date().toLocaleDateString('id-ID'),
      status: 'Open'
    });
    p.status = 'In Revision';

    try { await updateProjectInDb(p); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
    pushNotification({
      title: `${category} Revision Diminta`,
      desc: `Catatan: "${note}"`,
      projectId: p.id,
      targetRole: 'designer'
    });
    saveState(state);
    showToast(`${category} Revision dikirim! Sisa kuota ${isMajor ? `Major: ${q.majorMax - q.majorUsed}` : `Minor: ${q.minorMax - q.minorUsed}`}.`, 'success');
    renderAll();
  },

  openApprovalModal(id) {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    document.getElementById('modal-root').innerHTML = renderApprovalModal(p, state.lang);
  },

  async confirmApprove(id) {
    const p = state.projects.find(x => x.id === id);
    if (!p) return;
    p.status = 'Approved';
    try { await updateProjectInDb(p); } catch (err) { showToast(`Supabase: ${err.message}`, 'error'); }
    pushNotification({
      title: `Desain Disetujui (Approved)`,
      desc: `Proyek ${p.brief.projectName} telah disetujui secara final.`,
      projectId: p.id,
      targetRole: 'designer'
    });
    saveState(state);
    this.closeModal();
    showToast('Desain disetujui secara final!', 'success');
    renderAll();
  },

  openSettings() {
    state.mobileMenuOpen = false;
    state.notifOpen = false;
    document.getElementById('modal-root').innerHTML = renderSettingsModal(state);
  },

  closeModal() {
    document.getElementById('modal-root').innerHTML = '';
  },

  saveSettings() {
    state.geminiApiKey = document.getElementById('set-gemini').value.trim();
    state.figmaToken = document.getElementById('set-figma').value.trim();
    saveState(state);
    this.closeModal();
    showToast('Pengaturan API & Profil disimpan!', 'success');
    renderAll();
  }
};

async function initApp() {
  renderAll();
  if (supabase) {
    try {
      const [dbProjects, dbUsers] = await Promise.all([
        fetchProjectsFromDb(),
        fetchUsersFromDb()
      ]);
      if (dbProjects) {
        state.projects = dbProjects;
        state.activeProjectId = dbProjects[0]?.id || null;
      }
      if (dbUsers) {
        state.accounts = dbUsers;
      }
      saveState(state);
      renderAll();
    } catch (err) {
      showToast(`Gagal sync Supabase: ${err.message}`, 'error');
    }
  }
}

initApp();