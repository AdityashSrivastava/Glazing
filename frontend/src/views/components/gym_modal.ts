import type { GymStatus } from '../../api';

export function renderGymModal(): string {
  return `
    <div id="gym-checkpoint-modal" role="dialog" aria-modal="true" aria-labelledby="gym-modal-title" class="winner-modal-backdrop fixed inset-0 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md z-[100] hidden flex items-center justify-center p-4">
      
      <!-- Celebratory Coastal Confetti Engine -->
      <div id="gym-confetti-container" class="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div class="confetti-piece cp1" style="background-color: #8da249;"></div>
        <div class="confetti-piece cp2" style="background-color: #fbe1b5;"></div>
        <div class="confetti-piece cp3" style="background-color: #6c96a8;"></div>
        <div class="confetti-piece cp4" style="background-color: #8da249;"></div>
        <div class="confetti-piece cp5" style="background-color: #f89254;"></div>
        <div class="confetti-piece cp6" style="background-color: #fbe1b5;"></div>
        <div class="confetti-piece cp7" style="background-color: #8da249;"></div>
        <div class="confetti-piece cp8" style="background-color: #6c96a8;"></div>
        <div class="confetti-piece cp9" style="background-color: #d4e0a8;"></div>
        <div class="confetti-piece cp10" style="background-color: #8da249;"></div>
        <div class="confetti-piece cp11" style="background-color: #f89254;"></div>
        <div class="confetti-piece cp12" style="background-color: #fbe1b5;"></div>
        <div class="confetti-piece cp13" style="background-color: #6c96a8;"></div>
        <div class="confetti-piece cp14" style="background-color: #8da249;"></div>
        <div class="confetti-piece cp15" style="background-color: #f89254;"></div>
      </div>

      <div class="winner-modal-surface modal-glass-gym w-full max-w-md relative z-10 p-6 md:p-7 rounded-[26px] text-center overflow-hidden">
        
        <button id="close-gym-modal-btn" type="button" aria-label="Close gym celebration" class="btn-tactile absolute top-4 right-4 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors text-2xl leading-none w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer">&times;</button>

        <!-- Top Celebratory Badge -->
        <div class="text-center mb-3 modal-stagger-1">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#8da249]/20 border border-[#748838]/40 dark:border-[#8da249]/50 text-[#3e4f1b] dark:text-[#e6f0be] text-[10px] font-mono font-bold uppercase tracking-widest shadow-sm">
            <span class="animate-pulse">⚡</span>
            <span id="gym-modal-badge-label">PHYSICAL CONDITIONING VERIFIED</span>
            <span class="animate-pulse">⚡</span>
          </div>
        </div>

        <!-- Dumbbell & Energy Aura Spotlight -->
        <div class="text-center relative py-2 modal-stagger-1">
          <div class="gym-ambient-glow"></div>

          <div class="inline-block relative">
            <div class="text-6xl md:text-7xl select-none gym-bounce-craft">🏋️</div>
            <div class="star-sparkle star-1 text-[#8da249]">✨</div>
            <div class="star-sparkle star-2 text-[#6c96a8]">⚡</div>
            <div class="star-sparkle star-3 text-[#f89254]">🔥</div>
          </div>

          <div class="mt-2.5">
            <h3 id="gym-modal-title" class="text-2xl md:text-3xl font-extrabold text-[#1f2e37] dark:text-[#fbe1b5] tracking-tight">
              Conditioning Logged!
            </h3>
            <p id="gym-modal-subtitle" class="text-xs md:text-sm text-[#475b66] dark:text-[#c7d5db] mt-1 leading-relaxed">
              Discipline beats motivation. You showed up and put the work in today.
            </p>
          </div>
        </div>

        <!-- Stats & Reward Callout -->
        <div class="my-5 grid grid-cols-2 gap-3 text-left modal-stagger-2">
          <!-- Points Credited -->
          <div class="p-3.5 rounded-2xl bg-[#8da249]/22 dark:bg-[#8da249]/18 border border-[#6e8232]/38 dark:border-[#a4bd58]/42 flex flex-col justify-between shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">
            <span class="text-[10px] font-mono text-[#334414] dark:text-[#dce8b0] font-bold uppercase tracking-wider">Vault Credit</span>
            <div class="flex items-baseline gap-1.5 mt-1">
              <span class="text-2xl font-black text-[#3a4d17] dark:text-[#d2e88a] font-mono tabular-nums">+5</span>
              <span class="text-xs font-mono text-[#3a4d17]/90 dark:text-[#dce8b0]/90 font-bold">PTS</span>
            </div>
            <span class="text-[10px] text-[#35464f] dark:text-[#c5d4da] font-mono mt-0.5 font-medium">Physical Habit Reward</span>
          </div>

          <!-- Streak Count -->
          <div class="p-3.5 rounded-2xl modal-subglass flex flex-col justify-between">
            <span class="text-[10px] font-mono text-[#35464f] dark:text-[#c5d4da] font-bold uppercase tracking-wider">Fitness Streak</span>
            <div class="flex items-baseline gap-1.5 mt-1">
              <span class="text-sm select-none">🔥</span>
              <span id="gym-modal-streak-count" class="text-2xl font-black text-[#121d24] dark:text-[#fbe1b5] font-mono tabular-nums">1</span>
              <span class="text-xs font-mono text-[#35464f] dark:text-[#c5d4da] font-bold">DAYS</span>
            </div>
            <span id="gym-modal-streak-note" class="text-[10px] text-[#3f5419] dark:text-[#cfe38c] font-mono mt-0.5 font-semibold truncate">Day 1 completed</span>
          </div>
        </div>

        <!-- Motivation Quote -->
        <div class="mb-5 p-3 rounded-2xl modal-subglass text-xs text-[#1f2e37] dark:text-[#e3ebf0] font-medium flex items-center justify-center gap-2 modal-stagger-3">
          <span class="text-base select-none">🛡️</span>
          <span id="gym-modal-quote">Physical discipline fuels sharp execution across all missions.</span>
        </div>

        <!-- Action Button -->
        <div class="flex flex-col gap-2 modal-stagger-3">
          <button id="gym-modal-confirm-btn" type="button" class="btn-tactile w-full py-3 rounded-full text-sm font-bold bg-[#8da249] hover:bg-[#9bb152] text-[#121d24] shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_8px_24px_rgba(141,162,73,0.35)] border border-[#fbe1b5]/30 flex items-center justify-center gap-2 cursor-pointer">
            <span>Keep Crushing It ⚡</span>
          </button>
        </div>

      </div>
    </div>
  `;
}

