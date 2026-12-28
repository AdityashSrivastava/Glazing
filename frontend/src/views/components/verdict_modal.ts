import { getPendingVerdicts, acknowledgeVerdict, type VerdictItem } from '../../api';
import { supabase } from '../../supabase';
import { escapeHtml } from '../../utils';

export function renderVerdictModal(): string {
  return `
    <div id="verdict-modal-overlay" role="dialog" aria-modal="true" aria-labelledby="verdict-modal-title" class="winner-modal-backdrop fixed inset-0 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md z-[100] hidden flex items-center justify-center p-4">
      
      <div class="winner-modal-surface modal-glass-verdict w-full max-w-md relative z-10 p-6 md:p-8 rounded-[26px] text-center overflow-hidden">
        
        <!-- 30-Second Countdown Hairline Bar -->
        <div class="absolute top-0 left-0 right-0 h-1 bg-black/60">
          <div id="verdict-modal-timer-bar" class="h-full bg-gradient-to-r from-rose-500 to-amber-500 transition-all duration-1000 ease-linear" style="width: 100%;"></div>
        </div>

        <button id="close-verdict-popup-btn" type="button" aria-label="Close verdict celebration" class="btn-tactile absolute top-4 right-4 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors text-2xl leading-none w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer">&times;</button>

        <!-- Top Celebratory Badge -->
        <div class="text-center mb-3 modal-stagger-1">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-rose-500/18 border border-rose-600/35 dark:border-rose-400/45 text-rose-800 dark:text-rose-200 text-xs font-mono font-bold uppercase tracking-widest shadow-sm">
            <span class="animate-pulse">⚖️</span>
            <span>MISTERBOMBASTIC VERDICT</span>
            <span class="animate-pulse">⚖️</span>
          </div>
        </div>

        <!-- Biggie Cheese / Mr. Boombastic Spotlight with Aura -->
        <div class="text-center relative py-2 modal-stagger-1">
          <!-- Ambient glowing radial rose aura -->
          <div class="verdict-ambient-glow"></div>

          <div class="inline-block relative">
            <div class="w-20 h-20 md:w-24 md:h-24 mx-auto relative verdict-rat-craft">
              <img 
                src="/bombastic.png" 
                alt="Mr. Boombastic" 
                class="w-full h-full object-contain filter drop-shadow-[0_4px_16px_rgba(244,63,94,0.4)]"
              />
            </div>
            <div class="star-sparkle star-1 text-rose-500">⚖️</div>
            <div class="star-sparkle star-2 text-amber-500">⚡</div>
            <div class="star-sparkle star-3 text-rose-400">🔥</div>
          </div>

          <div class="mt-2.5">
            <h3 id="verdict-modal-title" class="text-2xl md:text-3xl font-black text-[#121d24] dark:text-[#fbe1b5] tracking-tight">
              Sanction Enforced!
            </h3>
            <p id="verdict-modal-subtitle" class="text-xs md:text-sm text-[#3b4e59] dark:text-[#c7d5db] mt-1 leading-relaxed">
              The One Above All has reviewed squad telemetry and decreed disciplinary action.
            </p>
          </div>
        </div>

        <!-- Stats & Penalty Callout Grid (Matching Gym Modal 2-column layout) -->
        <div class="my-5 grid grid-cols-2 gap-3 text-left modal-stagger-2">
          <!-- Target Operative -->
          <div class="p-3.5 rounded-2xl modal-subglass flex flex-col justify-between">
            <span class="text-[11px] font-mono text-[#35464f] dark:text-[#c5d4da] font-bold uppercase tracking-wider">Target Operative</span>
            <div class="flex items-baseline gap-1.5 mt-1 truncate">
              <span id="verdict-operative-name" class="text-xl md:text-2xl font-black text-[#121d24] dark:text-[#fbe1b5] font-mono truncate">Adityash</span>
            </div>
            <span class="text-[10px] text-rose-700 dark:text-rose-300 font-mono mt-0.5 font-semibold truncate">Disciplinary Target</span>
          </div>

          <!-- Points Deducted -->
          <div class="p-3.5 rounded-2xl bg-rose-500/15 border border-rose-600/32 dark:border-rose-400/38 flex flex-col justify-between">
            <span class="text-[11px] font-mono text-rose-800 dark:text-rose-200 font-bold uppercase tracking-wider">Vault Deduction</span>
            <div class="flex items-baseline gap-1.5 mt-1">
              <span id="verdict-points-deducted" class="text-2xl font-black text-rose-700 dark:text-rose-300 font-mono">-5</span>
              <span class="text-xs font-mono text-rose-700/85 dark:text-rose-200/85 font-bold">PTS</span>
            </div>
            <span class="text-[10px] text-[#35464f] dark:text-[#c5d4da] font-mono mt-0.5 font-medium">Docked Immediately</span>
          </div>
        </div>

        <!-- Directive & Enforced Sanction Banner -->
        <div class="mb-4 p-3.5 rounded-2xl modal-subglass text-left space-y-1.5 modal-stagger-2">
          <div class="flex items-center justify-between gap-2 flex-wrap">
            <span class="text-[10px] font-mono uppercase tracking-wider text-rose-700 dark:text-rose-300 font-bold flex items-center gap-1.5">
              <span>⚖️</span>
              <span>ENFORCED SANCTION</span>
            </span>
            <span id="verdict-action-badge" class="px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/18 text-rose-800 dark:text-rose-200 border border-rose-600/30 dark:border-rose-400/35">
              Gym Check-in Revoked
            </span>
          </div>
          <div class="text-xs font-semibold text-[#1f2e37] dark:text-[#e6edf0] truncate pt-0.5 flex items-center gap-1.5">
            <span class="text-[#3b4e59] dark:text-[#a8bac2] font-mono text-[10px]">DIRECTIVE:</span>
            <span id="verdict-task-title" class="truncate font-mono">Daily Gym Checkpoint</span>
          </div>
        </div>

        <!-- Overseer Written Reason Callout Box -->
        <div class="mb-5 p-3 rounded-2xl modal-subglass text-xs text-[#1f2e37] dark:text-[#e3ebf0] font-medium flex items-center justify-center gap-2 text-center italic modal-stagger-3">
          <span class="text-base select-none shrink-0">📜</span>
          <span id="verdict-reason-text">"Did not attend gym today, selfie was from yesterday"</span>
        </div>

        <!-- Action Button (Tactile Glazing Button) -->
        <div class="flex flex-col gap-2 modal-stagger-3">
          <button id="verdict-accept-btn" type="button" class="btn-tactile w-full py-3 text-sm font-bold bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_10px_24px_rgba(225,29,72,0.3)] border border-rose-400/60 rounded-full flex items-center justify-center gap-2 cursor-pointer active:scale-98 transition-all">
            <span id="verdict-btn-text">Accept Verdict & Repent</span>
            <span id="verdict-countdown-text" class="px-2 py-0.5 rounded-full bg-black/30 text-[11px] font-mono text-white/95">30s</span>
            <span class="text-xs">⚡</span>
          </button>
        </div>

      </div>
    </div>
  `;
}

