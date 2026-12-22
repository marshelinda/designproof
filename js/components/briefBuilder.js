import { getText } from '../config/i18n.js';
import { auditBriefScore } from '../services/aiBriefService.js';

export function renderBriefBuilder(state, draft, aiStatus = '') {
  const t = getText(state.lang).brief;
  const audit = auditBriefScore(draft);
  return `
    <section class="page-animate space-y-6">
      <div>
        <h1 class="font-heading text-2xl font-extrabold">${t.title}</h1>
        <p class="text-sm text-[#6B6B6B]">${t.subtitle}</p>
      </div>

      <div class="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        <form onsubmit="window.appActions.submitBrief(event)" class="xl:col-span-7 bg-white rounded-2xl border border-[#EAE4DF] p-6 shadow-warm space-y-4">
          <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div class="md:col-span-2">
              <label class="block text-xs font-bold mb-1">${t.projectNameLabel}</label>
              <div class="flex gap-2">
                <input id="f-name" type="text" value="${draft.projectName || ''}" placeholder="${t.projectNamePh}" class="flex-1 px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" required />
                <button type="button" onclick="window.appActions.generateBrief()" class="px-4 py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-xs font-bold shrink-0">
                  ${t.btnAi}
                </button>
              </div>
              ${aiStatus ? `<p class="text-[11px] font-semibold text-[#F26A38] mt-1">${aiStatus}</p>` : ''}
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">${t.typeLabel}</label>
              <select id="f-type" class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm">
                ${['Social Media Campaign', 'Poster & Print Flyer', 'Web & Digital Banner', 'Presentation & Pitch Deck', 'Brand Identity & Logo']
                  .map(item => `<option value="${item}" ${draft.designType === item ? 'selected' : ''}>${item}</option>`).join('')}
              </select>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">${t.dimsLabel}</label>
              <input id="f-dims" type="text" value="${draft.dimensions || ''}" class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" />
            </div>

            <div class="md:col-span-2">
              <label class="block text-xs font-bold mb-1">${t.objLabel}</label>
              <textarea id="f-obj" rows="2" class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" required>${draft.objectiveAndAudience || ''}</textarea>
            </div>

            <div class="md:col-span-2">
              <label class="block text-xs font-bold mb-1">${t.descLabel}</label>
              <textarea id="f-desc" rows="3" class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" required>${draft.descriptionAndContent || ''}</textarea>
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">${t.refLabel}</label>
              <input id="f-ref" type="url" value="${draft.references || ''}" placeholder="https://www.figma.com/file/..." class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" />
            </div>

            <div>
              <label class="block text-xs font-bold mb-1">${t.deadlineLabel}</label>
              <input id="f-deadline" type="date" value="${draft.deadlineDate || ''}" class="w-full px-3.5 py-2.5 border border-[#EAE4DF] rounded-xl text-sm" required />
            </div>
          </div>

          <div class="pt-3 border-t border-[#EAE4DF] flex justify-end">
            <button type="submit" class="px-5 py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-sm font-bold">
              ${t.btnSubmit}
            </button>
          </div>
        </form>

        <aside class="xl:col-span-5 bg-white rounded-2xl border border-[#EAE4DF] p-6 shadow-warm space-y-4">
          <div class="flex items-center justify-between">
            <h3 class="font-heading font-extrabold">${t.scoreTitle}</h3>
            <span class="px-3 py-1 rounded-full text-xs font-bold text-white" style="background:${audit.color}">${audit.score}/100 • ${audit.label}</span>
          </div>
          <p class="text-xs text-[#6B6B6B] leading-relaxed">${t.scoreDesc}</p>
          <div class="p-4 rounded-xl bg-[#FFF9F5] border border-[#EAE4DF] text-xs space-y-1.5">
            <p class="font-bold">${t.statusTitle}</p>
            <p class="text-[#299D70]">• ${t.aiStatus}</p>
            <p class="text-[#299D70]">• ${t.dbStatus}</p>
          </div>
        </aside>
      </div>
    </section>
  `;
}