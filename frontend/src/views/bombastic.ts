import { supabase } from '../supabase';
import {
  getSquadPresence,
  getUnmaskedTasks,
  revokeGymVerdict,
  rejectTaskVerdict,
  rewriteTaskVerdict,
  revertPendingVerdict,
  getVerdictsFeed,
  getAdminReports,
  updateReportStatus,
  type OperativePresenceItem,
  type VerdictItem,
  type TaskReportItem,
} from '../api';
import { escapeHtml, safeUrl } from '../utils';
import { showNotification } from './components/navbar';


export function renderBombastic(): string {
  return `
    <div class="ios-canvas min-h-screen text-[#1f2e37] dark:text-[#fbe1b5] font-sans pb-16 page-fade-in">
      
      <!-- Frosted iOS Glass Overseer Bar -->
      <header class="sticky top-0 z-40 w-full h-[64px] bg-white/65 dark:bg-[#121d24]/70 border-b border-[#2e434f]/10 dark:border-[#fbe1b5]/10 backdrop-blur-2xl flex items-center">
        <div class="w-full px-5 sm:px-8 flex items-center justify-between gap-4">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-8 h-8 rounded-xl bg-[#f89254]/15 border border-[#c9672a]/30 dark:border-[#f89254]/35 flex items-center justify-center p-1 shrink-0">
              <img src="/bombastic.png" alt="Mr. Boombastic" class="w-full h-full object-contain" />
            </div>
            <span class="font-bold text-sm tracking-tight text-[#121d24] dark:text-[#fbe1b5] truncate">Misterbombastic</span>
            <span class="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#8da249]/16 border border-[#748838]/30 dark:border-[#8da249]/35 text-[#3e4f1b] dark:text-[#d4e0a8] text-[10px] font-mono font-semibold">
              <span class="w-1.5 h-1.5 rounded-full bg-[#8da249] animate-pulse"></span>
              Live
            </span>
          </div>

          <div class="flex items-center gap-2 shrink-0">
            <button
              id="open-quick-gym-revoke-btn"
              type="button"
              class="ios-btn-glass px-3.5 py-1.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <span>Audit Gym</span>
            </button>
            <button
              id="bombastic-refresh-btn"
              type="button"
              class="ios-btn-glass px-3 py-1.5 text-xs font-medium flex items-center gap-1.5 cursor-pointer"
              title="Refresh"
            >
              <svg id="bombastic-refresh-spinner" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
              <span class="hidden sm:inline">Sync</span>
            </button>
            <a
              href="#/dashboard"
              id="exit-bombastic-btn"
              class="px-3.5 py-1.5 rounded-full bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#6c96a8] dark:hover:bg-[#7da6b8] text-[#fbe1b5] dark:text-[#101a21] text-xs font-semibold transition-all shadow-sm"
            >
              &larr; Dashboard
            </a>
          </div>
        </div>
      </header>

      <!-- Main Cockpit Container -->
      <main class="max-w-[1260px] w-full mx-auto px-4 sm:px-6 pt-5 space-y-6">

        <!-- 1. Squad Status Grid (4×2) -->
        <section class="space-y-3">
          <div class="flex items-center justify-between px-1">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-[#3b4e59] dark:text-[#b6c6cd]">Squad Status</h3>
            <span class="text-[11px] font-mono text-[#4f6470] dark:text-[#9eb3bd]" id="presence-last-updated">Updating...</span>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3" id="presence-grid">
            <div class="ios-glass rounded-2xl p-4 animate-pulse text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">
              Loading status...
            </div>
          </div>
        </section>

        <!-- 1b. Reported Tasks Queue (from Members) -->
        <section class="space-y-3" id="reports-queue-section">
          <div class="flex items-center justify-between px-1">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-[#3b4e59] dark:text-[#b6c6cd] flex items-center gap-2">
              <span>Reports</span>
              <span id="open-reports-count" class="hidden px-2 py-0.5 rounded-full bg-[#f89254]/20 border border-[#c9672a]/35 text-[#8a3a0e] dark:text-[#f89254] text-[10px] font-mono font-bold">0</span>
            </h3>
          </div>
          <div class="ios-glass rounded-[22px] p-4 sm:p-5 divide-y divide-[#2e434f]/10 dark:divide-white/[0.08]" id="reports-queue-list">
            <p class="text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">Loading reports...</p>
          </div>
        </section>

        <!-- 2. Tasks & Proof Verification -->
        <section class="space-y-3">
          <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
            <h3 class="text-xs font-semibold uppercase tracking-wider text-[#3b4e59] dark:text-[#b6c6cd]">Tasks</h3>

            <!-- iOS Segmented Filter Tabs -->
            <div class="ios-segmented inline-flex items-center gap-0.5 text-xs font-medium self-start sm:self-auto">
              <button type="button" data-filter="all" class="task-filter-btn ios-pill-active px-3 py-1 rounded-full font-semibold transition-all cursor-pointer">All</button>
              <button type="button" data-filter="classified" class="task-filter-btn px-3 py-1 rounded-full text-[#475b66] dark:text-[#b6c6cd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-all cursor-pointer">Private</button>
              <button type="button" data-filter="completed" class="task-filter-btn px-3 py-1 rounded-full text-[#475b66] dark:text-[#b6c6cd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-all cursor-pointer">Completed</button>
              <button type="button" data-filter="suspicious" class="task-filter-btn px-3 py-1 rounded-full text-[#475b66] dark:text-[#b6c6cd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-all cursor-pointer">Flagged</button>
            </div>
          </div>

          <!-- Tasks Glass Table -->
          <div class="ios-glass rounded-[22px] overflow-hidden">
            <div class="overflow-x-auto">
              <table class="w-full text-left border-collapse text-xs">
                <thead>
                  <tr class="border-b border-[#2e434f]/10 dark:border-[#fbe1b5]/10 bg-black/[0.03] dark:bg-white/[0.03] text-[10px] font-mono uppercase tracking-wider text-[#475b66] dark:text-[#9eb3bd]">
                    <th class="py-3 px-4 font-semibold">Member</th>
                    <th class="py-3 px-4 font-semibold">Task</th>
                    <th class="py-3 px-4 font-semibold">Domain</th>
                    <th class="py-3 px-4 font-semibold">Time</th>
                    <th class="py-3 px-4 font-semibold">Score</th>
                    <th class="py-3 px-4 font-semibold">Proof</th>
                    <th class="py-3 px-4 font-semibold text-right">Action</th>
                  </tr>
                </thead>
                <tbody id="unmasked-tasks-tbody" class="divide-y divide-[#2e434f]/8 dark:divide-white/[0.06] font-mono">
                  <tr>
                    <td colspan="7" class="py-8 text-center text-[#4f6470] dark:text-[#9eb3bd]">
                      Loading tasks...
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>

        <!-- 3. Recent Verdicts -->
        <section class="space-y-3">
          <h3 class="text-xs font-semibold uppercase tracking-wider text-[#3b4e59] dark:text-[#b6c6cd] px-1">Recent Verdicts</h3>

          <div class="ios-glass rounded-[22px] p-4 sm:p-5 divide-y divide-[#2e434f]/10 dark:divide-white/[0.08]" id="verdicts-history-list">
            <p class="text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">Loading verdicts...</p>
          </div>
        </section>

      </main>

      <!-- Audit Verdict Modal (iOS Frosted Glass) -->
      <div id="audit-action-modal" class="fixed inset-0 z-50 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md hidden flex items-center justify-center p-4">
        <div class="w-full max-w-lg rounded-[24px] p-5 sm:p-6 space-y-4 text-left relative overflow-hidden bg-white/82 dark:bg-[#17242c]/82 backdrop-blur-2xl border border-white/75 dark:border-[#fbe1b5]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_60px_rgba(24,38,46,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_68px_rgba(4,9,14,0.62)]">

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-[#f89254]/15 border border-[#c9672a]/30 dark:border-[#f89254]/35 flex items-center justify-center p-1.5 shrink-0">
                <img src="/bombastic.png" alt="Mr. Boombastic" class="w-full h-full object-contain" />
              </div>
              <h3 class="text-base font-bold text-[#121d24] dark:text-[#fbe1b5] tracking-tight">Issue Verdict</h3>
            </div>
            <button type="button" id="close-audit-modal-btn" aria-label="Close modal" class="w-8 h-8 rounded-full hover:bg-black/8 dark:hover:bg-white/10 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] flex items-center justify-center transition-colors cursor-pointer text-xl leading-none">&times;</button>
          </div>

          <!-- Target Info -->
          <div class="p-3.5 rounded-2xl modal-subglass text-xs font-mono space-y-1.5">
            <div class="flex justify-between items-center gap-2">
              <span class="text-[10px] uppercase tracking-wider text-[#4f6470] dark:text-[#9eb3bd] font-semibold">Member</span>
              <span class="text-[#9c4211] dark:text-[#f89254] font-bold px-2.5 py-0.5 rounded-full bg-[#f89254]/16 border border-[#c9672a]/30" id="audit-target-name">...</span>
            </div>
            <div class="flex items-center gap-1.5 truncate">
              <span class="text-[#4f6470] dark:text-[#9eb3bd] text-[10px] uppercase tracking-wider">Task:</span>
              <span class="truncate font-semibold text-[#121d24] dark:text-[#fbe1b5]" id="audit-target-task">...</span>
            </div>
          </div>

          <form id="audit-verdict-form" novalidate class="space-y-4">
            <input type="hidden" id="audit-task-id" />
            <input type="hidden" id="audit-user-id" />

            <div>
              <label for="audit-action-type" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Action</label>
              <select id="audit-action-type" class="w-full h-10 bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] font-medium text-xs rounded-xl px-3 outline-none transition-all cursor-pointer">
                <option value="REJECT_TASK">Void task &amp; deduct points</option>
                <option value="REWRITE_TASK">Edit title &amp; adjust hours</option>
                <option value="REVERT_PENDING">Revert task to pending</option>
                <option value="REVOKE_GYM">Revoke daily gym (-5 pts)</option>
              </select>
            </div>

            <!-- Rewrite Fields (shown only for REWRITE_TASK) -->
            <div id="rewrite-fields" class="space-y-3 hidden p-3.5 rounded-2xl modal-subglass">
              <div>
                <label for="audit-new-title" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1">New Title</label>
                <input type="text" id="audit-new-title" class="w-full h-9 bg-white/80 dark:bg-black/30 border border-[#2e434f]/15 dark:border-white/12 text-[#121d24] dark:text-[#fbe1b5] text-xs rounded-xl px-3 outline-none" placeholder="Updated title..." />
              </div>
              <div>
                <label for="audit-new-hours" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1">Adjusted Hours</label>
                <input type="number" id="audit-new-hours" class="w-full h-9 bg-white/80 dark:bg-black/30 border border-[#2e434f]/15 dark:border-white/12 text-[#121d24] dark:text-[#fbe1b5] font-mono text-xs rounded-xl px-3 outline-none" placeholder="1.0" />
              </div>
            </div>

            <div>
              <label for="audit-reason" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Reason</label>
              <textarea
                id="audit-reason"
                rows="3"
                class="w-full bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] text-xs rounded-xl p-3 outline-none transition-all placeholder:text-[#5c707a]/75 dark:placeholder:text-[#9cb0ba]/60 leading-relaxed resize-none"
                placeholder="Reason shown to the member..."
              ></textarea>
              <div class="flex flex-wrap gap-1.5 pt-2">
                <button type="button" class="quick-audit-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Fabricated / fraudulent task proof">Fake proof</button>
                <button type="button" class="quick-audit-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Actual hours severely exaggerated beyond scope">Exaggerated hours</button>
                <button type="button" class="quick-audit-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Incomplete deliverable, reverted for genuine redo">Redo required</button>
                <button type="button" class="quick-audit-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Disqualified under squad discipline protocol">Rule breach</button>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-[#2e434f]/10 dark:border-white/10">
              <button
                type="button"
                id="cancel-audit-btn"
                class="ios-btn-glass px-4 py-2 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="submit-verdict-btn"
                class="btn-tactile px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#e05844] to-[#c94132] hover:brightness-110 rounded-full transition-all cursor-pointer shadow-md flex items-center gap-2"
              >
                <span>Issue Verdict</span>
              </button>
            </div>
          </form>

        </div>
      </div>

      <!-- Quick Gym Revoke Modal (iOS Frosted Glass) -->
      <div id="quick-gym-modal" class="fixed inset-0 z-50 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md hidden flex items-center justify-center p-4">
        <div class="w-full max-w-md rounded-[24px] p-5 sm:p-6 space-y-4 text-left relative overflow-hidden bg-white/82 dark:bg-[#17242c]/82 backdrop-blur-2xl border border-white/75 dark:border-[#fbe1b5]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_60px_rgba(24,38,46,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_68px_rgba(4,9,14,0.62)]">

          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div class="w-10 h-10 rounded-2xl bg-[#f89254]/15 border border-[#c9672a]/30 dark:border-[#f89254]/35 flex items-center justify-center p-1.5 shrink-0">
                <img src="/bombastic.png" alt="Mr. Boombastic" class="w-full h-full object-contain" />
              </div>
              <h3 class="text-base font-bold text-[#121d24] dark:text-[#fbe1b5] tracking-tight">Revoke Gym Check-in</h3>
            </div>
            <button type="button" id="close-quick-gym-btn" aria-label="Close modal" class="w-8 h-8 rounded-full hover:bg-black/8 dark:hover:bg-white/10 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] flex items-center justify-center transition-colors cursor-pointer text-xl leading-none">&times;</button>
          </div>

          <form id="quick-gym-form" novalidate class="space-y-4">
            <div>
              <label for="quick-gym-user-select" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Member</label>
              <select id="quick-gym-user-select" class="w-full h-10 bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] font-medium text-xs rounded-xl px-3 outline-none transition-all cursor-pointer">
                <option value="3bc1639a-148d-42c3-9dc2-ba6d84547ba1">Adityash (adityash@glazing.com)</option>
                <option value="cd06e10c-cb1e-4ac4-a8e4-c1dcca5df973">Manas (manas@glazing.com)</option>
                <option value="d97c27ee-0548-4a4f-b485-79f974fb6bd1">Shivansh (shivansh@glazing.com)</option>
                <option value="4b4bb28a-7938-468b-b6dd-e7159c96b515">Praveen (praveen@glazing.com)</option>
                <option value="18baa0cd-2063-4aca-93f8-73cdf97cdd95">Harshit (harshit@glazing.com)</option>
                <option value="a0fdc226-4423-44ec-85f4-bcca163194ca">Harsh (harsh@glazing.com)</option>
                <option value="9941bcfd-cba8-4ad8-9e8d-1d0c69e2d051">Vishal (vishal@glazing.com)</option>
                <option value="e24453fa-88ed-42dc-bd68-8dc1917ea1e1">Aditya (aditya@glazing.com)</option>
              </select>
            </div>

            <div>
              <label for="quick-gym-reason" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Reason</label>
              <textarea id="quick-gym-reason" required rows="2" class="w-full bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] text-xs rounded-xl p-3 outline-none transition-all placeholder:text-[#5c707a]/75 dark:placeholder:text-[#9cb0ba]/60 leading-relaxed resize-none" placeholder="Reason for revoking today's check-in..."></textarea>
              <div class="flex flex-wrap gap-1.5 pt-2">
                <button type="button" class="quick-gym-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Did not attend gym today">Did not attend</button>
                <button type="button" class="quick-gym-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Fake or recycled selfie proof uploaded">Fake proof</button>
                <button type="button" class="quick-gym-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Checked in without genuine workout">No workout</button>
                <button type="button" class="quick-gym-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Retroactive or fraudulent timestamp">Bad timestamp</button>
              </div>
            </div>

            <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-[#2e434f]/10 dark:border-white/10">
              <button type="button" id="cancel-quick-gym-btn" class="ios-btn-glass px-4 py-2 text-xs font-medium cursor-pointer">Cancel</button>
              <button type="button" id="submit-quick-gym-btn" class="btn-tactile px-5 py-2 text-xs font-semibold text-white bg-gradient-to-r from-[#e07b3c] to-[#c94132] hover:brightness-110 rounded-full transition-all cursor-pointer shadow-md flex items-center gap-1.5">
                <span>Revoke (-5 pts)</span>
              </button>
            </div>
          </form>
        </div>
      </div>

    </div>
  `;
}

