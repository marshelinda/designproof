import { getText } from '../config/i18n.js';

export function renderWorkspace(state) {
  const t = getText(state.lang);
  const w = t.workspace;
  const viewMode = state.workspaceView || 'gallery';
  const list = state.projects || [];
  const canManage = state.role === 'requester' || state.role === 'admin';

  return `
    <section class="page-animate space-y-6">
      <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 class="font-heading text-2xl font-extrabold">${w.title}</h1>
          <p class="text-sm text-[#6B6B6B]">${w.subtitle}</p>
        </div>
        <div class="flex items-center gap-2">
          <button onclick="window.appActions.setWorkspaceView('gallery')" class="px-3 py-1.5 rounded-xl border text-xs font-bold ${viewMode === 'gallery' ? 'bg-[#FFF0E8] border-[#F26A38] text-[#F26A38]' : 'border-[#EAE4DF] bg-white'}">${w.gallery}</button>
          <button onclick="window.appActions.setWorkspaceView('table')" class="px-3 py-1.5 rounded-xl border text-xs font-bold ${viewMode === 'table' ? 'bg-[#FFF0E8] border-[#F26A38] text-[#F26A38]' : 'border-[#EAE4DF] bg-white'}">${w.table}</button>
        </div>
      </div>

      ${viewMode === 'gallery' ? `
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          ${list.map(p => {
            const latest = p.versions[p.versions.length - 1];
            return `
              <div class="bg-white rounded-2xl border border-[#EAE4DF] overflow-hidden shadow-warm flex flex-col justify-between">
                <div class="h-28 p-4 bg-gradient-to-br from-[#292929] via-[#8C3719] to-[#F26A38] text-white flex flex-col justify-between">
                  <div class="flex justify-between items-center text-[11px]">
                    <span class="font-mono font-bold bg-black/30 px-2 py-0.5 rounded">${p.id}</span>
                    <span>${latest ? `${latest.version} • ${latest.platform}` : w.noFile}</span>
                  </div>
                  <h3 class="font-heading font-extrabold truncate">${p.brief.projectName}</h3>
                </div>
                <div class="p-4 space-y-3 text-xs">
                  <div class="flex justify-between">
                    <span class="font-bold text-[#F26A38]">AI Brief: ${p.briefScore}/100</span>
                    <span class="text-[#6B6B6B]">${t.status[p.status] || p.status}</span>
                  </div>
                  <div class="flex gap-2">
                    <button onclick="window.appActions.openProject('${p.id}', 'review')" class="flex-1 py-2 rounded-xl bg-[#F26A38] text-white font-bold">${w.btnReview}</button>
                    ${canManage ? `
                      <button onclick="window.appActions.editBrief('${p.id}')" class="px-3 py-2 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] font-bold hover:border-[#F26A38]">${w.btnEdit}</button>
                      <button onclick="window.appActions.deleteProject('${p.id}')" class="px-3 py-2 rounded-xl border border-[#C83E36]/30 bg-[#FCEBE9] text-[#C83E36] font-bold hover:bg-[#C83E36] hover:text-white">${w.btnDelete}</button>
                    ` : ''}
                  </div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      ` : `
        <div class="bg-white rounded-2xl border border-[#EAE4DF] shadow-warm overflow-x-auto">
          <table class="w-full text-left text-xs">
            <thead class="bg-[#FFF9F5] border-b border-[#EAE4DF] text-[#6B6B6B] uppercase">
              <tr>
                <th class="py-3 px-4">${w.colId}</th>
                <th class="py-3 px-4">${w.colProject}</th>
                <th class="py-3 px-4">${w.colVersion}</th>
                <th class="py-3 px-4">${w.colStatus}</th>
                <th class="py-3 px-4 text-right">${w.colAction}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EAE4DF]">
              ${list.map(p => {
                const latest = p.versions[p.versions.length - 1];
                return `
                  <tr>
                    <td class="py-3 px-4 font-mono font-bold">${p.id}</td>
                    <td class="py-3 px-4 font-bold">${p.brief.projectName}</td>
                    <td class="py-3 px-4">${latest ? `${latest.version} (${latest.platform})` : '-'}</td>
                    <td class="py-3 px-4">${t.status[p.status] || p.status}</td>
                    <td class="py-3 px-4 text-right whitespace-nowrap space-x-1">
                      <button onclick="window.appActions.openProject('${p.id}', 'review')" class="px-3 py-1.5 rounded-lg bg-[#F26A38] text-white font-bold">${w.btnReviewShort}</button>
                      ${canManage ? `
                        <button onclick="window.appActions.editBrief('${p.id}')" class="px-2.5 py-1.5 rounded-lg border border-[#EAE4DF] bg-white font-bold">${w.btnEdit}</button>
                        <button onclick="window.appActions.deleteProject('${p.id}')" class="px-2.5 py-1.5 rounded-lg bg-[#FCEBE9] text-[#C83E36] font-bold">${w.btnDelete}</button>
                      ` : ''}
                    </td>
                  </tr>
                `;
              }).join('')}
            </tbody>
          </table>
        </div>
      `}
    </section>
  `;
}