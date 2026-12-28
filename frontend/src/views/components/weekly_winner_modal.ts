import type { WeekSummary } from '../../api';
import { resolveWeeklyParty } from '../../api';
import { showNotification } from './navbar';
import { escapeHtml } from '../../utils';

export function renderWeeklyWinnerModal(): string {
  return `
    <div id="weekly-winner-modal" class="winner-modal-backdrop fixed inset-0 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md z-[100] hidden flex items-center justify-center p-4">
      
      <!-- Celebratory Organic 3D Floating Confetti -->
      <div id="confetti-container" class="absolute inset-0 pointer-events-none overflow-hidden z-0">
        <div class="confetti-piece cp1"></div>
        <div class="confetti-piece cp2"></div>
        <div class="confetti-piece cp3"></div>
        <div class="confetti-piece cp4"></div>
        <div class="confetti-piece cp5"></div>
        <div class="confetti-piece cp6"></div>
        <div class="confetti-piece cp7"></div>
        <div class="confetti-piece cp8"></div>
        <div class="confetti-piece cp9"></div>
        <div class="confetti-piece cp10"></div>
        <div class="confetti-piece cp11"></div>
        <div class="confetti-piece cp12"></div>
        <div class="confetti-piece cp13"></div>
        <div class="confetti-piece cp14"></div>
        <div class="confetti-piece cp15"></div>
      </div>

      <div class="winner-modal-surface modal-glass-gold w-full max-w-xl relative z-10 p-6 md:p-8 rounded-[26px] max-h-[90vh] overflow-y-auto custom-scrollbar">
        
        <button id="close-weekly-modal-btn" type="button" aria-label="Close weekly celebration" class="btn-tactile absolute top-4 right-4 text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors text-2xl leading-none w-8 h-8 rounded-full flex items-center justify-center hover:bg-black/10 dark:hover:bg-white/10 cursor-pointer">&times;</button>

        <!-- Top Celebratory Badge -->
        <div class="text-center mb-4 modal-stagger-1">
          <div class="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#d99b43]/22 dark:bg-amber-500/20 border border-[#b87b22]/40 dark:border-amber-400/45 text-[#6b430b] dark:text-amber-200 text-xs font-mono font-bold uppercase tracking-widest shadow-sm">
            <span class="animate-spin" style="animation-duration: 3s;">✨</span>
            <span id="weekly-modal-badge-text">✨ NEW SPRINT CYCLE INITIATED ✨</span>
            <span class="animate-spin" style="animation-duration: 3s;">✨</span>
          </div>
          <h2 id="weekly-modal-week-title" class="text-xs text-[#3b4e59] dark:text-[#c7d5db] font-mono font-semibold uppercase mt-1.5">Week Concluded</h2>
        </div>

        <!-- Trophy & Winner Spotlight with Organic Celebration Physics -->
        <div class="text-center relative py-2 modal-stagger-1">
          <!-- Ambient glowing radial aura -->
          <div class="trophy-ambient-glow"></div>

          <div class="inline-block relative">
            <div class="text-6xl md:text-7xl select-none trophy-bounce-craft">🏆</div>
            <div class="star-sparkle star-1">✨</div>
            <div class="star-sparkle star-2">⭐</div>
            <div class="star-sparkle star-3">✨</div>
          </div>

          <div class="mt-2">
            <span id="weekly-modal-winner-subtitle" class="text-[11px] font-mono uppercase tracking-wider text-[#8a550e] dark:text-amber-300 font-bold">👑 Reigning Weekly Champion</span>
            <h3 id="weekly-modal-winner-name" class="text-3xl md:text-4xl font-black text-[#9e5d06] dark:text-amber-300 tracking-tight mt-0.5 drop-shadow-sm">
              --
            </h3>
            <p id="weekly-modal-winner-stats" class="text-sm font-mono font-medium text-[#2e434f] dark:text-[#d5e0e6] mt-1">
              -- pts • -- tasks • --h logged
            </p>
          </div>
        </div>

        <!-- The Paneer Patties Party Mandate Banner -->
        <div id="weekly-modal-mandate-card" class="modal-stagger-2 my-5 p-4 rounded-2xl bg-[#f89254]/18 dark:bg-[#f89254]/14 border border-[#c9672a]/35 dark:border-[#f89254]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] relative overflow-hidden transition-all duration-300">
          <div class="flex items-center gap-3">
            <div id="weekly-modal-mandate-icon" class="text-3xl select-none filter drop-shadow">🍔</div>
            <div class="flex-1 min-w-0">
              <div class="flex items-center flex-wrap gap-2">
                <h4 id="weekly-modal-mandate-title" class="text-xs font-black uppercase tracking-wider text-[#9c4211] dark:text-orange-300 font-mono flex items-center gap-1.5">
                  <span>PANEER PATTIES PARTY MANDATE</span>
                </h4>
                <span id="weekly-modal-mandate-badge" class="hidden text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap"></span>
              </div>
              <p id="weekly-modal-party-desc" class="text-xs text-[#22333d] dark:text-[#dce5ea] font-medium mt-1 leading-relaxed">
                By Glazing Sovereign Rule, the bottom two ranked operatives must sponsor a Paneer Patties Party for the champion!
              </p>
            </div>
          </div>
          
          <div id="weekly-modal-sponsors-badge" class="mt-3 pt-2.5 border-t border-[#2e434f]/15 dark:border-white/15 flex items-center justify-between gap-2 text-xs font-mono">
            <span id="weekly-modal-sponsors-label" class="text-[#35464f] dark:text-[#c5d4da] text-[11px] font-semibold">Sponsors on Party Duty:</span>
            <span id="weekly-modal-sponsors-names" class="font-bold text-[#8a3a0e] dark:text-orange-300 text-right">--</span>
          </div>

          <!-- Winner Action Box: I Got the Party! -->
          <div id="weekly-modal-winner-action-box" class="hidden mt-3 pt-3 border-t border-[#2e434f]/15 dark:border-white/15 flex items-center justify-between gap-3">
            <div class="text-[11px] font-mono text-[#35464f] dark:text-[#c5d4da] font-medium">
              Received your party feast from the sponsors?
            </div>
            <button id="weekly-modal-claim-party-btn" type="button" class="btn-tactile px-3.5 py-1.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-mono text-xs font-bold shadow-md border border-emerald-500/70 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95">
              <span>🍔</span>
              <span>I Got the Party!</span>
            </button>
          </div>
        </div>

        <!-- Full Squad Standings Breakdown -->
        <div class="space-y-2 mb-6 modal-stagger-3">
          <div class="flex items-center justify-between text-[11px] font-mono text-[#3b4e59] dark:text-[#b6c6cd] uppercase px-2 font-bold tracking-wider">
            <span>Operative</span>
            <span>Status / Outcome</span>
          </div>
          <div id="weekly-modal-ranks-list" class="divide-y divide-[#2e434f]/12 dark:divide-white/10 rounded-2xl modal-subglass overflow-hidden">
            <!-- Dynamically populated -->
          </div>
        </div>

        <!-- Action Button -->
        <div class="flex flex-col sm:flex-row gap-3 modal-stagger-3">
          <button id="weekly-modal-acknowledge-btn" type="button" class="btn-tactile flex-1 py-3 rounded-full text-sm font-bold bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#6c96a8] dark:hover:bg-[#7da6b8] text-[#fbe1b5] dark:text-[#101a21] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_rgba(16,26,33,0.28)] border border-white/20 cursor-pointer flex items-center justify-center gap-2">
            <span>Acknowledge & Attack The New Week 🚀</span>
          </button>
        </div>

      </div>
    </div>
  `;
}