let allUnmaskedTasks: any[] = [];
let squadOperatives: OperativePresenceItem[] = [];
let activeAuditReportId: string | null = null;
let currentFilter: 'all' | 'classified' | 'completed' | 'suspicious' = 'all';

export function setupBombasticLogic(navigateFn: (route: string) => void) {
  const presenceGrid = document.getElementById('presence-grid');
  const tasksTbody = document.getElementById('unmasked-tasks-tbody');
  const verdictsList = document.getElementById('verdicts-history-list');
  const reportsList = document.getElementById('reports-queue-list');
  const openReportsCountEl = document.getElementById('open-reports-count');
  const refreshBtn = document.getElementById('bombastic-refresh-btn');
  const refreshSpinner = document.getElementById('bombastic-refresh-spinner');
  const lastUpdatedEl = document.getElementById('presence-last-updated');

  const auditModal = document.getElementById('audit-action-modal') as HTMLDivElement;
  const closeAuditBtn = document.getElementById('close-audit-modal-btn');
  const cancelAuditBtn = document.getElementById('cancel-audit-btn');
  const auditForm = document.getElementById('audit-verdict-form') as HTMLFormElement;
  const auditActionSelect = document.getElementById('audit-action-type') as HTMLSelectElement;
  const rewriteFields = document.getElementById('rewrite-fields') as HTMLDivElement;

  const exitBtn = document.getElementById('exit-bombastic-btn');
  if (exitBtn) {
    exitBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigateFn('dashboard');
    });
  }


  const quickGymBtn = document.getElementById('open-quick-gym-revoke-btn');
  const quickGymModal = document.getElementById('quick-gym-modal') as HTMLDivElement;
  const closeQuickGymBtn = document.getElementById('close-quick-gym-btn');
  const cancelQuickGymBtn = document.getElementById('cancel-quick-gym-btn');
  const quickGymForm = document.getElementById('quick-gym-form') as HTMLFormElement;
  const quickGymUserSelect = document.getElementById('quick-gym-user-select') as HTMLSelectElement;

  // Toggle rewrite fields on action change
  if (auditActionSelect && rewriteFields) {
    auditActionSelect.addEventListener('change', () => {
      if (auditActionSelect.value === 'REWRITE_TASK') {
        rewriteFields.classList.remove('hidden');
      } else {
        rewriteFields.classList.add('hidden');
      }
    });
  }

  // Load telemetry
  async function loadAllOverseerTelemetry() {
    try {
      if (refreshSpinner) refreshSpinner.classList.add('animate-spin');

      const [presenceRes, tasksRes, verdictsRes, reportsRes] = await Promise.allSettled([
        getSquadPresence(),
        getUnmaskedTasks(),
        getVerdictsFeed(),
        getAdminReports()
      ]);

      if (presenceRes.status === 'fulfilled') {
        squadOperatives = presenceRes.value || [];
        renderPresenceGrid(squadOperatives);
        if (quickGymUserSelect && squadOperatives.length > 0) {
          quickGymUserSelect.innerHTML = squadOperatives.map(op => `
            <option value="${escapeHtml(op.user_id)}">${escapeHtml(op.display_name)} (${escapeHtml(op.email)})</option>
          `).join('');
        }
      } else {
        console.error("Presence load failed:", presenceRes.reason);
        if (presenceGrid) {
          const is404 = presenceRes.reason?.message?.includes('404') || presenceRes.reason?.message?.includes('Not Found');
          presenceGrid.innerHTML = `
            <div class="col-span-full p-4 rounded-xl bg-rose-950/20 border border-rose-500/30 text-rose-400 text-xs font-mono text-center space-y-1">
              <div>⚠️ Telemetry link disrupted: ${escapeHtml(presenceRes.reason?.message || 'Server error')}</div>
              ${is404 ? '<div class="text-[11px] text-zinc-400">Backend on Render needs redeployment: Go to dashboard.render.com &rarr; Manual Deploy &rarr; Deploy latest commit.</div>' : ''}
            </div>
          `;
        }
      }

      if (tasksRes.status === 'fulfilled') {
        allUnmaskedTasks = tasksRes.value || [];
        renderTasksTable();
      } else {
        console.error("Tasks load failed:", tasksRes.reason);
        if (tasksTbody) {
          const is404 = tasksRes.reason?.message?.includes('404') || tasksRes.reason?.message?.includes('Not Found');
          tasksTbody.innerHTML = `
            <tr>
              <td colspan="7" class="py-8 text-center text-rose-400 font-mono text-xs">
                <div>⚠️ Failed to decrypt task stream: ${escapeHtml(tasksRes.reason?.message || 'Server error')}</div>
                ${is404 ? '<div class="text-[11px] text-zinc-400 mt-1">Backend on Render needs redeployment: Go to dashboard.render.com &rarr; Manual Deploy &rarr; Deploy latest commit.</div>' : ''}
              </td>
            </tr>
          `;
        }
      }

      if (verdictsRes.status === 'fulfilled') {
        renderVerdictsLedger(verdictsRes.value || []);
      } else {
        console.error("Verdicts load failed:", verdictsRes.reason);
        if (verdictsList) {
          verdictsList.innerHTML = `<p class="text-xs text-rose-400 font-mono">⚠️ Failed to load judgments ledger: ${escapeHtml(verdictsRes.reason?.message || 'Server error')}</p>`;
        }
      }

      if (reportsRes.status === 'fulfilled') {
        renderReportsQueue(reportsRes.value || []);
      } else if (reportsList) {
        reportsList.innerHTML = `<p class="text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">Unable to load reports right now.</p>`;
      }

      if (lastUpdatedEl) {
        lastUpdatedEl.textContent = `Updated: ${new Date().toLocaleTimeString('en-IN', { hour12: false })}`;
      }
    } catch (err: any) {
      console.error("Overseer load error:", err);
      showNotification(`Overseer fetch error: ${err.message}`, 'error');
    } finally {
      if (refreshSpinner) refreshSpinner.classList.remove('animate-spin');
      if (refreshBtn) refreshBtn.classList.remove('animate-spin');
    }
  }

  function renderPresenceGrid(operatives: OperativePresenceItem[]) {
    if (!presenceGrid) return;

    if (operatives.length === 0) {
      presenceGrid.innerHTML = `<div class="col-span-full text-center text-xs font-mono text-[#4f6470] dark:text-[#9eb3bd] py-4">No members detected.</div>`;
      return;
    }

    presenceGrid.innerHTML = operatives.map(op => {
      const isOnline = op.is_online;
      let badgeClass = 'bg-black/[0.06] dark:bg-white/[0.08] text-[#475b66] dark:text-[#9eb3bd] border-[#2e434f]/12 dark:border-white/10';
      let dotClass = 'bg-[#6c7f8a]';

      if (op.status_label === 'IN FOCUS') {
        badgeClass = 'bg-[#f89254]/20 text-[#9c4211] dark:text-[#f89254] border-[#c9672a]/35';
        dotClass = 'bg-[#f89254] animate-pulse';
      } else if (isOnline) {
        badgeClass = 'bg-[#8da249]/20 text-[#3e4f1b] dark:text-[#d4e0a8] border-[#748838]/35';
        dotClass = 'bg-[#8da249] animate-ping';
      }

      return `
        <div class="ios-glass ios-glass-hover rounded-2xl p-3.5 space-y-2.5 ${isOnline ? '!border-[#8da249]/40' : ''}">
          <div class="flex items-center justify-between gap-2">
            <div class="flex items-center gap-2.5 min-w-0">
              <div class="w-8 h-8 rounded-full bg-[#6c96a8]/20 border border-[#6c96a8]/35 text-[#1f2e37] dark:text-[#fbe1b5] font-mono font-bold text-xs flex items-center justify-center shrink-0">
                ${escapeHtml(op.display_name.charAt(0).toUpperCase())}
              </div>
              <div class="min-w-0">
                <span class="text-xs font-bold text-[#121d24] dark:text-[#fbe1b5] block leading-tight truncate">${escapeHtml(op.display_name)}</span>
                <span class="text-[10px] font-mono text-[#4f6470] dark:text-[#9eb3bd] truncate block">${escapeHtml(op.current_route || 'idle')}</span>
              </div>
            </div>
            <div class="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full border text-[10px] font-mono font-bold shrink-0 ${badgeClass}">
              <span class="w-1.5 h-1.5 rounded-full ${dotClass}"></span>
              <span>${escapeHtml(op.status_label)}</span>
            </div>
          </div>

          <div class="text-[11px] font-mono space-y-1 pt-2 border-t border-[#2e434f]/10 dark:border-white/[0.08]">
            <div class="flex justify-between text-[#4f6470] dark:text-[#9eb3bd]">
              <span>Last seen</span>
              <span class="text-[#1f2e37] dark:text-[#dce5ea] font-medium">${escapeHtml(op.last_seen_relative)}</span>
            </div>
            ${op.active_task_title ? `
              <div class="text-[#9c4211] dark:text-[#f89254] text-[10px] font-semibold truncate" title="${escapeHtml(op.active_task_title)}">
                ${escapeHtml(op.active_task_title)}
              </div>
            ` : `
              <div class="text-[#62757f] dark:text-[#7f949f] text-[10px]">Idle</div>
            `}
          </div>
        </div>
      `;
    }).join('');
  }

  function renderTasksTable() {
    if (!tasksTbody) return;

    let filtered = [...allUnmaskedTasks];
    if (currentFilter === 'classified') {
      filtered = filtered.filter(t => t.is_private);
    } else if (currentFilter === 'completed') {
      filtered = filtered.filter(t => t.status === 'COMPLETED');
    } else if (currentFilter === 'suspicious') {
      filtered = filtered.filter(t => t.status === 'COMPLETED' && t.proof_url && !t.is_proof_verified);
    }

    if (filtered.length === 0) {
      tasksTbody.innerHTML = `
        <tr>
          <td colspan="7" class="py-8 text-center text-[#4f6470] dark:text-[#9eb3bd] font-mono text-xs">
            No tasks match this filter.
          </td>
        </tr>
      `;
      return;
    }

    tasksTbody.innerHTML = filtered.map(t => {
      const isClassified = t.is_private;
      const isCompleted = t.status === 'COMPLETED';
      const isRejected = t.status === 'ABANDONED' || t.status === 'REJECTED_BY_OVERSEER' || (typeof t.title === 'string' && (t.title.startsWith('❌ REVOKED') || t.title.startsWith('❌ VOIDED')));

      let statusBadge = `<span class="text-[#4f6470] dark:text-[#9eb3bd]">${escapeHtml(t.status)}</span>`;
      if (isCompleted) {
        statusBadge = `<span class="text-[#3e5418] dark:text-[#c5da7a] font-bold">+${t.points_earned} pts</span>`;
      } else if (isRejected) {
        statusBadge = `<span class="text-rose-700 dark:text-rose-400 font-bold">Voided</span>`;
      } else if (t.status === 'IN_PROGRESS') {
        statusBadge = `<span class="text-[#9c4211] dark:text-[#f89254] font-bold animate-pulse">Active</span>`;
      }

      // Proof cell rendering
      let proofHtml = `<span class="text-[#6c7f8a]">—</span>`;
      if (t.proof_url) {
        const isImage = /\.(png|jpg|jpeg|webp|gif)/i.test(t.proof_url) || t.proof_url.includes('proof_uploads');
        const verifBadge = t.is_proof_verified
          ? `<span class="text-[10px] text-[#3e5418] dark:text-[#c5da7a] font-bold" title="${escapeHtml(t.proof_feedback || 'Verified')}">Verified</span>`
          : `<span class="text-[10px] text-rose-700 dark:text-rose-400 font-bold animate-pulse" title="${escapeHtml(t.proof_feedback || 'Flagged proof link')}">Flagged</span>`;

        if (isImage) {
          proofHtml = `
            <div class="flex items-center gap-1.5">
              <a href="${escapeHtml(safeUrl(t.proof_url))}" target="_blank" rel="noopener noreferrer" class="group relative block w-7 h-7 rounded-lg border border-[#2e434f]/15 dark:border-white/15 overflow-hidden hover:scale-110 transition-transform">
                <img src="${escapeHtml(safeUrl(t.proof_url))}" class="w-full h-full object-cover" alt="Proof" />
              </a>
              ${verifBadge}
            </div>
          `;
        } else {
          proofHtml = `
            <div class="flex items-center gap-1.5 max-w-[160px] truncate">
              <a href="${escapeHtml(safeUrl(t.proof_url))}" target="_blank" rel="noopener noreferrer" class="text-[#2e5a6e] dark:text-[#89b5c7] hover:underline truncate font-medium" title="${escapeHtml(t.proof_url)}">
                Link
              </a>
              ${verifBadge}
            </div>
          `;
        }
      }

      return `
        <tr class="hover:bg-black/[0.03] dark:hover:bg-white/[0.03] transition-colors ${isRejected ? 'opacity-50 line-through' : ''}">
          <td class="py-3 px-4 font-semibold text-[#1f2e37] dark:text-[#dce5ea]">
            ${escapeHtml(t.user_name || 'Operative')}
          </td>
          <td class="py-3 px-4">
            <div class="flex items-center gap-1.5 max-w-[320px]">
              ${isClassified ? `
                <span class="px-1.5 py-0.5 rounded-full bg-[#f89254]/18 border border-[#c9672a]/32 text-[#8a3a0e] dark:text-[#f89254] text-[9px] font-bold uppercase tracking-wider shrink-0" title="Private task">
                  Private
                </span>
              ` : ''}
              <span class="text-[#121d24] dark:text-[#fbe1b5] truncate font-medium" title="${escapeHtml(t.title)}">${escapeHtml(t.title)}</span>
            </div>
          </td>
          <td class="py-3 px-4 text-[#475b66] dark:text-[#b6c6cd]">
            ${escapeHtml(t.category || 'General')}
          </td>
          <td class="py-3 px-4 text-[#1f2e37] dark:text-[#dce5ea] tabular-nums">
            ${t.actual_hours !== null && t.actual_hours !== undefined ? `${t.actual_hours}h` : '—'} / ${t.estimated_hours}h
          </td>
          <td class="py-3 px-4 tabular-nums">
            ${statusBadge}
          </td>
          <td class="py-3 px-4">
            ${proofHtml}
          </td>
          <td class="py-3 px-4 text-right">
            ${!isRejected ? `
              <button
                type="button"
                data-task-id="${escapeHtml(t.id)}"
                data-user-id="${escapeHtml(t.user_id)}"
                data-user-name="${escapeHtml(t.user_name || 'Operative')}"
                data-task-title="${escapeHtml(t.title)}"
                data-actual-hours="${t.actual_hours || t.estimated_hours || 1}"
                class="audit-trigger-btn px-3 py-1 rounded-full bg-[#f89254]/15 hover:bg-[#f89254]/28 border border-[#c9672a]/35 text-[#8a3a0e] dark:text-[#f89254] text-[11px] font-semibold transition-all cursor-pointer"
              >
                Audit
              </button>
            ` : `
              <span class="text-[#62757f] text-[10px]">Voided</span>
            `}
          </td>
        </tr>
      `;
    }).join('');

    // Attach audit trigger listeners
    document.querySelectorAll('.audit-trigger-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const tid = btn.getAttribute('data-task-id') || '';
        const uid = btn.getAttribute('data-user-id') || '';
        const uname = btn.getAttribute('data-user-name') || '';
        const title = btn.getAttribute('data-task-title') || '';
        const hours = btn.getAttribute('data-actual-hours') || '1';

        openAuditModal(tid, uid, uname, title, hours);
      });
    });
  }

  function renderReportsQueue(reports: TaskReportItem[]) {
    if (!reportsList) return;
    const openCount = reports.filter(r => r.status === 'OPEN').length;
    if (openReportsCountEl) {
      if (openCount > 0) {
        openReportsCountEl.textContent = `${openCount} open`;
        openReportsCountEl.classList.remove('hidden');
      } else {
        openReportsCountEl.classList.add('hidden');
      }
    }

    if (reports.length === 0) {
      reportsList.innerHTML = `<p class="text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">No member reports yet.</p>`;
      return;
    }

    reportsList.innerHTML = reports.map(r => {
      const isOpen = r.status === 'OPEN';
      const statusBadge = isOpen
        ? `<span class="px-2 py-0.5 rounded-full bg-[#f89254]/18 border border-[#c9672a]/32 text-[#8a3a0e] dark:text-[#f89254] text-[10px] font-bold">Open</span>`
        : r.status === 'RESOLVED'
          ? `<span class="px-2 py-0.5 rounded-full bg-[#8da249]/18 border border-[#748838]/32 text-[#3e4f1b] dark:text-[#d4e0a8] text-[10px] font-bold">Resolved</span>`
          : `<span class="px-2 py-0.5 rounded-full bg-black/[0.06] dark:bg-white/[0.08] border border-[#2e434f]/15 dark:border-white/12 text-[#475b66] dark:text-[#9eb3bd] text-[10px] font-medium">Dismissed</span>`;

      return `
        <div class="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
          <div class="space-y-1 min-w-0">
            <div class="flex items-center flex-wrap gap-2">
              <span class="font-bold text-[#121d24] dark:text-[#fbe1b5]">${escapeHtml(r.target_user_name)}</span>
              <span class="text-[#4f6470] dark:text-[#9eb3bd]">reported by</span>
              <span class="font-semibold text-[#2e434f] dark:text-[#cde0e8]">${escapeHtml(r.reporter_name)}</span>
              ${statusBadge}
            </div>
            <div class="font-mono text-[11px] text-[#1f2e37] dark:text-[#dce5ea] truncate">
              ${escapeHtml(r.task_title)} <span class="text-[#4f6470] dark:text-[#9eb3bd]">(+${r.task_points} pts)</span>
            </div>
            <div class="text-[11px] italic text-[#475b66] dark:text-[#b6c6cd]">"${escapeHtml(r.reason)}"</div>
          </div>
          ${isOpen ? `
            <div class="flex items-center gap-2 shrink-0">
              <button
                type="button"
                data-report-id="${escapeHtml(r.id)}"
                data-task-id="${escapeHtml(r.task_id)}"
                data-user-id="${escapeHtml(r.target_user_id)}"
                data-user-name="${escapeHtml(r.target_user_name)}"
                data-task-title="${escapeHtml(r.task_title)}"
                data-actual-hours="${r.task_actual_hours || r.task_estimated_hours || 1}"
                class="report-audit-btn px-3 py-1.5 rounded-full bg-[#f89254]/18 hover:bg-[#f89254]/30 border border-[#c9672a]/35 text-[#8a3a0e] dark:text-[#f89254] text-[11px] font-semibold transition-all cursor-pointer"
              >
                Audit
              </button>
              <button
                type="button"
                data-report-id="${escapeHtml(r.id)}"
                class="report-dismiss-btn ios-btn-glass px-3 py-1.5 text-[11px] font-medium cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          ` : `
            <div class="text-[10px] font-mono text-[#4f6470] dark:text-[#9eb3bd] shrink-0">
              ${new Date(r.created_at).toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })}
            </div>
          `}
        </div>
      `;
    }).join('');

    reportsList.querySelectorAll('.report-audit-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        activeAuditReportId = btn.getAttribute('data-report-id');
        openAuditModal(
          btn.getAttribute('data-task-id') || '',
          btn.getAttribute('data-user-id') || '',
          btn.getAttribute('data-user-name') || 'Member',
          btn.getAttribute('data-task-title') || 'Task',
          btn.getAttribute('data-actual-hours') || '1'
        );
      });
    });

    reportsList.querySelectorAll('.report-dismiss-btn').forEach(btn => {
      btn.addEventListener('click', async () => {
        const rid = btn.getAttribute('data-report-id');
        if (!rid) return;
        try {
          await updateReportStatus(rid, 'DISMISSED');
          showNotification('Report dismissed.');
          await loadAllOverseerTelemetry();
        } catch (err: any) {
          showNotification(err.message || 'Failed to dismiss report', 'error');
        }
      });
    });
  }

  function renderVerdictsLedger(verdicts: VerdictItem[]) {
    if (!verdictsList) return;

    if (verdicts.length === 0) {
      verdictsList.innerHTML = `<p class="text-xs text-[#4f6470] dark:text-[#9eb3bd] font-mono">No verdicts yet.</p>`;
      return;
    }

    verdictsList.innerHTML = verdicts.map(v => {
      const actionLabels: Record<string, string> = {
        'REVOKE_GYM': 'Revoked gym check-in',
        'REJECT_TASK': 'Voided task',
        'REWRITE_TASK': 'Adjusted task hours',
        'REVERT_PENDING': 'Reverted to pending'
      };

      return `
        <div class="py-3 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs font-mono">
          <div class="space-y-0.5 min-w-0">
            <div class="flex items-center flex-wrap gap-2">
              <span class="font-bold text-[#121d24] dark:text-[#fbe1b5]">${escapeHtml(v.target_user_name || 'Operative')}</span>
              <span class="text-[#62757f]">·</span>
              <span class="text-[#35464f] dark:text-[#c5d4da] font-medium">${actionLabels[v.action_type] || escapeHtml(v.action_type)}</span>
              <span class="px-2 py-0.5 rounded-full bg-rose-500/15 border border-rose-600/30 text-rose-700 dark:text-rose-300 text-[10px] font-bold">
                -${v.points_deducted} pts
              </span>
            </div>
            <div class="text-[#475b66] dark:text-[#b6c6cd] italic text-[11px]">
              "${escapeHtml(v.reason)}"
            </div>
          </div>
          <div class="text-[10px] text-[#4f6470] dark:text-[#9eb3bd] shrink-0 tabular-nums">
            ${new Date(v.created_at).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>
      `;
    }).join('');
  }

  // Open audit modal
  function openAuditModal(taskId: string, userId: string, userName: string, taskTitle: string, actualHours: string) {
    if (!auditModal) return;
    (document.getElementById('audit-task-id') as HTMLInputElement).value = taskId;
    (document.getElementById('audit-user-id') as HTMLInputElement).value = userId;
    (document.getElementById('audit-target-name') as HTMLElement).textContent = userName;
    (document.getElementById('audit-target-task') as HTMLElement).textContent = taskTitle;
    (document.getElementById('audit-new-title') as HTMLInputElement).value = taskTitle;
    (document.getElementById('audit-new-hours') as HTMLInputElement).value = actualHours;
    (document.getElementById('audit-reason') as HTMLTextAreaElement).value = '';

    auditModal.classList.remove('hidden');
  }

  // Modal event bindings
  if (closeAuditBtn) closeAuditBtn.addEventListener('click', () => auditModal.classList.add('hidden'));
  if (cancelAuditBtn) cancelAuditBtn.addEventListener('click', () => auditModal.classList.add('hidden'));

  const executeVerdictHandler = async () => {
    const submitBtn = document.getElementById('submit-verdict-btn') as HTMLButtonElement;
    const reasonInput = document.getElementById('audit-reason') as HTMLTextAreaElement;
    const reason = reasonInput ? reasonInput.value.trim() : '';

    if (!reason) {
      showNotification('Verdict Reason Required: Please specify the reason for this sanction.', 'error');
      if (reasonInput) {
        reasonInput.focus();
        reasonInput.classList.add('border-rose-500', 'ring-1', 'ring-rose-500');
        setTimeout(() => reasonInput.classList.remove('border-rose-500', 'ring-1', 'ring-rose-500'), 2500);
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin mr-1"></span><span>Enforcing...</span>`;
    }

    const taskId = (document.getElementById('audit-task-id') as HTMLInputElement).value;
    const userId = (document.getElementById('audit-user-id') as HTMLInputElement).value;
    const actionType = auditActionSelect.value;

    try {
      let verdict: VerdictItem;
      if (actionType === 'REVOKE_GYM') {
        verdict = await revokeGymVerdict(userId, reason);
      } else if (actionType === 'REJECT_TASK') {
        verdict = await rejectTaskVerdict(taskId, reason);
      } else if (actionType === 'REWRITE_TASK') {
        const newTitle = (document.getElementById('audit-new-title') as HTMLInputElement).value || 'Audited Task';
        const newHours = parseFloat((document.getElementById('audit-new-hours') as HTMLInputElement).value) || 1.0;
        verdict = await rewriteTaskVerdict(taskId, newTitle, newHours, reason);
      } else {
        verdict = await revertPendingVerdict(taskId, reason);
      }

      auditModal.classList.add('hidden');
      if (activeAuditReportId) {
        try {
          await updateReportStatus(activeAuditReportId, 'RESOLVED');
        } catch {}
        activeAuditReportId = null;
      }
      showNotification(`⚖️ Verdict executed: -${verdict.points_deducted} pts docked from ${verdict.target_user_name || 'Operative'}!`);

      // Broadcast verdict to all connected operatives via Supabase Realtime
      try {
        supabase.channel('squad-verdicts').send({
          type: 'broadcast',
          event: 'verdict-issued',
          payload: verdict
        });
      } catch {}

      await loadAllOverseerTelemetry();
    } catch (err: any) {
      console.error("Verdict execution error:", err);
      showNotification(`Verdict execution failed: ${err.message}`, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Execute Verdict</span>`;
      }
    }
  };

  const submitVerdictBtn = document.getElementById('submit-verdict-btn');
  if (submitVerdictBtn) {
    submitVerdictBtn.addEventListener('click', (e) => {
      e.preventDefault();
      executeVerdictHandler();
    });
  }

  if (auditForm) {
    auditForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeVerdictHandler();
    });
  }

  // Quick Gym Modal Bindings
  if (quickGymBtn && quickGymModal) {
    quickGymBtn.addEventListener('click', () => {
      if (squadOperatives && squadOperatives.length > 0 && quickGymUserSelect) {
        quickGymUserSelect.innerHTML = squadOperatives.map(op => `
          <option value="${escapeHtml(op.user_id)}">${escapeHtml(op.display_name)} (${escapeHtml(op.email)})</option>
        `).join('');
      }
      quickGymModal.classList.remove('hidden');
    });
  }
  if (closeQuickGymBtn) closeQuickGymBtn.addEventListener('click', () => quickGymModal.classList.add('hidden'));
  if (cancelQuickGymBtn) cancelQuickGymBtn.addEventListener('click', () => quickGymModal.classList.add('hidden'));

  const executeQuickGymHandler = async () => {
    const submitBtn = document.getElementById('submit-quick-gym-btn') as HTMLButtonElement;
    const reasonInput = document.getElementById('quick-gym-reason') as HTMLTextAreaElement;
    const reason = reasonInput ? reasonInput.value.trim() : '';

    if (!reason) {
      showNotification('Revocation Reason Required: Please specify why gym check-in is invalid.', 'error');
      if (reasonInput) {
        reasonInput.focus();
        reasonInput.classList.add('border-amber-500', 'ring-1', 'ring-amber-500');
        setTimeout(() => reasonInput.classList.remove('border-amber-500', 'ring-1', 'ring-amber-500'), 2500);
      }
      return;
    }

    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.innerHTML = `<span class="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin mr-1"></span><span>Revoking...</span>`;
    }

    const targetUid = quickGymUserSelect.value;

    try {
      const v = await revokeGymVerdict(targetUid, reason);
      quickGymModal.classList.add('hidden');
      if (quickGymForm) (quickGymForm as HTMLFormElement).reset();
      showNotification(`🏋️ Gym Check-in Revoked: -${v.points_deducted} pts docked!`);

      try {
        supabase.channel('squad-verdicts').send({
          type: 'broadcast',
          event: 'verdict-issued',
          payload: v
        });
      } catch {}

      await loadAllOverseerTelemetry();

    } catch (err: any) {
      console.error("Gym revoke error:", err);
      showNotification(`Gym revocation failed: ${err.message}`, 'error');
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = `<span>Revoke (-5 pts)</span>`;
      }
    }
  };

  const submitQuickGymBtn = document.getElementById('submit-quick-gym-btn');
  if (submitQuickGymBtn) {
    submitQuickGymBtn.addEventListener('click', (e) => {
      e.preventDefault();
      executeQuickGymHandler();
    });
  }

  if (quickGymForm) {
    quickGymForm.addEventListener('submit', (e) => {
      e.preventDefault();
      executeQuickGymHandler();
    });
  }

  // Filter buttons logic
  document.querySelectorAll('.task-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.task-filter-btn').forEach(b => {
        b.className = 'task-filter-btn px-3 py-1 rounded-full text-[#475b66] dark:text-[#b6c6cd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-all cursor-pointer';
      });
      btn.className = 'task-filter-btn ios-pill-active px-3 py-1 rounded-full font-semibold transition-all cursor-pointer';
      currentFilter = (btn.getAttribute('data-filter') as any) || 'all';
      renderTasksTable();
    });
  });

  if (refreshBtn) refreshBtn.addEventListener('click', loadAllOverseerTelemetry);

  // Live Presence Sync Listener (Supabase Realtime)
  const handlePresenceSync = (e: any) => {
    const state = e.detail || {};
    const onlineUserIds = new Set(Object.keys(state));
    if (squadOperatives && squadOperatives.length > 0) {
      let changed = false;
      squadOperatives.forEach(op => {
        if (onlineUserIds.has(op.user_id) && !op.is_online) {
          op.is_online = true;
          op.status_label = 'ACTIVE';
          op.last_seen_relative = 'Online now';
          changed = true;
        }
      });
      if (changed) renderPresenceGrid(squadOperatives);
    }
  };
  // Quick reason chips click logic
  document.querySelectorAll('.quick-audit-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const reasonText = chip.getAttribute('data-reason') || '';
      const reasonInput = document.getElementById('audit-reason') as HTMLTextAreaElement;
      if (reasonInput) {
        reasonInput.value = reasonText;
        reasonInput.focus();
      }
    });
  });

  document.querySelectorAll('.quick-gym-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const reasonText = chip.getAttribute('data-reason') || '';
      const reasonInput = document.getElementById('quick-gym-reason') as HTMLTextAreaElement;
      if (reasonInput) {
        reasonInput.value = reasonText;
        reasonInput.focus();
      }
    });
  });

  // Trigger initial telemetry sync immediately on cockpit mount
  loadAllOverseerTelemetry();

  // Polling every 20s while cockpit is open
  const interval = setInterval(loadAllOverseerTelemetry, 20000);
  window.addEventListener('hashchange', () => {
    clearInterval(interval);
    window.removeEventListener('presence-sync', handlePresenceSync);
  }, { once: true });
}

