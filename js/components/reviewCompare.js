import { getText } from '../config/i18n.js';
import { DESIGN_PLATFORMS, getPlatformMeta } from '../config/platforms.js';

function renderPins(pins = []) {
  return pins.map(pin => `
    <button type="button" onclick="window.appActions.showPinNote('${pin.note.replace(/'/g, "\\'")}')"
      style="left:${pin.x}%; top:${pin.y}%;"
      class="absolute -translate-x-1/2 -translate-y-1/2 z-20 w-6 h-6 rounded-full bg-[#F26A38] text-white text-[11px] font-extrabold border-2 border-white shadow-md hover:scale-110 transition-transform">
      ${pin.label}
    </button>
  `).join('');
}

function renderVersionCard(ver, project, labelBadge, showGrid, showPins, r) {
  const plat = getPlatformMeta(ver.platform);
  const bg = ver.gradient || 'linear-gradient(135deg, #292929 0%, #9C3819 48%, #F26A38 100%)';

  return `
    <div class="rounded-xl border border-[#EAE4DF] overflow-hidden bg-white flex flex-col shadow-warm">
      <div class="px-3.5 py-2.5 bg-[#FFF9F5] border-b border-[#EAE4DF] flex items-center justify-between gap-2 text-xs">
        <div class="flex items-center gap-2 min-w-0">
          <span class="font-bold text-[#6B6B6B]">${labelBadge}:</span>
          <span class="px-2 py-0.5 rounded bg-[#292929] text-white font-mono text-[10.5px] font-bold">${ver.version}</span>
          <span class="px-2 py-0.5 rounded font-bold text-[10.5px] ${plat.badgeBg}">${ver.platform}</span>
        </div>
        <span class="text-[11px] text-[#6B6B6B] shrink-0">${ver.uploadedAt}</span>
      </div>

      <div class="p-6 flex items-center justify-center relative min-h-[225px]" style="background:${bg};">
        ${showGrid ? `<div class="absolute inset-0 pointer-events-none" style="background-size:24px 24px; background-image:linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px);"></div>` : ''}
        ${showPins ? renderPins(project.canvasPins || [{ x: 32, y: 46, label: '1', note: 'Main headline typography enlarged +18%' }, { x: 68, y: 74, label: '2', note: 'CTA button contrast strengthened' }]) : ''}

        <div class="max-w-sm w-full bg-white/15 backdrop-blur-md border border-white/25 rounded-2xl p-5 text-white space-y-2.5 shadow-lg relative z-10">
          <div class="flex items-center justify-between text-[10px]">
            <span class="px-2.5 py-0.5 rounded-full bg-[#F5C451] text-[#292929] font-extrabold uppercase">${project.brief.designType}</span>
            <span class="font-mono bg-black/35 px-2 py-0.5 rounded">${ver.version}</span>
          </div>
          <h4 class="font-heading text-lg font-extrabold leading-tight">${ver.headline || project.brief.projectName.toUpperCase()}</h4>
          <p class="text-xs text-white/90">${ver.subheadline || project.brief.descriptionAndContent.slice(0, 60)}</p>
          <div class="pt-2 border-t border-white/20 flex items-center justify-between text-[10.5px]">
            <span>${project.brief.dimensions.split('(')[0].trim()}</span>
            <button type="button" onclick="window.appActions.expandPreview('${project.id}', '${ver.version}')" class="px-2.5 py-1 rounded-lg bg-[#F26A38] hover:bg-[#E85D2A] text-white font-bold">
              ${r.expandPreview}
            </button>
          </div>
        </div>
      </div>

      <div class="px-3.5 py-2.5 bg-white border-t border-[#EAE4DF] flex items-center justify-between gap-2 text-xs">
        <div class="min-w-0">
          <p class="font-bold truncate">${ver.fileName}</p>
          <p class="text-[10.5px] text-[#6B6B6B]">${r.by} ${ver.uploadedBy || 'Designer'}</p>
        </div>
        <a href="${ver.fileUrl}" target="_blank" rel="noopener noreferrer" class="px-2.5 py-1.5 rounded-lg bg-[#FFF0E8] hover:bg-[#F26A38] text-[#F26A38] hover:text-white font-bold text-[11px] shrink-0 transition-all">
          ${r.openIn} ${ver.platform} ↗
        </a>
      </div>
    </div>
  `;
}

