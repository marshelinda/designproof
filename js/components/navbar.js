import { getText } from '../config/i18n.js';

export function renderNavbar(state) {
  const t = getText(state.lang);
  const user = state.currentUser || state.users[state.role] || state.users.requester;
  const totalCount = state.projects.length;
  const activeCount = state.projects.filter(p => p.status !== 'Approved').length;

  const roleNotifs = (state.notifications || []).filter(
    n => !n.targetRole || n.targetRole === state.role || state.role === 'admin'
  );
  const unreadCount = roleNotifs.filter(n => n.unread).length;

  const menus = [
    { key: 'dashboard', label: t.nav.dashboard },
    ...(state.role === 'requester' || state.role === 'admin'
      ? [{ key: 'brief', label: t.nav.brief, pill: 'AI' }]
      : []),
    { key: 'workspace', label: t.nav.workspace, badge: totalCount },
    { key: 'review', label: t.nav.review, badge: activeCount },
    { key: 'history', label: t.nav.history }
  ];

  const renderMenuButtons = (isMobile = false) => menus.map(m => {
    const active = state.page === m.key;
    return `
      <button onclick="window.appActions.navigate('${m.key}')" class="flex items-center ${isMobile ? 'justify-between w-full px-3.5 py-2.5' : 'gap-1.5 px-3 py-1.5'} rounded-xl text-xs font-bold whitespace-nowrap transition-all ${
        active
          ? 'bg-[#FFF0E8] text-[#F26A38]'
          : 'text-[#292929] hover:bg-[#FFF9F5]'
      }">
        <span class="flex items-center gap-1.5">
          <span>${m.label}</span>
          ${m.pill ? `<span class="px-1.5 py-0.5 rounded text-[9.5px] font-extrabold bg-[#F5C451] text-[#292929]">${m.pill}</span>` : ''}
        </span>
        ${m.badge !== undefined ? `<span class="px-1.5 py-0.5 rounded-full text-[10px] font-bold ${active ? 'bg-[#F26A38] text-white' : 'bg-[#FFF0E8] text-[#F26A38]'}">${m.badge}</span>` : ''}
      </button>
    `;
  }).join('');

  return `
    <div class="bg-white/90 backdrop-blur-xl rounded-2xl border border-[#EAE4DF] shadow-studio px-3 sm:px-4 py-2.5 max-w-[1440px] mx-auto relative">
      <div class="flex items-center justify-between gap-2 sm:gap-3">
        <!-- Left: Logo + Nav (Desktop) -->
        <div class="flex items-center gap-3 lg:gap-4 min-w-0">
          <button onclick="window.appActions.navigate('dashboard')" class="flex items-center gap-2 font-heading font-extrabold text-base sm:text-lg shrink-0">
            <span class="w-8 h-8 rounded-lg bg-[#F26A38] text-white flex items-center justify-center text-sm shadow-warm">D</span>
            <span class="hidden sm:inline">DesignProof</span>
            <span class="text-[10px] px-1.5 py-0.5 rounded bg-[#FFF0E8] text-[#F26A38]">AI</span>
          </button>

          <nav class="hidden lg:flex items-center gap-1 overflow-x-auto no-scrollbar">
            ${renderMenuButtons(false)}
          </nav>
        </div>

        <!-- Right: ID/EN, Mode, Notif, Profile, Hamburger (Mobile) -->
        <div class="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <!-- Language Toggle ID | EN -->
          <div class="flex items-center bg-[#FFF9F5] border border-[#EAE4DF] p-0.5 rounded-xl">
            <button onclick="window.appActions.setLang('id')" class="px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold ${state.lang === 'id' ? 'bg-[#F26A38] text-white' : 'text-[#6B6B6B]'}">ID</button>
            <button onclick="window.appActions.setLang('en')" class="px-2 py-1 rounded-lg text-[10.5px] sm:text-[11px] font-bold ${state.lang === 'en' ? 'bg-[#F26A38] text-white' : 'text-[#6B6B6B]'}">EN</button>
          </div>

          <!-- Theme Toggle -->
          <button onclick="window.appActions.toggleTheme()" class="px-2 sm:px-2.5 py-1.5 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] text-xs font-semibold" title="Toggle Theme">
            <span>${state.theme === 'dark' ? '☀️' : '🌙'}</span>
            <span class="hidden sm:inline ml-1">${state.theme === 'dark' ? t.themeLight : t.themeDark}</span>
          </button>

          <!-- Notification Bell -->
          <div class="relative">
            <button onclick="window.appActions.toggleNotif()" class="relative p-2 rounded-xl border border-[#EAE4DF] bg-white hover:border-[#F26A38]/50 text-sm leading-none" aria-label="Notifications">
              🔔
              ${unreadCount > 0 ? `<span class="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#F26A38] text-white text-[10px] font-bold flex items-center justify-center">${unreadCount}</span>` : ''}
            </button>

            ${state.notifOpen ? `
              <div class="fixed sm:absolute right-3 sm:right-0 left-3 sm:left-auto mt-2 sm:w-80 bg-white rounded-2xl border border-[#EAE4DF] shadow-studio z-50 overflow-hidden">
                <div class="px-4 py-3 border-b border-[#EAE4DF] bg-[#FFF9F5] flex items-center justify-between">
                  <span class="font-heading font-extrabold text-xs">${t.notif.title} (${user.roleLabel})</span>
                  <button onclick="window.appActions.markAllRead()" class="text-[11px] font-bold text-[#F26A38] hover:underline">${t.notif.markAll}</button>
                </div>
                <div class="max-h-72 overflow-y-auto divide-y divide-[#EAE4DF]">
                  ${roleNotifs.length === 0
                    ? `<div class="p-4 text-center text-xs text-[#6B6B6B]">${t.notif.empty}</div>`
                    : roleNotifs.map(n => `
                      <button onclick="window.appActions.openProject('${n.projectId}', 'review')" class="w-full text-left px-4 py-3 hover:bg-[#FFF9F5] ${n.unread ? 'bg-[#FFF0E8]/40' : ''}">
                        <p class="text-xs font-bold">${n.title}</p>
                        <p class="text-[11px] text-[#6B6B6B] mt-0.5">${n.desc}</p>
                        <p class="text-[10px] text-[#F26A38] font-semibold mt-1">${n.projectId} • ${n.time}</p>
                      </button>
                    `).join('')}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Profile -->
          <button onclick="window.appActions.openSettings()" class="flex items-center gap-1.5 sm:gap-2 p-1 sm:pl-1.5 sm:pr-3 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] text-xs font-bold" title="${user.name} (${user.roleLabel})">
            <span class="w-6 h-6 rounded-md bg-[#F26A38] text-white flex items-center justify-center text-[10px]">${user.initials}</span>
            <span class="hidden sm:inline">${user.roleLabel}</span>
          </button>

          <!-- Hamburger Menu Button (HP & Tablet) -->
          <button onclick="window.appActions.toggleMobileMenu()" class="lg:hidden p-2 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] text-[#292929] hover:border-[#F26A38]/50 transition-all" aria-label="Toggle Menu">
            ${state.mobileMenuOpen ? `
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            ` : `
              <svg class="w-5 h-5" fill="none" stroke="currentColor" stroke-width="2.2" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" d="M4 6h16M4 12h16M4 18h16"/>
              </svg>
            `}
          </button>
        </div>
      </div>

      <!-- Dropdown Menu Mobile (Muncul hanya saat garis 3 diklik) -->
      ${state.mobileMenuOpen ? `
        <nav class="lg:hidden mt-3 pt-3 border-t border-[#EAE4DF] flex flex-col gap-1 page-animate">
          ${renderMenuButtons(true)}
        </nav>
      ` : ''}
    </div>
  `;
}