let currentModalWeekId: string | null = null;

export function openWeeklyWinnerModal(week: WeekSummary) {
  const modal = document.getElementById('weekly-winner-modal');
  if (!modal) return;

  // Defensive guard: Never show a celebratory champion card if 0 points were scored
  if (!week.winner || week.winner.points <= 0) {
    const winnerName = document.getElementById('weekly-modal-winner-name');
    const winnerStats = document.getElementById('weekly-modal-winner-stats');
    const mandateCard = document.getElementById('weekly-modal-mandate-card');
    if (winnerName) winnerName.textContent = 'No Champion Declared';
    if (winnerStats) winnerStats.textContent = '0 pts scored across squad (Operations Suspended)';
    if (mandateCard) mandateCard.classList.add('hidden');
    modal.classList.remove('hidden');
    modal.setAttribute('data-state', 'open');
    return;
  }

  currentModalWeekId = week.week_id;

  const weekTitle = document.getElementById('weekly-modal-week-title');
  const winnerName = document.getElementById('weekly-modal-winner-name');
  const winnerStats = document.getElementById('weekly-modal-winner-stats');
  const partyDesc = document.getElementById('weekly-modal-party-desc');
  const sponsorsNames = document.getElementById('weekly-modal-sponsors-names');
  const sponsorsLabel = document.getElementById('weekly-modal-sponsors-label');
  const ranksList = document.getElementById('weekly-modal-ranks-list');

  const badgeText = document.getElementById('weekly-modal-badge-text');
  const winnerSubtitle = document.getElementById('weekly-modal-winner-subtitle');
  const ackBtn = document.getElementById('weekly-modal-acknowledge-btn');

  const mandateCard = document.getElementById('weekly-modal-mandate-card');
  const mandateIcon = document.getElementById('weekly-modal-mandate-icon');
  const mandateTitle = document.getElementById('weekly-modal-mandate-title');
  const mandateBadge = document.getElementById('weekly-modal-mandate-badge');
  const winnerActionBox = document.getElementById('weekly-modal-winner-action-box');
  const claimPartyBtn = document.getElementById('weekly-modal-claim-party-btn');

  const isResolved = Boolean(week.party_resolved);

  if (week.is_completed) {
    if (badgeText) {
      badgeText.textContent = isResolved ? '✨ SPRINT CONCLUDED • PARTY FULFILLED ✨' : '✨ NEW SPRINT CYCLE INITIATED ✨';
    }
    if (winnerSubtitle) winnerSubtitle.textContent = '👑 Reigning Weekly Champion';
    if (ackBtn) {
      ackBtn.innerHTML = '<span>Acknowledge & Attack The New Week 🚀</span>';
    }
  } else {
    if (badgeText) badgeText.textContent = '⏳ LIVE SPRINT PROJECTION (FREEZES AT MIDNIGHT)';
    if (winnerSubtitle) winnerSubtitle.textContent = '⚡ Current Sprint Leader';
    if (ackBtn) {
      ackBtn.innerHTML = '<span>Got It — Back To The Grind ⚔️</span>';
    }
  }

  if (weekTitle) {
    weekTitle.textContent = week.is_completed 
      ? `${week.week_label} • Concluded` 
      : `${week.week_label} • In Progress (Freezes at 12:00 AM)`;
  }
  
  if (winnerName) {
    winnerName.textContent = week.winner?.display_name || 'Operative';
  }
  if (winnerStats) {
    winnerStats.textContent = `${week.winner?.points || 0} pts • ${week.winner?.tasks_completed || 0} tasks • ${week.winner?.hours_logged || 0}h logged`;
  }

  const dutyRanks = (week.rankings || []).filter(r => r.party_duty).map(r => r.rank);
  const totalOps = (week.rankings || []).length || 8;
  const r1 = dutyRanks[0] ?? Math.max(1, totalOps - 1);
  const r2 = dutyRanks[1] ?? totalOps;
  const s1 = week.party_sponsors[0] || `Rank ${r1}`;
  const s2 = week.party_sponsors[1] || `Rank ${r2}`;
  const champ = week.winner?.display_name || 'the Champion';

  if (isResolved) {
    // Mandate is officially fulfilled!
    if (mandateCard) {
      mandateCard.className = 'modal-stagger-2 my-5 p-4 rounded-2xl bg-[#10b981]/16 dark:bg-[#10b981]/14 border border-[#059669]/38 dark:border-[#34d399]/38 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] relative overflow-hidden transition-all duration-300';
    }
    if (mandateIcon) mandateIcon.textContent = '✅';
    if (mandateTitle) {
      mandateTitle.textContent = 'PANEER PATTIES PARTY MANDATE FULFILLED';
      mandateTitle.className = 'text-xs font-black uppercase tracking-wider text-[#065f46] dark:text-emerald-300 font-mono flex items-center gap-1.5';
    }
    if (mandateBadge) {
      mandateBadge.classList.remove('hidden');
      mandateBadge.textContent = 'Fulfilled & Archived';
      mandateBadge.className = 'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap bg-[#059669]/18 text-[#065f46] dark:text-emerald-200 border border-[#059669]/38 dark:border-emerald-400/40';
    }
    if (partyDesc) {
      partyDesc.innerHTML = `Champion <strong class="text-[#121d24] dark:text-white">${escapeHtml(champ)}</strong> confirmed receiving the celebratory Paneer Patties Party from <strong class="text-[#121d24] dark:text-white">${escapeHtml(s1)} & ${escapeHtml(s2)}</strong>! The sovereign mandate was honored in full. 🎉`;
    }
    if (sponsorsLabel) sponsorsLabel.textContent = 'Fulfilled by Sponsors:';
    if (sponsorsNames) {
      sponsorsNames.textContent = `${s1} & ${s2} (Delivered 🍔)`;
      sponsorsNames.className = 'font-bold text-[#065f46] dark:text-emerald-300 text-right';
    }
    if (winnerActionBox) winnerActionBox.classList.add('hidden');

  } else {
    // Mandate is pending delivery or live
    if (mandateCard) {
      mandateCard.className = 'modal-stagger-2 my-5 p-4 rounded-2xl bg-[#f89254]/18 dark:bg-[#f89254]/14 border border-[#c9672a]/38 dark:border-[#f89254]/40 shadow-[inset_0_1px_0_rgba(255,255,255,0.55)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] relative overflow-hidden transition-all duration-300';
    }
    if (mandateIcon) mandateIcon.textContent = '🍔';
    if (mandateTitle) {
      mandateTitle.textContent = 'PANEER PATTIES PARTY MANDATE';
      mandateTitle.className = 'text-xs font-black uppercase tracking-wider text-[#9c4211] dark:text-orange-300 font-mono flex items-center gap-1.5';
    }
    if (mandateBadge) {
      mandateBadge.classList.remove('hidden');
      mandateBadge.textContent = week.is_completed ? 'Pending Delivery' : 'Live Hot Seat';
      mandateBadge.className = week.is_completed 
        ? 'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap bg-[#f89254]/22 text-[#8a3a0e] dark:text-orange-200 border border-[#c9672a]/40 dark:border-orange-400/40 animate-pulse'
        : 'text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full whitespace-nowrap bg-[#d99b43]/22 text-[#6b430b] dark:text-amber-200 border border-[#b87b22]/40 dark:border-amber-400/40';
    }
    if (partyDesc) {
      if (week.is_completed) {
        partyDesc.innerHTML = `By decree of the Glazing Sovereign Code, <strong class="text-[#121d24] dark:text-white">#${r1} ${escapeHtml(s1)}</strong> and <strong class="text-[#121d24] dark:text-white">#${r2} ${escapeHtml(s2)}</strong> MUST sponsor a celebratory <strong class="text-[#121d24] dark:text-white">Paneer Patties Party</strong> for <strong class="text-[#121d24] dark:text-white">${escapeHtml(champ)}</strong>!`;
      } else {
        partyDesc.innerHTML = `<strong class="text-[#121d24] dark:text-white">Sprint Finale Live:</strong> Standings freeze tonight at <strong class="text-[#121d24] dark:text-white">12:00 AM (midnight IST)</strong>! Operatives finishing at #${r1} and #${r2} (currently <strong class="text-[#121d24] dark:text-white">${escapeHtml(s1)}</strong> & <strong class="text-[#121d24] dark:text-white">${escapeHtml(s2)}</strong>) will owe <strong class="text-[#121d24] dark:text-white">${escapeHtml(champ)}</strong> a Paneer Patties Party!`;
      }
    }
    if (sponsorsLabel) sponsorsLabel.textContent = week.is_completed ? 'Sponsors on Party Duty:' : 'Currently on Hot Seat:';
    if (sponsorsNames) {
      sponsorsNames.textContent = week.is_completed 
        ? `${s1} & ${s2} (Party Duty Mandate)`
        : `${s1} & ${s2} (Currently on Hot Seat)`;
      sponsorsNames.className = 'font-bold text-[#8a3a0e] dark:text-orange-300 text-right';
    }

    // Check if the viewer is the champion (only the winner can confirm receipt!)
    const canResolve = Boolean(week.is_completed && week.winner?.is_me);

    if (canResolve && winnerActionBox && claimPartyBtn) {
      winnerActionBox.classList.remove('hidden');
      claimPartyBtn.removeAttribute('disabled');
      claimPartyBtn.innerHTML = '<span>🍔</span><span>I Got the Party!</span>';

      claimPartyBtn.onclick = async () => {
        const confirmed = window.confirm(`Confirm that you received your Paneer Patties Party from ${s1} & ${s2}?\n\nThis will fulfill the mandate across the squad and archive it.`);
        if (!confirmed) return;

        claimPartyBtn.setAttribute('disabled', 'true');
        claimPartyBtn.innerHTML = `
          <svg class="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
          <span>Confirming...</span>
        `;

        try {
          await resolveWeeklyParty(week.week_id);
          week.party_resolved = true;
          week.party_resolved_by = champ;
          showNotification('🎉 Mandate fulfilled! Paneer Patties Party marked as received.', 'success');

          // Re-render modal to reflect fulfilled state
          openWeeklyWinnerModal(week);

          // Dispatch event so other components (dashboard banner, leaderboard) react instantly
          window.dispatchEvent(new CustomEvent('weekly-party-resolved', { detail: { week_id: week.week_id } }));
        } catch (err: any) {
          claimPartyBtn.removeAttribute('disabled');
          claimPartyBtn.innerHTML = '<span>🍔</span><span>I Got the Party!</span>';
          showNotification(err.message || 'Failed to resolve party mandate', 'error');
        }
      };
    } else if (winnerActionBox) {
      winnerActionBox.classList.add('hidden');
    }
  }

  if (ranksList) {
    ranksList.innerHTML = week.rankings.map(r => {
      let icon = '🥈';
      let tagBg = 'bg-black/[0.06] dark:bg-white/[0.08] text-[#35464f] dark:text-[#cbd6dc] border-[#2e434f]/15 dark:border-white/15';
      let rowBg = '';

      if (r.rank === 1) {
        icon = '👑 #1';
        tagBg = 'bg-[#d99b43]/22 text-[#6b430b] dark:text-amber-200 border-[#b87b22]/40 dark:border-amber-400/40 font-bold';
        rowBg = 'bg-[#d99b43]/[0.10]';
      } else if (r.rank === 2) {
        icon = '🥈 #2';
        tagBg = 'bg-[#6c96a8]/18 text-[#2e434f] dark:text-[#cde0e8] border-[#6c96a8]/35';
      } else if (r.rank === 3) {
        icon = '🥉 #3';
        tagBg = 'bg-[#f89254]/18 text-[#7c3912] dark:text-orange-200 border-[#c9672a]/32';
      } else if (r.party_duty) {
        if (isResolved) {
          icon = `✅ #${r.rank}`;
          tagBg = 'bg-[#059669]/18 text-[#065f46] dark:text-emerald-200 border-[#059669]/38 font-bold';
          rowBg = 'bg-[#10b981]/[0.07]';
        } else {
          icon = `🍔 #${r.rank}`;
          tagBg = 'bg-[#f89254]/20 text-[#8a3a0e] dark:text-orange-200 border-[#c9672a]/38 font-bold animate-pulse';
          rowBg = 'bg-[#f89254]/[0.07]';
        }
      }

      const dutyLabel = r.rank === 1 
        ? (isResolved ? 'Party Enjoyed 🍔' : 'Free Patties') 
        : r.party_duty 
          ? (isResolved ? 'Party Delivered ✅' : '💸 Patties Sponsor') 
          : 'Safe';

      return `
        <div class="flex items-center justify-between p-3 text-xs ${rowBg}">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="font-mono font-bold shrink-0 ${r.rank === 1 ? 'text-[#8a550e] dark:text-amber-300' : (r.party_duty && isResolved) ? 'text-[#065f46] dark:text-emerald-300' : r.party_duty ? 'text-[#9c4211] dark:text-orange-300' : 'text-[#3b4e59] dark:text-[#b6c6cd]'}">${icon}</span>
            <span class="font-bold text-[#121d24] dark:text-[#fbe1b5] truncate">${escapeHtml(r.display_name)}</span>
            ${r.is_me ? '<span class="text-[10px] text-[#466c7d] dark:text-[#89b5c7] font-mono font-bold shrink-0">(You)</span>' : ''}
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <span class="font-mono font-bold text-[#1f2e37] dark:text-[#e6edf0] tabular-nums">${r.points} pts</span>
            <span class="px-2 py-0.5 rounded-full text-[10px] font-mono border whitespace-nowrap ${tagBg}">
              ${dutyLabel}
            </span>
          </div>
        </div>
      `;
    }).join('');
  }

  // Smooth physics-based opening via requestAnimationFrame
  modal.classList.remove('hidden');
  requestAnimationFrame(() => {
    modal.setAttribute('data-state', 'open');
  });
}

export function setupWeeklyWinnerModalLogic() {
  const modal = document.getElementById('weekly-winner-modal');
  const closeBtn = document.getElementById('close-weekly-modal-btn');
  const ackBtn = document.getElementById('weekly-modal-acknowledge-btn');

  let isClosing = false;
  const closeModal = () => {
    if (!modal || isClosing || modal.classList.contains('hidden')) return;
    isClosing = true;
    modal.setAttribute('data-state', 'closing');

    if (currentModalWeekId) {
      localStorage.setItem(`glazing_seen_week_winner_${currentModalWeekId}`, 'true');
    }

    // 160ms exit timing matching motion-craft cubic-bezier(0.4, 0, 1, 1)
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.removeAttribute('data-state');
      isClosing = false;
    }, 160);
  };

  if (closeBtn) closeBtn.onclick = closeModal;
  if (ackBtn) ackBtn.onclick = closeModal;

  if (modal) {
    modal.onclick = (e) => {
      if (e.target === modal) closeModal();
    };
  }

  // Accessible Escape keyboard navigation
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && modal && !modal.classList.contains('hidden')) {
      closeModal();
    }
  });
}