export function openGymModal(status: GymStatus) {
  const modal = document.getElementById('gym-checkpoint-modal');
  if (!modal) return;

  const streakCount = document.getElementById('gym-modal-streak-count');
  const streakNote = document.getElementById('gym-modal-streak-note');
  const quoteEl = document.getElementById('gym-modal-quote');
  const titleEl = document.getElementById('gym-modal-title');
  const subtitleEl = document.getElementById('gym-modal-subtitle');

  const streak = status.streak_days || 1;
  if (streakCount) streakCount.textContent = `${streak}`;

  if (streak <= 1) {
    if (streakNote) streakNote.textContent = 'Day 1 started';
    if (titleEl) titleEl.textContent = 'Workout Checked!';
    if (subtitleEl) subtitleEl.textContent = 'The hardest step is showing up. Physical conditioning verified for today.';
    if (quoteEl) quoteEl.textContent = 'Every long streak starts with Day 1. Momentum has begun.';
  } else if (streak < 7) {
    if (streakNote) streakNote.textContent = `${streak} days in a row`;
    if (titleEl) titleEl.textContent = `${streak}-Day Streak Active!`;
    if (subtitleEl) subtitleEl.textContent = `High-level consistency. You have checked in for ${streak} consecutive days.`;
    if (quoteEl) quoteEl.textContent = 'Consistency compounds. Discipline is showing up every single day.';
  } else {
    if (streakNote) streakNote.textContent = 'Elite consistency 🔥';
    if (titleEl) titleEl.textContent = `${streak}-Day Beast Mode!`;
    if (subtitleEl) subtitleEl.textContent = `Unstoppable physical conditioning. Over a full week of non-stop discipline!`;
    if (quoteEl) quoteEl.textContent = 'Elite physical discipline fuels elite focus. The squad salutes your grind.';
  }

  // Smooth physics-based entrance via requestAnimationFrame
  modal.classList.remove('hidden');
  requestAnimationFrame(() => {
    modal.setAttribute('data-state', 'open');
  });
}

export function setupGymModalLogic() {
  const modal = document.getElementById('gym-checkpoint-modal');
  const closeBtn = document.getElementById('close-gym-modal-btn');
  const confirmBtn = document.getElementById('gym-modal-confirm-btn');

  let isClosing = false;
  const closeModal = () => {
    if (!modal || isClosing || modal.classList.contains('hidden')) return;
    isClosing = true;
    modal.setAttribute('data-state', 'closing');

    // 160ms exit timing matching motion-craft cubic-bezier(0.4, 0, 1, 1)
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.removeAttribute('data-state');
      isClosing = false;
    }, 160);
  };

  if (closeBtn) closeBtn.onclick = closeModal;
  if (confirmBtn) confirmBtn.onclick = closeModal;

  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }

  // Accessible Escape keyboard listener
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}