let activePendingVerdicts: VerdictItem[] = [];
let currentVerdictIndex = 0;
let verdictCountdownInterval: any = null;

export async function checkAndShowPendingVerdicts() {
  try {
    const verdicts = await getPendingVerdicts();
    if (!verdicts || verdicts.length === 0) return;

    activePendingVerdicts = verdicts;
    currentVerdictIndex = 0;
    displayCurrentVerdict();
  } catch (err) {
    console.error("Failed to check pending verdicts:", err);
  }
}

async function displayCurrentVerdict() {
  if (verdictCountdownInterval) {
    clearInterval(verdictCountdownInterval);
    verdictCountdownInterval = null;
  }

  if (currentVerdictIndex >= activePendingVerdicts.length) {
    const overlay = document.getElementById('verdict-modal-overlay');
    if (overlay) overlay.classList.add('hidden');
    return;
  }

  const v = activePendingVerdicts[currentVerdictIndex];
  const overlay = document.getElementById('verdict-modal-overlay');
  const opNameEl = document.getElementById('verdict-operative-name');
  const actionBadge = document.getElementById('verdict-action-badge');
  const taskTitleEl = document.getElementById('verdict-task-title');
  const ptsDeductedEl = document.getElementById('verdict-points-deducted');
  const reasonEl = document.getElementById('verdict-reason-text');
  const acceptBtn = document.getElementById('verdict-accept-btn');
  const btnTextEl = document.getElementById('verdict-btn-text');
  const countdownEl = document.getElementById('verdict-countdown-text');
  const timerBarEl = document.getElementById('verdict-modal-timer-bar');
  const closeBtn = document.getElementById('close-verdict-popup-btn');

  if (!overlay || !actionBadge || !taskTitleEl || !ptsDeductedEl || !reasonEl || !acceptBtn) return;

  const { data: { session } } = await supabase.auth.getSession();
  const currentUid = session?.user?.id;
  const isTarget = currentUid === v.target_user_id;

  const actionLabels: Record<string, string> = {
    'REVOKE_GYM': '🏋️ GYM CHECK-IN REVOKED',
    'REJECT_TASK': '❌ TASK DECLARED FAKE & VOIDED',
    'REWRITE_TASK': '✍️ TASK AUDITED & HOURS DOCKED',
    'REVERT_PENDING': '🔄 FORCED REVERT TO PENDING'
  };

  if (opNameEl) {
    opNameEl.textContent = v.target_user_name || 'Operative';
  }

  actionBadge.textContent = actionLabels[v.action_type] || v.action_type;
  taskTitleEl.textContent = v.task_title || 'Assigned Directive';
  ptsDeductedEl.textContent = v.points_deducted > 0 ? `-${v.points_deducted}` : '0';
  reasonEl.textContent = `"${escapeHtml(v.reason)}"`;

  if (btnTextEl) {
    btnTextEl.textContent = isTarget ? 'Accept Verdict & Repent' : 'Witnessed & Understood';
  }

  overlay.classList.remove('hidden');

  let timeLeft = 30;
  if (countdownEl) countdownEl.textContent = `${timeLeft}s`;
  if (timerBarEl) timerBarEl.style.width = '100%';

  const handleAcknowledge = async () => {
    if (verdictCountdownInterval) {
      clearInterval(verdictCountdownInterval);
      verdictCountdownInterval = null;
    }

    try {
      if (btnTextEl) btnTextEl.textContent = 'Acknowledging...';
      await acknowledgeVerdict(v.id);
    } catch {
    } finally {
      window.dispatchEvent(new CustomEvent('verdict-received', { detail: v }));
      currentVerdictIndex++;
      displayCurrentVerdict();
    }
  };

  acceptBtn.onclick = handleAcknowledge;
  if (closeBtn) closeBtn.onclick = handleAcknowledge;

  verdictCountdownInterval = setInterval(() => {
    timeLeft--;
    if (countdownEl) countdownEl.textContent = `${timeLeft}s`;
    if (timerBarEl) timerBarEl.style.width = `${Math.max(0, (timeLeft / 30) * 100)}%`;
    if (timeLeft <= 0) {
      handleAcknowledge();
    }
  }, 1000);
}