export function renderReviewCompare(state) {
  const t = getText(state.lang);
  const r = t.review;
  const p = state.projects.find(x => x.id === state.activeProjectId) || state.projects[0];
  if (!p) return `<p class="text-sm text-[#6B6B6B]">${r.emptyProject}</p>`;

  const mode = state.compareMode || 'side-by-side';
  const showGrid = Boolean(state.showGrid);
  const showPins = state.showPins !== false;
  const vers = p.versions || [];

  const leftVer = vers.find(v => v.version === state.cmpLeft) || (vers.length >= 2 ? vers[vers.length - 2] : vers[0]);
  const rightVer = vers.find(v => v.version === state.cmpRight) || vers[vers.length - 1];
  const isDes = state.role === 'designer';

  const q = p.revisionQuota || { majorMax: 1, majorUsed: 0, minorMax: 3, minorUsed: 0 };
  const minorLeft = Math.max(0, q.minorMax - q.minorUsed);
  const majorLeft = Math.max(0, q.majorMax - q.majorUsed);
  const isMinorDisabled = minorLeft <= 0;
  const isMajorDisabled = majorLeft <= 0;

  return `
    <section class="page-animate space-y-6">
      <div class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="flex items-center gap-2 text-xs">
            <span class="font-mono font-bold text-[#6B6B6B]">${p.id}</span>
            <span class="px-2.5 py-0.5 rounded-full bg-[#FFF7DF] text-[#B45309] font-bold">${t.status[p.status] || p.status}</span>
          </div>
          <h1 class="font-heading text-2xl font-extrabold mt-0.5">${p.brief.projectName}</h1>
        </div>
        <select onchange="window.appActions.openProject(this.value, 'review')" class="px-3 py-2 rounded-xl border border-[#EAE4DF] bg-white text-xs font-bold">
          ${state.projects.map(item => `<option value="${item.id}" ${item.id === p.id ? 'selected' : ''}>${item.id} — ${item.brief.projectName}</option>`).join('')}
        </select>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <!-- Left: Version Comparison & Change Summary -->
        <div class="lg:col-span-8 space-y-5">
          <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-4">
            <!-- Toolbar -->
            <div class="flex flex-wrap items-center justify-between gap-2 bg-[#FFF9F5] p-3 rounded-xl border border-[#EAE4DF]">
              <div class="flex flex-wrap items-center gap-1.5">
                <button onclick="window.appActions.setCompareMode('side-by-side')" class="px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold ${mode === 'side-by-side' ? 'bg-[#F26A38] text-white' : 'bg-white border border-[#EAE4DF]'}">${r.sideBySide}</button>
                ${vers.length >= 2 ? `<button onclick="window.appActions.setCompareMode('curtain')" class="px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold ${mode === 'curtain' ? 'bg-[#F26A38] text-white' : 'bg-white border border-[#EAE4DF]'}">${r.curtain}</button>` : ''}
                <button onclick="window.appActions.toggleGrid()" class="px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold ${showGrid ? 'bg-[#292929] text-white' : 'bg-white border border-[#EAE4DF]'}">${r.snapGrid}</button>
                <button onclick="window.appActions.togglePins()" class="px-2.5 py-1.5 rounded-lg text-[11.5px] font-bold ${showPins ? 'bg-[#292929] text-white' : 'bg-white border border-[#EAE4DF]'}">${r.feedbackPins}</button>
              </div>
              ${vers.length >= 2 ? `
                <div class="flex items-center gap-1.5 text-xs font-mono font-bold">
                  <select onchange="window.appActions.setCompareVersions(this.value, '${rightVer.version}')" class="px-2 py-1 rounded-lg border border-[#EAE4DF] bg-white">
                    ${vers.map(v => `<option value="${v.version}" ${v.version === leftVer.version ? 'selected' : ''}>${v.version}</option>`).join('')}
                  </select>
                  <span class="text-[#6B6B6B]">vs</span>
                  <select onchange="window.appActions.setCompareVersions('${leftVer.version}', this.value)" class="px-2 py-1 rounded-lg border border-[#EAE4DF] bg-white">
                    ${vers.map(v => `<option value="${v.version}" ${v.version === rightVer.version ? 'selected' : ''}>${v.version}</option>`).join('')}
                  </select>
                </div>
              ` : ''}
            </div>

            ${vers.length === 0 ? `
              <div class="p-10 text-center text-xs text-[#6B6B6B] border border-dashed border-[#EAE4DF] rounded-xl">
                ${r.noFile}
              </div>
            ` : mode === 'curtain' && vers.length >= 2 ? `
              <div class="rounded-xl border border-[#EAE4DF] overflow-hidden">
                <div class="relative min-h-[260px] select-none overflow-hidden">
                  <div class="p-8 flex items-center justify-center min-h-[260px]" style="background:${rightVer.gradient || 'linear-gradient(135deg, #292929, #F26A38)'};">
                    <div class="bg-white/15 backdrop-blur-md border border-white/25 rounded-xl p-5 text-white max-w-sm w-full">
                      <span class="px-2 py-0.5 rounded bg-[#299D70] text-[10px] font-bold">${rightVer.version} (${r.latestVer})</span>
                      <h4 class="font-heading text-xl font-extrabold mt-2">${rightVer.headline || p.brief.projectName.toUpperCase()}</h4>
                      <p class="text-xs mt-1">${rightVer.subheadline || ''}</p>
                    </div>
                  </div>
                  <div id="curtain-left" class="absolute inset-0 p-8 flex items-center justify-center" style="background:${leftVer.gradient || 'linear-gradient(135deg, #3A2E2B, #D97A54)'}; clip-path:inset(0 50% 0 0);">
                    <div class="bg-white/15 backdrop-blur-md border border-white/25 rounded-xl p-5 text-white max-w-sm w-full">
                      <span class="px-2 py-0.5 rounded bg-[#292929] text-[10px] font-bold">${leftVer.version} (${r.prevVer})</span>
                      <h4 class="font-heading text-xl font-extrabold mt-2">${leftVer.headline || p.brief.projectName.toUpperCase()}</h4>
                      <p class="text-xs mt-1">${leftVer.subheadline || ''}</p>
                    </div>
                  </div>
                </div>
                <div class="px-4 py-2.5 bg-[#FFF9F5] border-t border-[#EAE4DF] flex items-center gap-3 text-xs font-mono font-bold">
                  <span>${leftVer.version}</span>
                  <input type="range" min="5" max="95" value="50" oninput="document.getElementById('curtain-left').style.clipPath = 'inset(0 ' + (100 - this.value) + '% 0 0)'" class="flex-1 accent-[#F26A38]" />
                  <span>${rightVer.version}</span>
                </div>
              </div>
            ` : `
              <div class="grid grid-cols-1 ${vers.length >= 2 ? 'md:grid-cols-2' : ''} gap-4">
                ${vers.length >= 2 ? renderVersionCard(leftVer, p, r.prevVer, showGrid, showPins, r) : ''}
                ${renderVersionCard(rightVer, p, vers.length >= 2 ? r.latestVer : r.currentVer, showGrid, showPins, r)}
              </div>
            `}

            ${rightVer ? `
              <div class="p-4 rounded-xl bg-[#FFF9F5] border border-[#EAE4DF] space-y-2 text-xs">
                <div class="flex justify-between items-center">
                  <h3 class="font-heading font-extrabold">${r.changeSummary} (${rightVer.version})</h3>
                  <span class="text-[#6B6B6B]">${r.loggedBy} ${rightVer.uploadedBy || 'Designer'}</span>
                </div>
                <ul class="space-y-1">
                  ${(rightVer.changeSummary || []).map(item => `<li class="flex gap-2"><span class="text-[#F26A38] font-bold">•</span><span>${item}</span></li>`).join('')}
                </ul>
              </div>
            ` : ''}
          </div>

          <!-- Revision Tracking & Resolution -->
          <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3">
            <h3 class="font-heading font-extrabold text-sm border-b border-[#EAE4DF] pb-2.5">${r.revTracking}</h3>
            ${(p.revisions || []).length === 0 ? `<p class="text-xs text-[#6B6B6B]">${r.noRevs}</p>` : `
              <div class="space-y-2.5">
                ${p.revisions.map(rev => `
                  <div class="p-3.5 rounded-xl bg-[#FFF9F5] border border-[#EAE4DF] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="px-2 py-0.5 rounded font-bold ${rev.category === 'Major' ? 'bg-[#FCEBE9] text-[#C83E36]' : 'bg-[#FFF7DF] text-[#D97706]'}">${rev.category}</span>
                        <span class="font-mono font-bold">${rev.linkedVersion || 'V1 → V2'}</span>
                        <span class="text-[#6B6B6B]">${rev.date}</span>
                      </div>
                      <p class="mt-1">${rev.feedback}</p>
                    </div>
                    <span class="px-2.5 py-1 rounded-full bg-white border border-[#EAE4DF] font-bold shrink-0">${rev.status}</span>
                  </div>
                `).join('')}
              </div>
            `}
          </div>
        </div>

        <!-- Right Panel: Designer Upload Form OR Requester Approval -->
        <div class="lg:col-span-4 space-y-4">
          ${isDes ? `
            <form onsubmit="window.appActions.uploadVersion(event)" class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3 text-xs">
              <div class="flex justify-between items-center border-b border-[#EAE4DF] pb-2.5">
                <h3 class="font-heading font-extrabold text-sm">${r.attachTitle}</h3>
                <span class="px-2 py-0.5 rounded bg-[#E8F6EF] text-[#299D70] font-bold text-[10px]">${r.linkBased}</span>
              </div>

              <div>
                <label class="block font-bold mb-1">${r.platformLabel}</label>
                <select id="up-platform" class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg bg-white">
                  ${DESIGN_PLATFORMS.map(pl => `<option value="${pl.id}">${pl.name}</option>`).join('')}
                </select>
              </div>

              <div>
                <label class="block font-bold mb-1">${r.fileNameLabel}</label>
                <input id="up-name" type="text" placeholder="e.g., Design_Project_V${vers.length + 1}.fig" class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg" required />
              </div>

              <div>
                <label class="block font-bold mb-1">${r.fileUrlLabel}</label>
                <input id="up-url" type="url" placeholder="https://www.figma.com/file/..." class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg" required />
              </div>

              <label class="flex items-center gap-2 p-2.5 rounded-lg bg-[#FFF9F5] border border-[#EAE4DF] cursor-pointer">
                <input id="up-motion" type="checkbox" class="accent-[#F26A38]" />
                <span>${r.motionLabel}</span>
              </label>

              <div>
                <label class="block font-bold mb-1">${r.followUpLabel}</label>
                <select id="up-rev-status" class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg bg-white">
                  <option value="Addressed">${r.addressed}</option>
                  <option value="Partially Addressed">${r.partiallyAddressed}</option>
                </select>
              </div>

              <div>
                <label class="block font-bold mb-1">${r.changeSummaryLabel}</label>
                <textarea id="up-changes" rows="3" placeholder="Enlarged main headline (+18%)&#10;Improved CTA contrast" class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg" required></textarea>
              </div>

              <button type="submit" class="w-full py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white font-bold">
                ${r.btnSendVersion.replace('{v}', `V${vers.length + 1}`)}
              </button>
            </form>
          ` : `
            <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3 text-xs">
              <h3 class="font-heading font-extrabold text-sm border-b border-[#EAE4DF] pb-2.5">${r.decisionTitle}</h3>

              <div class="grid grid-cols-2 gap-2">
                <div class="p-2.5 rounded-xl border ${isMinorDisabled ? 'bg-[#FCEBE9] border-[#C83E36]/30 text-[#C83E36]' : 'bg-[#FFF9F5] border-[#EAE4DF]'}">
                  <p class="text-[10px] font-semibold uppercase text-[#6B6B6B]">${r.minorQuota}</p>
                  <p class="font-heading font-extrabold text-sm">${q.minorUsed} / ${q.minorMax} ${r.used}</p>
                  <p class="text-[10px] font-bold">${isMinorDisabled ? r.quotaEmpty : r.quotaLeft.replace('{n}', minorLeft)}</p>
                </div>
                <div class="p-2.5 rounded-xl border ${isMajorDisabled ? 'bg-[#FCEBE9] border-[#C83E36]/30 text-[#C83E36]' : 'bg-[#FFF9F5] border-[#EAE4DF]'}">
                  <p class="text-[10px] font-semibold uppercase text-[#6B6B6B]">${r.majorQuota}</p>
                  <p class="font-heading font-extrabold text-sm">${q.majorUsed} / ${q.majorMax} ${r.used}</p>
                  <p class="text-[10px] font-bold">${isMajorDisabled ? r.quotaEmpty : r.quotaLeft.replace('{n}', majorLeft)}</p>
                </div>
              </div>

              <textarea id="rev-note" rows="3" placeholder="${r.revNotePh}" class="w-full px-3 py-2 border border-[#EAE4DF] rounded-lg"></textarea>

              <div class="flex gap-2">
                <button type="button"
                  onclick="window.appActions.requestRevision('${p.id}', 'Minor')"
                  ${isMinorDisabled ? 'disabled' : ''}
                  class="flex-1 py-2 rounded-xl border font-bold transition-all ${
                    isMinorDisabled
                      ? 'border-[#EAE4DF] bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'border-[#F26A38] text-[#F26A38] hover:bg-[#FFF0E8]'
                  }">
                  ${r.btnMinor}
                </button>

                <button type="button"
                  onclick="window.appActions.requestRevision('${p.id}', 'Major')"
                  ${isMajorDisabled ? 'disabled' : ''}
                  class="flex-1 py-2 rounded-xl border font-bold transition-all ${
                    isMajorDisabled
                      ? 'border-[#EAE4DF] bg-gray-100 text-gray-400 cursor-not-allowed'
                      : 'border-[#C83E36] text-[#C83E36] hover:bg-[#FCEBE9]'
                  }">
                  ${r.btnMajor}
                </button>
              </div>

              <button type="button" onclick="window.appActions.openApprovalModal('${p.id}')" class="w-full py-2.5 rounded-xl bg-[#299D70] hover:bg-[#22855E] text-white font-bold">
                ${r.btnApprove}
              </button>
            </div>
          `}
        </div>
      </div>
    </section>
  `;
}