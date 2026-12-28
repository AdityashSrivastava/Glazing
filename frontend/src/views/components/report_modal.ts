import { apiFetch, submitTaskReport } from '../../api';
import { supabase } from '../../supabase';
import { escapeHtml } from '../../utils';
import { showNotification } from './navbar';

export interface ReportModalPrefill {
  taskId?: string;
  taskTitle?: string;
  userName?: string;
}

export function renderReportModal(): string {
  return `
    <div id="report-bombastic-modal" role="dialog" aria-modal="true" aria-labelledby="report-modal-title" class="fixed inset-0 z-[90] bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md hidden flex items-center justify-center p-4">
      <div class="w-full max-w-md rounded-[24px] p-5 sm:p-6 space-y-4 text-left relative overflow-hidden bg-white/82 dark:bg-[#17242c]/82 backdrop-blur-2xl border border-white/75 dark:border-[#fbe1b5]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_60px_rgba(24,38,46,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_68px_rgba(4,9,14,0.62)]">

        <div class="flex items-center justify-between">
          <div class="flex items-center gap-3">
            <div class="w-9 h-9 rounded-2xl bg-[#f89254]/18 border border-[#c9672a]/32 dark:border-[#f89254]/38 flex items-center justify-center p-1.5 shrink-0">
              <img src="/bombastic.png" alt="Mr. Bombastic" class="w-full h-full object-contain" />
            </div>
            <div>
              <h2 id="report-modal-title" class="text-base font-bold text-[#121d24] dark:text-[#fbe1b5] tracking-tight">Report to Mr. Bombastic</h2>
              <p class="text-[11px] text-[#4f6470] dark:text-[#9eb3bd]">Flag a completed task that wasn't actually done.</p>
            </div>
          </div>
          <button type="button" id="close-report-modal-btn" aria-label="Close report modal" class="w-8 h-8 rounded-full hover:bg-black/8 dark:hover:bg-white/10 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] flex items-center justify-center transition-colors text-xl leading-none cursor-pointer">&times;</button>
        </div>

        <form id="report-bombastic-form" class="space-y-4">
          <input type="hidden" id="report-task-id-hidden" />

          <!-- Prefilled single-task summary (shown when launched from a task card) -->
          <div id="report-prefill-box" class="hidden p-3 rounded-2xl modal-subglass text-xs space-y-1">
            <div class="flex items-center justify-between gap-2">
              <span class="text-[10px] font-mono uppercase tracking-wider text-[#4f6470] dark:text-[#9eb3bd] font-semibold">Member</span>
              <span id="report-prefill-user" class="font-bold text-[#9c4211] dark:text-[#f89254]"></span>
            </div>
            <div class="flex items-center gap-1.5 truncate">
              <span class="text-[10px] font-mono uppercase tracking-wider text-[#4f6470] dark:text-[#9eb3bd]">Task:</span>
              <span id="report-prefill-task" class="font-semibold text-[#121d24] dark:text-[#fbe1b5] truncate"></span>
            </div>
          </div>

          <!-- Dropdown picker (shown when launched from navbar menu) -->
          <div id="report-select-group">
            <label for="report-task-select" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Completed Task</label>
            <select id="report-task-select" class="w-full h-10 px-3 rounded-xl bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-xs font-medium text-[#121d24] dark:text-[#fbe1b5] outline-none transition-all">
              <option value="">Loading completed tasks...</option>
            </select>
          </div>

          <div>
            <label for="report-reason-input" class="block text-xs font-semibold text-[#35464f] dark:text-[#c5d4da] mb-1.5">Why are you reporting this?</label>
            <textarea
              id="report-reason-input"
              rows="3"
              required
              minlength="3"
              maxlength="600"
              class="w-full rounded-xl bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 focus:border-[#5c8597] text-xs text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#5c707a]/75 dark:placeholder:text-[#9cb0ba]/60 p-3 outline-none transition-all resize-none leading-relaxed"
              placeholder="Explain what wasn't actually completed..."
            ></textarea>
            <div class="flex flex-wrap gap-1.5 pt-2">
              <button type="button" class="report-quick-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Task was marked completed but not actually done">Not actually done</button>
              <button type="button" class="report-quick-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Missing or invalid proof for claimed completion">Invalid proof</button>
              <button type="button" class="report-quick-chip px-2.5 py-1 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#f89254]/20 border border-[#2e434f]/10 dark:border-white/10 text-[10px] font-medium text-[#35464f] dark:text-[#c5d4da] transition-all cursor-pointer" data-reason="Logged hours don't match the work completed">Hours inflated</button>
            </div>
          </div>

          <div class="flex items-center justify-end gap-2.5 pt-3 border-t border-[#2e434f]/10 dark:border-white/10">
            <button type="button" id="cancel-report-modal-btn" class="ios-btn-glass px-4 py-2 text-xs font-medium cursor-pointer">Cancel</button>
            <button type="submit" id="submit-report-btn" class="btn-tactile px-5 py-2 rounded-full text-xs font-semibold bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#f89254] dark:hover:bg-[#f9a26d] text-[#fbe1b5] dark:text-[#101a21] shadow-md cursor-pointer transition-all">
              Submit Report
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export async function openReportModal(prefill?: ReportModalPrefill) {
  const modal = document.getElementById('report-bombastic-modal');
  const prefillBox = document.getElementById('report-prefill-box');
  const prefillUser = document.getElementById('report-prefill-user');
  const prefillTask = document.getElementById('report-prefill-task');
  const selectGroup = document.getElementById('report-select-group');
  const taskSelect = document.getElementById('report-task-select') as HTMLSelectElement | null;
  const hiddenTaskId = document.getElementById('report-task-id-hidden') as HTMLInputElement | null;
  const reasonInput = document.getElementById('report-reason-input') as HTMLTextAreaElement | null;

  if (!modal) return;
  if (reasonInput) reasonInput.value = '';

  if (prefill?.taskId) {
    if (hiddenTaskId) hiddenTaskId.value = prefill.taskId;
    if (prefillUser) prefillUser.textContent = prefill.userName || 'Member';
    if (prefillTask) prefillTask.textContent = prefill.taskTitle || 'Completed task';
    if (prefillBox) prefillBox.classList.remove('hidden');
    if (selectGroup) selectGroup.classList.add('hidden');
  } else {
    if (hiddenTaskId) hiddenTaskId.value = '';
    if (prefillBox) prefillBox.classList.add('hidden');
    if (selectGroup) selectGroup.classList.remove('hidden');

    if (taskSelect) {
      taskSelect.innerHTML = '<option value="">Loading completed tasks...</option>';
      try {
        const [{ data: { session } }, tasks] = await Promise.all([
          supabase.auth.getSession(),
          apiFetch('/tasks/feed')
        ]);
        const myId = session?.user?.id;
        const reportable = (Array.isArray(tasks) ? tasks : []).filter(
          (t: any) => t.status === 'COMPLETED' && t.user_id !== myId && !t.is_private
        );

        if (reportable.length === 0) {
          taskSelect.innerHTML = '<option value="">No completed peer tasks available</option>';
        } else {
          taskSelect.innerHTML =
            '<option value="">Select a completed task...</option>' +
            reportable.map((t: any) => {
              const owner = escapeHtml(t.user_name || 'Member');
              const title = escapeHtml(t.title || 'Task');
              const pts = Number(t.points_earned) || 0;
              return `<option value="${escapeHtml(t.id)}">${owner} — ${title} (+${pts} pts)</option>`;
            }).join('');
        }
      } catch {
        taskSelect.innerHTML = '<option value="">Failed to load tasks</option>';
      }
    }
  }

  modal.classList.remove('hidden');
  setTimeout(() => reasonInput?.focus(), 40);
}

export function setupReportModalLogic() {
  const modal = document.getElementById('report-bombastic-modal');
  const closeBtn = document.getElementById('close-report-modal-btn');
  const cancelBtn = document.getElementById('cancel-report-modal-btn');
  const form = document.getElementById('report-bombastic-form') as HTMLFormElement | null;
  const submitBtn = document.getElementById('submit-report-btn') as HTMLButtonElement | null;
  const hiddenTaskId = document.getElementById('report-task-id-hidden') as HTMLInputElement | null;
  const taskSelect = document.getElementById('report-task-select') as HTMLSelectElement | null;
  const reasonInput = document.getElementById('report-reason-input') as HTMLTextAreaElement | null;

  const closeModal = () => {
    modal?.classList.add('hidden');
  };

  if (closeBtn) closeBtn.onclick = closeModal;
  if (cancelBtn) cancelBtn.onclick = closeModal;
  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }

  document.querySelectorAll('.report-quick-chip').forEach((chip) => {
    chip.addEventListener('click', () => {
      const text = chip.getAttribute('data-reason') || '';
      if (reasonInput) {
        reasonInput.value = text;
        reasonInput.focus();
      }
    });
  });

  if (form) {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const taskId = (hiddenTaskId?.value || taskSelect?.value || '').trim();
      const reason = (reasonInput?.value || '').trim();

      if (!taskId) {
        showNotification('Select a completed task to report.', 'error');
        return;
      }
      if (reason.length < 3) {
        showNotification('Please add a brief reason for the report.', 'error');
        reasonInput?.focus();
        return;
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Submitting...';
      }

      try {
        await submitTaskReport(taskId, reason);
        closeModal();
        showNotification('Report sent to Mr. Bombastic.');
      } catch (err: any) {
        showNotification(err.message || 'Failed to submit report.', 'error');
      } finally {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'Submit Report';
        }
      }
    });
  }
}
