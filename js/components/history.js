import { getText } from '../config/i18n.js';

export function renderHistory(state) {
  const h = getText(state.lang).history;
  const rows = [];
  (state.projects || []).forEach(p => {
    (p.revisions || []).forEach(r => {
      rows.push({
        projectId: p.id,
        projectName: p.brief.projectName,
        ...r
      });
    });
  });

  return `
    <section class="page-animate space-y-6">
      <div>
        <h1 class="font-heading text-2xl font-extrabold">${h.title}</h1>
        <p class="text-sm text-[#6B6B6B]">${h.subtitle}</p>
      </div>

      <div class="bg-white rounded-2xl border border-[#EAE4DF] shadow-warm overflow-x-auto">
        ${rows.length === 0 ? `
          <div class="p-8 text-center text-xs text-[#6B6B6B]">${h.empty}</div>
        ` : `
          <table class="w-full text-left text-xs">
            <thead class="bg-[#FFF9F5] border-b border-[#EAE4DF] text-[#6B6B6B] uppercase">
              <tr>
                <th class="py-3 px-4">${h.colId}</th>
                <th class="py-3 px-4">${h.colProject}</th>
                <th class="py-3 px-4">${h.colCategory}</th>
                <th class="py-3 px-4">${h.colFeedback}</th>
                <th class="py-3 px-4">${h.colDate}</th>
                <th class="py-3 px-4">${h.colStatus}</th>
              </tr>
            </thead>
            <tbody class="divide-y divide-[#EAE4DF]">
              ${rows.map(r => `
                <tr>
                  <td class="py-3 px-4 font-mono font-bold">${r.id}</td>
                  <td class="py-3 px-4"><strong>${r.projectName}</strong><br/><span class="text-[#6B6B6B]">${r.projectId}</span></td>
                  <td class="py-3 px-4"><span class="px-2 py-0.5 rounded font-bold ${r.category === 'Major' ? 'bg-[#FCEBE9] text-[#C83E36]' : 'bg-[#FFF7DF] text-[#D97706]'}">${r.category}</span></td>
                  <td class="py-3 px-4 max-w-xs">${r.feedback}</td>
                  <td class="py-3 px-4">${r.date || '-'}</td>
                  <td class="py-3 px-4"><span class="px-2 py-0.5 rounded-full bg-[#E8F6EF] text-[#299D70] font-bold">${r.status || 'Open'}</span></td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        `}
      </div>
    </section>
  `;
}