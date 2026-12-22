import { getText } from '../config/i18n.js';

function getDaysLeft(isoDate) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const due = new Date(isoDate + 'T00:00:00');
  return Math.round((due - today) / (1000 * 60 * 60 * 24));
}

function getDeadlineBadge(isoDate, status, t) {
  if (status === 'Approved') {
    return { cls: 'bg-[#E8F6EF] text-[#299D70]', text: t.deadline.completed };
  }
  const days = getDaysLeft(isoDate);
  if (days < 0) return { cls: 'bg-[#FCEBE9] text-[#C83E36]', text: `${t.deadline.overdue} ${Math.abs(days)}d` };
  if (days === 0) return { cls: 'bg-[#FFF0E8] text-[#F26A38]', text: t.deadline.dueToday };
  if (days === 1) return { cls: 'bg-[#FFF7DF] text-[#B45309]', text: t.deadline.dueTomorrow };
  return { cls: 'bg-[#FFF9F5] text-[#6B6B6B] border border-[#EAE4DF]', text: `${days} ${t.deadline.daysLeft}` };
}

export function renderDashboard(state) {
  const t = getText(state.lang);
  const isReq = state.role === 'requester' || state.role === 'admin';
  const list = state.projects || [];
  const recentActivities = (state.notifications || []).filter(
    n => !n.targetRole || n.targetRole === state.role || state.role === 'admin'
  );

  return isReq
    ? renderRequesterDashboard(state, t, list, recentActivities)
    : renderDesignerDashboard(state, t, list, recentActivities);
}

