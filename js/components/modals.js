import { getText } from '../config/i18n.js';

export function renderSettingsModal(state) {
  const t = getText(state.lang).profile;
  const user = state.currentUser || state.users[state.role] || state.users.requester;

  return `
    <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4" onclick="if(event.target===this) window.appActions.closeModal()">
      <div class="bg-white rounded-2xl border border-[#EAE4DF] shadow-studio w-full max-w-sm overflow-hidden">
        <div class="px-5 py-4 bg-[#FFF9F5] border-b border-[#EAE4DF] flex items-center justify-between">
          <h3 class="font-heading font-extrabold text-sm text-[#292929]">${t.title}</h3>
          <button onclick="window.appActions.closeModal()" class="text-xl text-[#6B6B6B] hover:text-[#292929] leading-none">&times;</button>
        </div>

        <div class="p-5 space-y-5">
          <div class="flex items-center gap-3.5 p-4 rounded-xl bg-[#FFF9F5] border border-[#EAE4DF]">
            <div class="w-12 h-12 rounded-xl bg-[#F26A38] text-white font-extrabold text-base flex items-center justify-center shrink-0">
              ${user.initials}
            </div>
            <div class="min-w-0 flex-1">
              <p class="font-heading font-extrabold text-sm text-[#292929] truncate">${user.name}</p>
              <p class="text-xs text-[#6B6B6B] truncate">${user.email}</p>
              <span class="inline-block mt-1 px-2 py-0.5 rounded-md bg-[#FFF0E8] text-[#F26A38] text-[10px] font-extrabold uppercase tracking-wide">
                ${user.roleLabel}
              </span>
            </div>
          </div>

          <div class="pt-2 border-t border-[#EAE4DF] flex items-center justify-between gap-2">
            <button onclick="window.appActions.closeModal()" class="px-4 py-2 rounded-xl border border-[#EAE4DF] text-[#292929] text-xs font-bold hover:bg-[#FFF9F5] transition">
              ${t.close}
            </button>
            <button onclick="window.appActions.logout()" class="px-4 py-2 rounded-xl border border-red-200 bg-red-50 hover:bg-red-100 text-red-600 text-xs font-bold transition">
              ${t.logout}
            </button>
          </div>
        </div>
      </div>
    </div>
  `;
}

export function renderApprovalModal(project, lang = 'id') {
  const a = getText(lang).approval;
  return `
    <div class="fixed inset-0 z-50 bg-black/50 backdrop-blur-[2px] flex items-center justify-center p-4" onclick="if(event.target===this) window.appActions.closeModal()">
      <div class="bg-white rounded-2xl border border-[#EAE4DF] max-w-sm w-full p-6 space-y-4 shadow-studio page-animate">
        <h3 class="font-heading text-lg font-extrabold">${a.title}</h3>
        <p class="text-xs text-[#6B6B6B] leading-relaxed">
          ${a.desc.replace('{name}', `<strong>${project.brief.projectName}</strong>`).replace('{id}', project.id)}
        </p>
        <div class="flex gap-2 justify-end">
          <button onclick="window.appActions.closeModal()" class="px-4 py-2 rounded-xl border border-[#EAE4DF] text-xs font-bold">${a.cancel}</button>
          <button onclick="window.appActions.confirmApprove('${project.id}')" class="px-4 py-2 rounded-xl bg-[#299D70] text-white text-xs font-bold">${a.confirm}</button>
        </div>
      </div>
    </div>
  `;
}