function renderRequesterDashboard(state, t, list, recentActivities) {
  const displayName = state.currentUser?.name || state.users?.requester?.name || 'User';
  const total = list.length;
  const needApproval = list.filter(p => p.status === 'Pending Approval');
  const approved = list.filter(p => p.status === 'Approved').length;
  const avgBrief = total > 0
    ? Math.round(list.reduce((sum, p) => sum + (p.briefScore || 0), 0) / total)
    : 0;

  return `
    <section class="page-animate space-y-6">
      <div class="rounded-2xl bg-gradient-to-r from-[#231C18] to-[#8C3719] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-studio">
        <div class="space-y-1 max-w-2xl">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">${state.role === 'admin' ? t.dash.adminBadge : t.dash.reqBadge}</span>
          <h1 class="font-heading text-2xl font-extrabold">${t.dash.greetReq} ${displayName}!</h1>
          <p class="text-sm text-white/80">
            ${needApproval.length > 0
              ? t.dash.reqSubPending.replace('{n}', needApproval.length)
              : t.dash.reqSubClean}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button onclick="window.appActions.navigate('brief')" class="px-4 py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-xs font-bold">+ ${t.dash.btnSubmitBrief}</button>
          <button onclick="window.appActions.navigate('workspace')" class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold">${t.dash.btnWorkspace} →</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiTotalReq}</p>
          <p class="font-heading text-3xl font-extrabold mt-1">${total}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiTotalReqSub}</p>
        </div>
        <div class="bg-white rounded-2xl border ${needApproval.length > 0 ? 'border-[#F26A38]/60 bg-[#FFF0E8]/30' : 'border-[#EAE4DF]'} p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#F26A38]">${t.dash.kpiNeedApproval}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#F26A38]">${needApproval.length}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiNeedApprovalSub}</p>
        </div>
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiAvgBrief}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#292929]">${avgBrief}<span class="text-base text-[#6B6B6B]">/100</span></p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiAvgBriefSub}</p>
        </div>
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiApproved}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#299D70]">${approved}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiApprovedSub}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 space-y-5">
          <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3">
            <div class="flex items-center justify-between border-b border-[#EAE4DF] pb-3">
              <h2 class="font-heading font-extrabold text-base">${t.dash.waitingTitle}</h2>
              <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF0E8] text-[#F26A38]">${needApproval.length} ${t.dash.readyBadge}</span>
            </div>
            ${needApproval.length === 0
              ? `<p class="text-xs text-[#6B6B6B] bg-[#FFF9F5] p-4 rounded-xl border border-[#EAE4DF]">${t.dash.waitingEmpty}</p>`
              : needApproval.map(p => {
                  const latest = p.versions[p.versions.length - 1];
                  return `
                    <div class="p-4 rounded-xl border border-[#F26A38]/40 bg-[#FFF9F5] flex flex-wrap items-center justify-between gap-3">
                      <div class="space-y-1">
                        <div class="flex items-center gap-2 text-[11px]">
                          <span class="font-mono font-bold text-[#6B6B6B]">${p.id}</span>
                          ${latest ? `<span class="px-2 py-0.5 rounded bg-[#292929] text-white font-mono font-bold">${latest.version} • ${latest.platform}</span>` : ''}
                        </div>
                        <h3 class="font-heading font-extrabold text-sm">${p.brief.projectName}</h3>
                        <p class="text-[11px] text-[#6B6B6B]">${t.dash.deadlineLabel}: ${p.deadlineDate} • ${t.dash.quotaLeft}: Minor ${(p.revisionQuota?.minorMax ?? 3) - (p.revisionQuota?.minorUsed ?? 0)}x, Major ${(p.revisionQuota?.majorMax ?? 1) - (p.revisionQuota?.majorUsed ?? 0)}x</p>
                      </div>
                      <button onclick="window.appActions.openProject('${p.id}', 'review')" class="px-4 py-2 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-xs font-bold shrink-0">
                        ${t.dash.btnReviewApprove} →
                      </button>
                    </div>
                  `;
                }).join('')}
          </div>

          <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3">
            <div class="flex items-center justify-between border-b border-[#EAE4DF] pb-3">
              <h2 class="font-heading font-extrabold text-base">${t.dash.trackerTitle}</h2>
              <button onclick="window.appActions.navigate('workspace')" class="text-xs font-bold text-[#F26A38] hover:underline">${t.dash.viewAll} →</button>
            </div>
            <div class="space-y-2.5">
              ${list.map(p => {
                const dl = getDeadlineBadge(p.deadlineDate, p.status, t);
                return `
                  <div class="p-3.5 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] flex flex-wrap items-center justify-between gap-3 text-xs">
                    <div>
                      <div class="flex items-center gap-2">
                        <span class="font-mono font-bold text-[#6B6B6B]">${p.id}</span>
                        <span class="px-2 py-0.5 rounded-full font-bold ${dl.cls}">${dl.text}</span>
                      </div>
                      <p class="font-heading font-bold text-sm mt-0.5">${p.brief.projectName}</p>
                    </div>
                    <div class="flex items-center gap-2">
                      <span class="px-2.5 py-1 rounded-lg bg-white border border-[#EAE4DF] font-semibold">${t.status[p.status] || p.status}</span>
                      <button onclick="window.appActions.openProject('${p.id}', 'review')" class="px-3 py-1.5 rounded-lg bg-[#292929] text-white font-bold">${t.dash.openBtn}</button>
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div class="lg:col-span-4 bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3 h-fit">
          <div class="flex items-center justify-between border-b border-[#EAE4DF] pb-3">
            <h2 class="font-heading font-extrabold text-base">${t.dash.recentUpdates}</h2>
            <span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#FFF0E8] text-[#F26A38]">${state.role === 'admin' ? 'Admin' : 'Requester'}</span>
          </div>
          <div class="space-y-3">
            ${recentActivities.length === 0
              ? `<p class="text-xs text-[#6B6B6B]">${t.notif.empty}</p>`
              : recentActivities.map(n => `
                <div class="text-xs pb-2.5 border-b border-[#EAE4DF] last:border-none">
                  <p class="font-bold">${n.title}</p>
                  <p class="text-[#6B6B6B] mt-0.5">${n.desc}</p>
                  <div class="flex justify-between items-center mt-1 text-[11px] text-[#6B6B6B]">
                    <span>${n.time}</span>
                    <button onclick="window.appActions.openProject('${n.projectId}', 'review')" class="font-bold text-[#F26A38]">${n.projectId} →</button>
                  </div>
                </div>
              `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}

function renderDesignerDashboard(state, t, list, recentActivities) {
  const displayName = state.currentUser?.name || state.users?.designer?.name || 'Designer';
  const incomingBriefs = list.filter(p => p.status === 'Under Review' || p.status === 'Needs Brief Completion').length;
  const activeWorkload = list.filter(p => p.status === 'In Progress' || p.status === 'In Revision').length;
  const urgentTasks = list.filter(p => p.status !== 'Approved' && getDaysLeft(p.deadlineDate) <= 1);
  const completed = list.filter(p => p.status === 'Approved').length;

  const queue = [...list]
    .filter(p => p.status !== 'Approved')
    .sort((a, b) => new Date(a.deadlineDate) - new Date(b.deadlineDate));

  return `
    <section class="page-animate space-y-6">
      <div class="rounded-2xl bg-gradient-to-r from-[#1E1B18] to-[#5B2A18] text-white p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 shadow-studio">
        <div class="space-y-1 max-w-2xl">
          <span class="text-[11px] font-bold uppercase tracking-wider text-[#F5C451]">${t.dash.desBadge}</span>
          <h1 class="font-heading text-2xl font-extrabold">${t.dash.greetDes} ${displayName}!</h1>
          <p class="text-sm text-white/80">
            ${urgentTasks.length > 0
              ? t.dash.desSubUrgent.replace('{n}', urgentTasks.length)
              : t.dash.desSubClean}
          </p>
        </div>
        <div class="flex flex-wrap items-center gap-2.5 shrink-0">
          <button onclick="window.appActions.navigate('review')" class="px-4 py-2.5 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-xs font-bold">${t.dash.btnReview}</button>
          <button onclick="window.appActions.navigate('workspace')" class="px-4 py-2.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 text-white text-xs font-bold">${t.dash.btnWorkspace} →</button>
        </div>
      </div>

      <div class="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiIncoming}</p>
          <p class="font-heading text-3xl font-extrabold mt-1">${incomingBriefs}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiIncomingSub}</p>
        </div>
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiWorkload}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#D97706]">${activeWorkload}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiWorkloadSub}</p>
        </div>
        <div class="bg-white rounded-2xl border ${urgentTasks.length > 0 ? 'border-[#C83E36]/60 bg-[#FCEBE9]/30' : 'border-[#EAE4DF]'} p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#C83E36]">${t.dash.kpiUrgent}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#C83E36]">${urgentTasks.length}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiUrgentSub}</p>
        </div>
        <div class="bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm">
          <p class="text-xs font-semibold text-[#6B6B6B]">${t.dash.kpiCompleted}</p>
          <p class="font-heading text-3xl font-extrabold mt-1 text-[#299D70]">${completed}</p>
          <p class="text-[11px] text-[#6B6B6B] mt-1">${t.dash.kpiCompletedSub}</p>
        </div>
      </div>

      <div class="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div class="lg:col-span-8 bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3">
          <div class="flex items-center justify-between border-b border-[#EAE4DF] pb-3">
            <div>
              <h2 class="font-heading font-extrabold text-base">${t.dash.queueTitle}</h2>
              <p class="text-xs text-[#6B6B6B]">${t.dash.queueSub}</p>
            </div>
            <span class="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#FFF0E8] text-[#F26A38]">${queue.length} ${t.dash.tasksBadge}</span>
          </div>

          <div class="space-y-3">
            ${queue.length === 0
              ? `<p class="text-xs font-semibold text-[#299D70] bg-[#E8F6EF]/50 p-4 rounded-xl">${t.dash.queueEmpty}</p>`
              : queue.map(p => {
                  const dl = getDeadlineBadge(p.deadlineDate, p.status, t);
                  const openRevs = (p.revisions || []).filter(r => r.status === 'Open').length;
                  return `
                    <div class="p-4 rounded-xl border border-[#EAE4DF] bg-[#FFF9F5] flex flex-wrap items-center justify-between gap-3">
                      <div class="space-y-1">
                        <div class="flex flex-wrap items-center gap-2 text-[11px]">
                          <span class="font-mono font-bold text-[#6B6B6B]">${p.id}</span>
                          <span class="px-2 py-0.5 rounded-full font-bold ${dl.cls}">${dl.text}</span>
                          ${openRevs > 0 ? `<span class="px-2 py-0.5 rounded-full bg-[#FCEBE9] text-[#C83E36] font-bold">${openRevs} ${t.dash.openRevBadge}</span>` : ''}
                        </div>
                        <h3 class="font-heading font-extrabold text-sm">${p.brief.projectName}</h3>
                        <p class="text-[11px] text-[#6B6B6B]">${p.brief.designType} • ${t.dash.statusLabel}: <strong>${t.status[p.status] || p.status}</strong></p>
                      </div>
                      <button onclick="window.appActions.openProject('${p.id}', 'review')" class="px-4 py-2 rounded-xl bg-[#F26A38] hover:bg-[#E85D2A] text-white text-xs font-bold shrink-0">
                        ${t.dash.btnOpenUpload} →
                      </button>
                    </div>
                  `;
                }).join('')}
          </div>
        </div>

        <div class="lg:col-span-4 bg-white rounded-2xl border border-[#EAE4DF] p-5 shadow-warm space-y-3 h-fit">
          <div class="flex items-center justify-between border-b border-[#EAE4DF] pb-3">
            <h2 class="font-heading font-extrabold text-base">${t.dash.actionAlerts}</h2>
            <span class="text-[10.5px] font-bold px-2 py-0.5 rounded-full bg-[#292929] text-white">Designer</span>
          </div>
          <div class="space-y-3">
            ${recentActivities.length === 0
              ? `<p class="text-xs text-[#6B6B6B]">${t.notif.empty}</p>`
              : recentActivities.map(n => `
                <div class="text-xs pb-2.5 border-b border-[#EAE4DF] last:border-none">
                  <p class="font-bold">${n.title}</p>
                  <p class="text-[#6B6B6B] mt-0.5">${n.desc}</p>
                  <div class="flex justify-between items-center mt-1 text-[11px] text-[#6B6B6B]">
                    <span>${n.time}</span>
                    <button onclick="window.appActions.openProject('${n.projectId}', 'review')" class="font-bold text-[#F26A38]">${n.projectId} →</button>
                  </div>
                </div>
              `).join('')}
          </div>
        </div>
      </div>
    </section>
  `;
}