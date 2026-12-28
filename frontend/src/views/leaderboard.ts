import { apiFetch, getWeeklyAchievers, resolveWeeklyParty } from '../api';
import { renderNavbar, setupNavbarLogic, showNotification } from './components/navbar';
import { escapeHtml } from '../utils';
import { renderWeeklyWinnerModal, setupWeeklyWinnerModalLogic, openWeeklyWinnerModal } from './components/weekly_winner_modal';

export function renderLeaderboard(): string {
  return `
    <div class="min-h-screen bg-bg flex flex-col">
      ${renderNavbar('leaderboard')}

      <!-- Main Content -->
      <main class="flex-1 w-full max-w-[1240px] mx-auto p-6 md:p-10 space-y-8">
        
        <!-- Header Banner -->
        <div class="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-border">
          <div>
            <div class="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-accent/10 border border-accent/20 text-accent text-[11px] font-mono uppercase tracking-wider mb-2.5">
              <span class="w-1.5 h-1.5 rounded-full bg-accent animate-ping"></span>
              <span>Combat Telemetry // Real-Time Rankings</span>
            </div>
            <h2 class="text-3xl md:text-4xl font-bold text-primary tracking-tight">Squad Leaderboard</h2>
            <p class="text-body text-sm mt-1">High-velocity operative standings. Daily sprint points freeze every night at 12:00 AM IST.</p>
          </div>

          <!-- Ticking Midnight Countdown & Today's Total -->
          <div class="flex flex-wrap items-center gap-3 font-mono">
            <div class="px-5 py-3 rounded-2xl bg-surface border border-border text-left shadow-sm">
              <div class="text-[10px] text-muted uppercase tracking-wider flex items-center gap-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-400 animate-pulse"></span>
                <span>Midnight IST Reset</span>
              </div>
              <div id="ticking-countdown" class="text-lg font-black text-amber-400 mt-0.5">--:--:--</div>
            </div>
            <div class="px-5 py-3 rounded-2xl bg-surface border border-border text-left shadow-sm">
              <div id="kpi-squad-label" class="text-[10px] text-muted uppercase tracking-wider">Squad Points Today</div>
              <div id="kpi-squad-today" class="text-lg font-black text-accent mt-0.5">-- pts</div>
            </div>
          </div>
        </div>

        <!-- Timeframe Switcher Tabs -->
        <div class="flex flex-wrap items-center justify-between gap-4 pb-2 border-b border-border/70">
          <div class="flex items-center gap-2 flex-wrap" id="timeframe-buttons">
            <button class="timeframe-btn px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 bg-accent text-white shadow-sm cursor-pointer" data-tf="daily">
              <span>☀️</span> Daily Sprint
            </button>
            <button class="timeframe-btn px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-primary transition-all flex items-center gap-2 cursor-pointer" data-tf="weekly">
              <span>📅</span> Weekly League
            </button>
            <button class="timeframe-btn px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-primary transition-all flex items-center gap-2 cursor-pointer" data-tf="monthly">
              <span>👑</span> Monthly Championship
            </button>
            <button class="timeframe-btn px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-primary transition-all flex items-center gap-2 cursor-pointer" data-tf="all_time">
              <span>🏆</span> All-Time Pantheon
            </button>
            <button class="timeframe-btn px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-primary transition-all flex items-center gap-2 cursor-pointer" data-tf="weekly_achievers">
              <span>🏅</span> Weekly Achievers
            </button>
          </div>

          <!-- First Blood Badge -->
          <div id="first-blood-badge" class="hidden items-center gap-2 px-3 py-1.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-mono font-semibold">
            <span>🩸 First Blood:</span>
            <strong id="first-blood-name" class="text-primary font-bold">--</strong>
          </div>
        </div>

        <!-- Standard Leaderboard View (Daily, Weekly, Monthly, All-Time) -->
        <div id="standard-leaderboard-view" class="space-y-8">
          
          <!-- Monthly Championship Spotlight & Month Selector Bar -->
          <div id="monthly-control-bar" class="hidden p-5 rounded-2xl bg-gradient-to-r from-amber-500/15 via-accent/10 to-amber-500/15 border border-amber-400/40 flex flex-col md:flex-row md:items-center justify-between gap-5 shadow-sm">
            <div class="flex items-center gap-4">
              <div class="w-14 h-14 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-3xl shrink-0 shadow-sm animate-pulse">
                👑
              </div>
              <div>
                <div class="flex items-center gap-2 flex-wrap">
                  <span class="text-[10px] font-mono font-bold px-2.5 py-0.5 rounded-full bg-amber-400/25 text-amber-300 border border-amber-400/50 uppercase tracking-widest shadow-sm">
                    Top Operator of the Month
                  </span>
                  <span id="monthly-badge-status" class="text-[10px] font-mono px-2 py-0.5 rounded-full bg-surface/80 text-muted border border-border">Current Month</span>
                </div>
                <div class="flex items-baseline gap-2.5 mt-1">
                  <h3 id="monthly-top-op-name" class="text-2xl md:text-3xl font-black text-amber-400 tracking-tight">--</h3>
                  <span id="monthly-top-op-points" class="text-base font-mono font-bold text-primary">-- pts</span>
                </div>
                <p id="monthly-top-op-desc" class="text-xs text-muted mt-0.5 font-mono">
                  Reigning supreme across all squad combat operations this month.
                </p>
              </div>
            </div>

            <div class="flex items-center gap-3 self-end md:self-center shrink-0">
              <label for="monthly-month-select" class="text-xs font-mono text-muted uppercase font-semibold">Select Month:</label>
              <select id="monthly-month-select" aria-label="Select monthly leaderboard period" class="theme-input py-2 px-3 text-xs font-mono font-bold border-amber-400/50 bg-surface text-primary rounded-xl cursor-pointer min-h-[38px] shadow-sm">
                <!-- Populated dynamically -->
              </select>
            </div>
          </div>

          <!-- Top 3 Podium Cards -->
          <div id="podium-container" class="grid grid-cols-1 md:grid-cols-3 gap-6 pt-2">
            <!-- Dynamically populated -->
          </div>

          <!-- Current User Position Banner -->
          <div id="my-standing-banner" class="theme-card p-4 bg-accent/[0.04] border-accent/30 flex items-center justify-between text-xs font-mono hidden">
            <div class="flex items-center gap-3">
              <span class="text-lg">🎯</span>
              <span id="my-standing-text" class="text-body font-medium">Calculating your position...</span>
            </div>
            <span id="my-standing-rank" class="px-2.5 py-1 rounded-lg bg-accent text-white font-bold">#--</span>
          </div>

          <!-- Complete Ranked Operative Table -->
          <div class="theme-card overflow-hidden p-0 border border-border shadow-sm">
            <div class="px-6 py-4 border-b border-border/70 flex items-center justify-between">
              <h3 id="table-registry-title" class="text-xs font-semibold uppercase tracking-wider text-primary font-mono flex items-center gap-2">
                <span class="w-2 h-2 rounded-full bg-accent inline-block"></span>
                Operative Registry & Telemetry
              </h3>
              <span class="text-[10px] font-mono text-muted uppercase">Closed Loop: 8 Operatives</span>
            </div>

            <div class="overflow-x-auto">
              <table class="w-full text-left text-sm text-primary">
                <thead class="text-[11px] uppercase tracking-wider text-muted bg-surface/50 border-b border-border font-semibold font-mono">
                  <tr>
                    <th class="px-6 py-3.5">Rank</th>
                    <th class="px-6 py-3.5">Operative</th>
                    <th class="px-6 py-3.5">Tier Status</th>
                    <th class="px-6 py-3.5 text-center">Execution</th>
                    <th class="px-6 py-3.5 text-right">Points</th>
                  </tr>
                </thead>
                <tbody id="leaderboard-tbody" class="divide-y divide-border/40">
                  <tr>
                    <td colspan="5" class="px-6 py-16 text-center text-muted data-text animate-pulse">
                      Synchronizing combat matrix...
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <!-- Weekly Achievers & Hall of Champions View -->
        <div id="weekly-achievers-view" class="hidden space-y-8">
          <!-- Dynamically populated by fetchAndRenderWeeklyAchievers() -->
        </div>

        <!-- Dev / Admin System Operations Bar -->
        <div class="flex items-center justify-between pt-6 border-t border-border/60 text-xs font-mono text-muted">
          <span>SYSTEM TIMEZONE: ASIA/KOLKATA (IST UTC+5:30)</span>
          <div class="flex items-center gap-3">
            <button id="resolve-abandoned-btn" class="px-2.5 py-1 rounded border border-border hover:border-rose-500 hover:text-rose-400 transition-colors cursor-pointer text-[10px]">
              Resolve Expired Tasks
            </button>
            <button id="generate-snapshots-btn" class="px-2.5 py-1 rounded border border-border hover:border-accent hover:text-accent transition-colors cursor-pointer text-[10px]">
              Trigger Midnight Snapshot
            </button>
          </div>
        </div>

      </main>

      <!-- Weekly Winner Celebration Modal Mount -->
      ${renderWeeklyWinnerModal()}
    </div>
  `;
}

let currentTimeframe = 'daily';
let currentSelectedMonth = '';
let countdownInterval: any = null;
let currentRemainingSeconds = 0;

export function setupLeaderboardLogic(navigateFn: (route: string) => void) {
  setupNavbarLogic(navigateFn);
  setupWeeklyWinnerModalLogic();

  // Timeframe Tab Switching
  document.querySelectorAll('.timeframe-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      document.querySelectorAll('.timeframe-btn').forEach(b => {
        b.className = 'timeframe-btn px-4 py-2 rounded-xl text-xs font-semibold text-muted hover:text-primary transition-all flex items-center gap-2 cursor-pointer';
      });
      const target = e.currentTarget as HTMLButtonElement;
      target.className = 'timeframe-btn px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-2 bg-accent text-white shadow-sm cursor-pointer';
      currentTimeframe = target.getAttribute('data-tf') || 'daily';

      const stdView = document.getElementById('standard-leaderboard-view');
      const weeklyView = document.getElementById('weekly-achievers-view');
      const fbBadge = document.getElementById('first-blood-badge');
      const monthlyBar = document.getElementById('monthly-control-bar');

      if (currentTimeframe === 'weekly_achievers') {
        if (stdView) stdView.classList.add('hidden');
        if (weeklyView) weeklyView.classList.remove('hidden');
        if (fbBadge) fbBadge.classList.add('hidden');
        if (monthlyBar) monthlyBar.classList.add('hidden');
        fetchAndRenderWeeklyAchievers();
      } else {
        if (weeklyView) weeklyView.classList.add('hidden');
        if (stdView) stdView.classList.remove('hidden');
        if (currentTimeframe === 'monthly') {
          if (monthlyBar) monthlyBar.classList.remove('hidden');
          if (fbBadge) fbBadge.classList.add('hidden');
        } else {
          if (monthlyBar) monthlyBar.classList.add('hidden');
        }
        fetchAndRenderLeaderboard();
      }
    });
  });

  // Month Selector Dropdown Change Listener
  const monthlyMonthSelect = document.getElementById('monthly-month-select') as HTMLSelectElement;
  if (monthlyMonthSelect) {
    monthlyMonthSelect.addEventListener('change', () => {
      currentSelectedMonth = monthlyMonthSelect.value;
      fetchAndRenderLeaderboard();
    });
  }

  // Admin Ops
  const snapshotBtn = document.getElementById('generate-snapshots-btn') as HTMLButtonElement;
  const abandonBtn = document.getElementById('resolve-abandoned-btn') as HTMLButtonElement;

  if (snapshotBtn) {
    snapshotBtn.addEventListener('click', async () => {
      try {
        snapshotBtn.textContent = 'Generating...';
        const res = await apiFetch('/users/snapshots/generate', { method: 'POST' });
        alert(res.message);
        fetchAndRenderLeaderboard();
      } catch (e: any) {
        alert(`Error: ${e.message}`);
      } finally {
        snapshotBtn.textContent = 'Trigger Midnight Snapshot';
      }
    });
  }

  if (abandonBtn) {
    abandonBtn.addEventListener('click', async () => {
      try {
        abandonBtn.textContent = 'Resolving...';
        const res = await apiFetch('/tasks/cron/resolve-abandoned', { method: 'POST' });
        alert(res.message);
        fetchAndRenderLeaderboard();
      } catch (e: any) {
        alert(`Error: ${e.message}`);
      } finally {
        abandonBtn.textContent = 'Resolve Expired Tasks';
      }
    });
  }

  // Real-time synchronization when party is resolved via modal or dashboard
  window.addEventListener('weekly-party-resolved', () => {
    if (currentTimeframe === 'weekly_achievers') {
      fetchAndRenderWeeklyAchievers();
    }
  });

  fetchAndRenderLeaderboard();
}

function startCountdown(seconds: number) {
  if (countdownInterval) clearInterval(countdownInterval);
  currentRemainingSeconds = seconds;

  const clockEl = document.getElementById('ticking-countdown');

  function updateClock() {
    if (!clockEl) return;
    if (currentRemainingSeconds <= 0) {
      clockEl.textContent = '00:00:00 (RESETTING)';
      return;
    }
    const h = Math.floor(currentRemainingSeconds / 3600);
    const m = Math.floor((currentRemainingSeconds % 3600) / 60);
    const s = currentRemainingSeconds % 60;
    clockEl.textContent = `${String(h).padStart(2, '0')}h ${String(m).padStart(2, '0')}m ${String(s).padStart(2, '0')}s`;
    currentRemainingSeconds--;
  }

  updateClock();
  countdownInterval = setInterval(updateClock, 1000);
}

async function fetchAndRenderLeaderboard() {
  const tbody = document.getElementById('leaderboard-tbody') as HTMLTableSectionElement;
  const podiumContainer = document.getElementById('podium-container') as HTMLDivElement;
  const kpiSquad = document.getElementById('kpi-squad-today');
  const fbBadge = document.getElementById('first-blood-badge');
  const fbName = document.getElementById('first-blood-name');
  const myBanner = document.getElementById('my-standing-banner');
  const myText = document.getElementById('my-standing-text');
  const myRankEl = document.getElementById('my-standing-rank');

  try {
    let url = `/users/leaderboard?timeframe=${currentTimeframe}`;
    if (currentTimeframe === 'monthly' && currentSelectedMonth) {
      url += `&month=${encodeURIComponent(currentSelectedMonth)}`;
    }

    const data = await apiFetch(url);
    const operatives = data.operatives || [];
    const meta = data.meta || {};

    const kpiSquadLabel = document.getElementById('kpi-squad-label');
    const tableRegistryTitle = document.getElementById('table-registry-title');
    const monthlyBar = document.getElementById('monthly-control-bar');
    const monthlySelect = document.getElementById('monthly-month-select') as HTMLSelectElement;
    const monthlyTopName = document.getElementById('monthly-top-op-name');
    const monthlyTopPts = document.getElementById('monthly-top-op-points');
    const monthlyTopDesc = document.getElementById('monthly-top-op-desc');
    const monthlyBadgeStatus = document.getElementById('monthly-badge-status');

    // Start live midnight countdown
    if (meta.seconds_until_midnight_ist) {
      startCountdown(meta.seconds_until_midnight_ist);
    }

    // Monthly-specific control bar & top operator spotlight
    if (currentTimeframe === 'monthly') {
      if (monthlyBar) monthlyBar.classList.remove('hidden');

      if (monthlySelect && meta.available_months && meta.available_months.length > 0) {
        const activeKey = currentSelectedMonth || meta.selected_month;
        monthlySelect.innerHTML = meta.available_months.map((m: any) => `
          <option value="${m.key}" ${m.key === activeKey ? 'selected' : ''}>
            ${escapeHtml(m.label)} ${m.is_current ? '(Active Month)' : '(Concluded)'}
          </option>
        `).join('');
        currentSelectedMonth = activeKey;
      }

      if (monthlyTopName) monthlyTopName.textContent = meta.top_operator_name || 'None';
      if (monthlyTopPts) monthlyTopPts.textContent = `${meta.top_operator_points || 0} pts`;
      if (monthlyBadgeStatus) {
        const isCurrent = meta.available_months?.find((m: any) => m.key === meta.selected_month)?.is_current;
        monthlyBadgeStatus.textContent = isCurrent ? 'Active Cycle' : 'Concluded';
        monthlyBadgeStatus.className = isCurrent 
          ? 'text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 font-bold' 
          : 'text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-surface text-muted border border-border';
      }
      if (monthlyTopDesc) {
        monthlyTopDesc.textContent = `Top operative crowned for ${meta.selected_month_label || 'this month'}.`;
      }

      if (kpiSquadLabel) kpiSquadLabel.textContent = `Squad Points in ${meta.selected_month_label || 'Month'}`;
      if (kpiSquad) kpiSquad.textContent = `${meta.squad_total_points_month || 0} pts`;
      if (tableRegistryTitle) {
        tableRegistryTitle.innerHTML = `<span class="w-2 h-2 rounded-full bg-accent inline-block"></span> Operative Registry // ${escapeHtml(meta.selected_month_label || 'Monthly Championship')}`;
      }
    } else {
      if (monthlyBar) monthlyBar.classList.add('hidden');
      if (kpiSquadLabel) {
        kpiSquadLabel.textContent = currentTimeframe === 'weekly' 
          ? 'Squad Points This Week' 
          : currentTimeframe === 'all_time' 
            ? 'Squad Lifetime Vault' 
            : 'Squad Points Today';
      }
      if (kpiSquad) {
        kpiSquad.textContent = `${meta.squad_total_points_today || 0} pts`;
      }
      if (tableRegistryTitle) {
        tableRegistryTitle.innerHTML = `<span class="w-2 h-2 rounded-full bg-accent inline-block"></span> Operative Registry & Telemetry // ${currentTimeframe === 'weekly' ? 'Weekly League' : currentTimeframe === 'all_time' ? 'All-Time Pantheon' : 'Daily Sprint'}`;
      }
    }

    // First Blood Display
    if (meta.first_blood_operative && currentTimeframe === 'daily') {
      if (fbBadge && fbName) {
        fbName.textContent = meta.first_blood_operative;
        fbBadge.classList.remove('hidden');
        fbBadge.classList.add('flex');
      }
    } else if (fbBadge) {
      fbBadge.classList.add('hidden');
      fbBadge.classList.remove('flex');
    }

    // Render Podium for Top 3
    if (podiumContainer && operatives.length >= 3) {
      const top1 = operatives[0];
      const top2 = operatives[1];
      const top3 = operatives[2];

      const scoreSubtitle = currentTimeframe === 'all_time' 
        ? 'Lifetime Score' 
        : currentTimeframe === 'weekly' 
          ? 'Weekly Points' 
          : currentTimeframe === 'monthly' 
            ? `${meta.selected_month_label || 'Monthly'} Points` 
            : "Today's Points";

      const top1Crown = currentTimeframe === 'monthly' ? '👑 #1 TOP OPERATOR' : '👑 #1 CHAMPION';

      const renderPodiumCard = (op: any, rank: number, crown: string, badgeBg: string, borderColor: string, heightOffset: string) => `
        <div data-rank="${rank}" class="theme-card p-6 flex flex-col items-center text-center relative overflow-hidden transition-all duration-300 hover:border-accent/60 ${heightOffset} ${borderColor}">
          <div class="text-3xl mb-1.5">${crown}</div>
          <div class="w-14 h-14 rounded-full flex items-center justify-center text-lg font-black font-mono mb-3 ${badgeBg} border">
            ${op.display_name.charAt(0).toUpperCase()}
          </div>
          
          <div class="flex items-center gap-1.5 mb-1">
            <h4 class="text-base font-bold text-primary tracking-tight">${escapeHtml(op.display_name)}</h4>
            ${op.is_me ? '<span class="text-[10px] text-accent font-mono font-bold">(You)</span>' : ''}
          </div>

          <span class="px-2 py-0.5 rounded text-[10px] font-mono text-muted border border-border uppercase tracking-wider mb-3">
            ${op.tier}
          </span>

          <div class="mt-auto w-full pt-3 border-t border-border/60">
            <div class="text-2xl font-black font-mono text-primary">${op.points}</div>
            <div class="text-[10px] font-mono text-muted uppercase mt-0.5">
              ${scoreSubtitle}
            </div>
            
            <div class="flex items-center justify-center gap-3 mt-2 text-[11px] font-mono text-muted">
              <span>${op.tasks_completed} tasks</span>
              <span>•</span>
              <span>${op.hours_logged}h logged</span>
            </div>
          </div>
        </div>
      `;

      // Order on desktop: #2 on left, #1 in center (elevated), #3 on right
      podiumContainer.innerHTML = `
        ${renderPodiumCard(top2, 2, '🥈 #2', 'bg-slate-400/10 text-slate-300 border-slate-400/30', 'border-slate-500/30', 'mt-4 md:mt-6')}
        ${renderPodiumCard(top1, 1, top1Crown, 'bg-amber-400/15 text-amber-400 border-amber-400/40 shadow-lg', 'border-amber-400/40 bg-amber-400/[0.02]', 'mt-0 scale-105 z-10')}
        ${renderPodiumCard(top3, 3, '🥉 #3', 'bg-amber-700/10 text-amber-600 border-amber-700/30', 'border-amber-700/30', 'mt-4 md:mt-8')}
      `;
    }

    // My Standing Banner
    if (myBanner && myText && myRankEl && meta.my_rank) {
      myBanner.classList.remove('hidden');
      myRankEl.textContent = `#${meta.my_rank}`;

      const timeframeLabel = currentTimeframe === 'monthly'
        ? `in ${meta.selected_month_label || 'this month'}`
        : currentTimeframe === 'weekly'
          ? 'this week'
          : currentTimeframe === 'all_time'
            ? 'all-time'
            : 'today';

      if (meta.my_rank === 1) {
        myText.innerHTML = `👑 <strong>Dominating the matrix!</strong> You are in 1st place ${timeframeLabel} with <strong>${meta.my_points} pts</strong>!`;
      } else {
        const leader = operatives[0];
        const gap = (leader?.points || 0) - (meta.my_points || 0);
        myText.innerHTML = `You are currently in <strong>#${meta.my_rank} place</strong> ${timeframeLabel} (${meta.my_points} pts). You are <strong>${gap} points behind</strong> #1 ${escapeHtml(leader?.display_name || 'Operative')}.`;
      }
    }

    // Render Full Table
    if (operatives.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="5" class="px-6 py-12 text-center text-muted font-mono">
            No operative telemetry found for this timeframe.
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = operatives.map((op: any) => {
      const isTop = op.rank === 1;
      const isTop3 = op.rank <= 3;
      
      let rankBadge = '';
      if (op.rank === 1) rankBadge = '<span class="text-amber-400 font-bold">👑 #1</span>';
      else if (op.rank === 2) rankBadge = '<span class="text-slate-300 font-bold">🥈 #2</span>';
      else if (op.rank === 3) rankBadge = '<span class="text-amber-600 font-bold">🥉 #3</span>';
      else rankBadge = `<span class="text-muted font-mono font-medium">#${op.rank}</span>`;

      return `
        <tr class="hover:bg-surface/50 transition-colors ${op.is_me ? 'bg-accent/[0.03]' : ''}">
          <!-- Rank -->
          <td class="px-6 py-4 font-mono text-sm whitespace-nowrap">
            ${rankBadge}
          </td>

          <!-- Operative -->
          <td class="px-6 py-4">
            <div class="flex items-center gap-3">
              <div class="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs font-mono ${
                isTop ? 'bg-amber-400/20 text-amber-400' : 'bg-surface border border-border text-primary'
              }">
                ${op.display_name.charAt(0).toUpperCase()}
              </div>

              <div>
                <div class="flex items-center gap-2">
                  <span class="font-bold text-primary tracking-tight">${escapeHtml(op.display_name)}</span>
                  ${op.is_me ? '<span class="text-[10px] text-accent font-mono font-bold">(You)</span>' : ''}
                </div>

                <!-- Badges -->
                <div class="flex items-center gap-2 mt-0.5">
                  ${op.first_blood && currentTimeframe === 'daily' ? `
                    <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-rose-500/10 text-rose-400 border border-rose-500/30">
                      🩸 First Blood
                    </span>
                  ` : ''}

                  ${op.is_in_progress ? `
                    <span class="text-[9px] font-mono px-1.5 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                      <span class="w-1 h-1 rounded-full bg-emerald-400 animate-ping"></span>
                      In Focus
                    </span>
                  ` : ''}

                  ${op.current_streak > 0 ? `
                    <span class="text-[9px] font-mono text-amber-400">
                      🔥 ${op.current_streak}d
                    </span>
                  ` : ''}
                </div>
              </div>
            </div>
          </td>

          <!-- Tier Status -->
          <td class="px-6 py-4 font-mono text-xs text-muted whitespace-nowrap">
            <span class="px-2.5 py-1 rounded-full border border-border bg-surface text-[10px]">
              ${op.tier}
            </span>
          </td>

          <!-- Execution Stats -->
          <td class="px-6 py-4 text-center font-mono text-xs text-muted whitespace-nowrap">
            <span class="text-primary font-bold">${op.tasks_completed}</span> tasks
            <span class="mx-1 opacity-50">•</span>
            <span>${op.hours_logged}h</span>
          </td>

          <!-- Score -->
          <td class="px-6 py-4 text-right font-mono whitespace-nowrap">
            <span class="text-base font-black ${isTop ? 'text-accent' : isTop3 ? 'text-primary' : 'text-muted'}">
              +${op.points}
            </span>
            <span class="text-[10px] text-muted ml-0.5">pts</span>
          </td>
        </tr>
      `;
    }).join('');

  } catch (err: any) {
    tbody.innerHTML = `
      <tr>
        <td colspan="5" class="px-6 py-12 text-center text-rose-500 bg-rose-500/5 font-mono text-xs">
          Telemetry Error: ${err.message}
        </td>
      </tr>
    `;
  }
}

async function fetchAndRenderWeeklyAchievers() {
  const container = document.getElementById('weekly-achievers-view');
  if (!container) return;

  container.innerHTML = `
    <div class="theme-card p-12 text-center text-muted font-mono animate-pulse">
      Retrieving weekly achievers and party mandate telemetry...
    </div>
  `;

  try {
    const data = await getWeeklyAchievers();
    const latest = data.latest_completed_week;
    const preview = data.current_week_preview;
    const pastWeeks = (data.past_weeks || []).filter(w => w.winner && w.winner.points > 0);
    const isSunday = data.is_sunday_night;

    const hasValidLatest = Boolean(latest && latest.is_completed && latest.winner && latest.winner.points > 0);
    const hasValidPreview = Boolean(preview && preview.winner && preview.winner.points > 0);

    const activeOrLatest = hasValidLatest ? latest : (hasValidPreview ? preview : null);
    const winner = activeOrLatest?.winner;
    const activeDutyRanks = (activeOrLatest?.rankings || []).filter(r => r.party_duty).map(r => r.rank);
    const activeTotalOps = (activeOrLatest?.rankings || []).length || 8;
    const ar1 = activeDutyRanks[0] ?? Math.max(1, activeTotalOps - 1);
    const ar2 = activeDutyRanks[1] ?? activeTotalOps;
    const s1 = activeOrLatest?.party_sponsors?.[0] || `Rank ${ar1}`;
    const s2 = activeOrLatest?.party_sponsors?.[1] || `Rank ${ar2}`;
    const isCompleted = activeOrLatest?.is_completed || false;
    const isResolved = Boolean(activeOrLatest?.party_resolved);

    // Permission check: only the weekly champion can confirm receipt!
    const canResolveHero = Boolean(isCompleted && !isResolved && winner?.is_me);

    let heroHtml = '';
    if (activeOrLatest && winner) {
      heroHtml = `
        <div class="relative overflow-hidden rounded-3xl p-6 md:p-8 bg-gradient-to-br from-amber-400/[0.08] via-surface to-orange-500/[0.05] border border-amber-400/30 shadow-lg">
          
          <div class="flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-border/60">
            <div>
              <div class="inline-flex items-center gap-2 px-3 py-1 rounded-full ${isResolved ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' : isCompleted ? 'bg-amber-400/20 text-amber-400 border-amber-400/30' : 'bg-orange-500/20 text-orange-300 border-orange-500/30'} text-[11px] font-mono font-bold uppercase tracking-wider mb-2">
                <span>${isResolved ? '👑 REIGNING CHAMPION • PARTY MANDATE FULFILLED ✅' : isCompleted ? '👑 REIGNING WEEKLY CHAMPION' : isSunday ? '⚡ SUNDAY SPRINT FINALE (FREEZES AT 12:00 AM)' : '🔥 LIVE SPRINT PROJECTION'}</span>
              </div>
              <h3 class="text-3xl md:text-4xl font-extrabold text-primary tracking-tight">
                ${escapeHtml(winner.display_name)}
              </h3>
              <p class="text-xs text-muted font-mono mt-1">
                ${escapeHtml(activeOrLatest.week_label)} • ${winner.points} pts scored • ${winner.tasks_completed} tasks • ${winner.hours_logged}h logged
                ${!isCompleted ? ' • <span class="text-amber-400 font-bold">Live Standings</span>' : ''}
              </p>
            </div>

            <div class="flex items-center gap-3">
              <button id="view-celebration-popup-btn" class="btn-primary py-2.5 px-5 text-xs font-bold flex items-center gap-2 shadow-md hover:shadow-amber-400/20 cursor-pointer">
                <span>🎉</span> ${isResolved ? 'View Victory Debrief' : isCompleted ? 'View Party Mandate Popup' : 'Preview Party Mandate'}
              </button>
            </div>
          </div>

          <!-- Paneer Patties Party Callout Box -->
          ${isResolved ? `
            <div class="mt-6 p-4 md:p-5 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                <span class="text-3xl md:text-4xl select-none">✅</span>
                <div>
                  <h4 class="text-xs font-black uppercase tracking-wider text-emerald-400 font-mono flex items-center gap-1.5">
                    <span>PANEER PATTIES PARTY MANDATE FULFILLED</span>
                  </h4>
                  <p class="text-xs text-body font-medium mt-0.5 leading-relaxed">
                    Champion <strong>${escapeHtml(winner.display_name)}</strong> confirmed receiving the Paneer Patties Party from <strong>${escapeHtml(s1)} & ${escapeHtml(s2)}</strong>! The mandate was fully honored and archived. 🎉
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-2 font-mono text-[11px] px-3 py-1.5 rounded-xl bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 font-bold whitespace-nowrap self-start sm:self-auto">
                <span>✅ Honored by ${escapeHtml(s1)} & ${escapeHtml(s2)}</span>
              </div>
            </div>
          ` : `
            <div class="mt-6 p-4 md:p-5 rounded-2xl bg-orange-500/10 border border-orange-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div class="flex items-center gap-3.5">
                <span class="text-3xl md:text-4xl select-none">🍔</span>
                <div>
                  <h4 class="text-xs font-black uppercase tracking-wider text-orange-400 font-mono flex items-center gap-1.5">
                    <span>PANEER PATTIES PARTY MANDATE</span>
                  </h4>
                  <p class="text-xs text-body font-medium mt-0.5 leading-relaxed">
                    ${isCompleted 
                      ? `Rank ${ar1} (<strong>${escapeHtml(s1)}</strong>) & Rank ${ar2} (<strong>${escapeHtml(s2)}</strong>) MUST sponsor a celebratory Paneer Patties Party for champion <strong>${escapeHtml(winner.display_name)}</strong>!`
                      : `<strong>Sunday Freeze Warning:</strong> Operatives who finish at #${ar1} (currently <strong>${escapeHtml(s1)}</strong>) & #${ar2} (currently <strong>${escapeHtml(s2)}</strong>) at midnight will owe <strong>${escapeHtml(winner.display_name)}</strong> a Paneer Patties Party!`
                    }
                  </p>
                </div>
              </div>
              <div class="flex items-center gap-2 self-start sm:self-auto flex-wrap">
                ${canResolveHero ? `
                  <button id="leaderboard-hero-claim-btn" class="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-mono text-xs font-bold shadow-md shadow-emerald-500/20 border border-emerald-400 transition-all cursor-pointer flex items-center gap-1.5 active:scale-95">
                    <span>🍔</span>
                    <span>I Got the Party!</span>
                  </button>
                ` : ''}
                <div class="flex items-center gap-2 font-mono text-[11px] px-3 py-1.5 rounded-xl bg-orange-500/20 text-orange-300 border border-orange-500/30 font-bold whitespace-nowrap">
                  <span>${isCompleted ? '💸 Mandate on' : '⚠️ On Hot Seat:'} ${escapeHtml(s1)} & ${escapeHtml(s2)}</span>
                </div>
              </div>
            </div>
          `}

          <!-- Standings Accordion -->
          <div class="mt-6">
            <div class="text-[11px] font-mono text-muted uppercase mb-2 font-semibold">
              ${escapeHtml(activeOrLatest.week_label)} Squad Standings ${!isCompleted ? '(Live)' : ''}:
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              ${activeOrLatest.rankings.map(r => {
                const isResolvedDuty = isResolved && r.party_duty;
                const borderClass = r.rank === 1 
                  ? 'border-amber-400/50 bg-amber-400/[0.04]' 
                  : isResolvedDuty
                    ? 'border-emerald-500/40 bg-emerald-500/[0.03]'
                    : r.party_duty 
                      ? 'border-orange-500/40 bg-orange-500/[0.03]' 
                      : 'border-border bg-surface';
                const icon = r.rank === 1 
                  ? '👑 #1' 
                  : isResolvedDuty 
                    ? `✅ #${r.rank}` 
                    : r.party_duty 
                      ? `🍔 #${r.rank}` 
                      : `#${r.rank}`;
                const iconColor = r.rank === 1 
                  ? 'text-amber-400' 
                  : isResolvedDuty 
                    ? 'text-emerald-400' 
                    : r.party_duty 
                      ? 'text-orange-400' 
                      : 'text-muted';
                const dutyStatus = r.rank === 1 
                  ? (isResolved ? 'Party Enjoyed 🍔' : 'Free Patties') 
                  : r.party_duty 
                    ? (isResolved ? 'Party Delivered ✅' : (isCompleted ? '💸 Sponsoring Party' : '⚠️ Hot Seat')) 
                    : 'Safe';
                const dutyColor = r.rank === 1 
                  ? 'text-amber-400 font-bold' 
                  : isResolvedDuty 
                    ? 'text-emerald-400 font-bold' 
                    : r.party_duty 
                      ? 'text-orange-400 font-bold animate-pulse' 
                      : 'text-muted';

                return `
                  <div class="p-3.5 rounded-xl border ${borderClass} flex flex-col justify-between">
                    <div class="flex items-center justify-between text-xs mb-1.5">
                      <span class="font-mono font-bold ${iconColor}">
                        ${icon}
                      </span>
                      <span class="font-mono font-bold text-primary">${r.points} pts</span>
                    </div>
                    <div class="font-bold text-sm text-primary truncate">${escapeHtml(r.display_name)}</div>
                    <div class="mt-2 text-[10px] font-mono ${dutyColor}">
                      ${dutyStatus}
                    </div>
                  </div>
                `;
              }).join('')}
            </div>
          </div>

        </div>
      `;
    }

    // Historical Archive Cards (Strictly filter out zero-point weeks or weeks without champions)
    const weeksToDisplay = pastWeeks.filter(w => w.winner && w.winner.points > 0);

    const archiveHtml = `
      <div class="theme-card p-6 border border-border">
        <div class="flex items-center justify-between pb-4 border-b border-border/70 mb-5">
          <div>
            <h3 class="text-xs font-semibold uppercase tracking-wider text-primary font-mono flex items-center gap-2">
              <span class="w-2 h-2 rounded-full bg-accent inline-block"></span>
              Weekly Champions Archive
            </h3>
            <p class="text-[11px] text-muted mt-0.5">Historical records of weekly winners, party duty assignments, and fulfillment telemetry.</p>
          </div>
          <span class="text-[10px] font-mono text-muted uppercase">Closed Loop: 8 Operatives</span>
        </div>

        <div class="space-y-4">
          ${weeksToDisplay.length === 0 ? `
            <div class="py-8 text-center text-muted font-mono text-xs bg-surface/30 rounded-xl border border-border/40">
              No previous weeks archived yet. The current week concludes and archives tonight after 12:00 AM (midnight IST).
            </div>
          ` : weeksToDisplay.map((w, idx) => {
            const canResolvePast = Boolean(w.is_completed && !w.party_resolved && w.winner?.is_me);
            return `
              <div class="p-4 rounded-2xl bg-surface/60 border border-border/80 hover:border-accent/40 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div class="flex items-start gap-4">
                  <div class="w-12 h-12 rounded-2xl bg-amber-400/10 border border-amber-400/30 text-amber-400 flex items-center justify-center text-xl font-bold font-mono shrink-0">
                    ${idx === 0 ? '👑' : '🏆'}
                  </div>
                  <div>
                    <div class="flex items-center gap-2 flex-wrap">
                      <h4 class="text-sm font-bold text-primary">${escapeHtml(w.week_label)}</h4>
                      <span class="px-2 py-0.5 rounded text-[10px] font-mono ${w.is_completed ? 'bg-accent/10 text-accent' : 'bg-amber-400/15 text-amber-400'} font-semibold">
                        ${w.is_completed ? 'Concluded' : 'Active Cycle'}
                      </span>
                      ${w.party_resolved ? `
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold flex items-center gap-1">
                          <span>✅</span> Party Fulfilled
                        </span>
                      ` : (w.is_completed ? `
                        <span class="px-2 py-0.5 rounded text-[10px] font-mono bg-orange-500/20 text-orange-400 border border-orange-500/40 font-bold animate-pulse flex items-center gap-1">
                          <span>🍔</span> Party Duty Pending
                        </span>
                      ` : '')}
                    </div>
                    <p class="text-xs text-body mt-1">
                      Champion: <strong class="text-amber-400 font-bold">${escapeHtml(w.winner?.display_name || 'Operative')}</strong> with <strong>${w.winner?.points || 0} pts</strong> (${w.winner?.tasks_completed || 0} tasks, ${w.winner?.hours_logged || 0}h logged)
                    </p>
                    <p class="text-[11px] font-mono ${w.party_resolved ? 'text-emerald-400' : 'text-orange-400'} mt-0.5 flex items-center gap-1.5 flex-wrap">
                      <span>🍔</span>
                      <span>Party Duty: <strong>${escapeHtml(w.party_sponsors.join(' & ') || 'Bottom 2 Ranks')}</strong></span>
                      ${w.party_resolved 
                        ? '<span class="text-emerald-400 font-bold">• Delivered & Confirmed 🎉</span>' 
                        : '<span class="text-orange-400 font-semibold">• Pending Delivery</span>'}
                    </p>
                  </div>
                </div>

                <div class="flex items-center gap-2 self-end md:self-center flex-wrap">
                  ${canResolvePast ? `
                    <button class="archive-claim-party-btn px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-mono font-bold border border-emerald-400/40 shadow-sm transition-colors cursor-pointer flex items-center gap-1.5 active:scale-95" data-week-id="${escapeHtml(w.week_id)}" data-sponsors="${escapeHtml(w.party_sponsors.join(' & '))}">
                      <span>🍔</span> I Got the Party!
                    </button>
                  ` : ''}
                  <button class="view-week-detail-btn px-3.5 py-2 rounded-xl border border-border hover:border-accent hover:text-accent text-xs font-mono text-primary transition-colors cursor-pointer" data-week-id="${escapeHtml(w.week_id)}">
                    🎉 Launch Debrief
                  </button>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>
    `;

    container.innerHTML = `
      <div class="space-y-8">
        ${heroHtml}
        ${archiveHtml}
      </div>
    `;

    // Hook up view celebration button
    const celebrationBtn = document.getElementById('view-celebration-popup-btn');
    if (celebrationBtn && activeOrLatest) {
      celebrationBtn.onclick = () => openWeeklyWinnerModal(activeOrLatest);
    }

    // Hook up hero claim button if visible
    const heroClaimBtn = document.getElementById('leaderboard-hero-claim-btn');
    if (heroClaimBtn && activeOrLatest) {
      heroClaimBtn.onclick = async () => {
        const confirmed = window.confirm(`Confirm that you received your Paneer Patties Party from ${s1} & ${s2}?\n\nThis will fulfill the mandate across the squad and archive it.`);
        if (!confirmed) return;

        heroClaimBtn.setAttribute('disabled', 'true');
        heroClaimBtn.innerHTML = '<span>⏳</span><span>Confirming...</span>';

        try {
          await resolveWeeklyParty(activeOrLatest.week_id);
          showNotification('🎉 Mandate fulfilled! Paneer Patties Party marked as received.', 'success');
          window.dispatchEvent(new CustomEvent('weekly-party-resolved', { detail: { week_id: activeOrLatest.week_id } }));
          await fetchAndRenderWeeklyAchievers();
        } catch (err: any) {
          heroClaimBtn.removeAttribute('disabled');
          heroClaimBtn.innerHTML = '<span>🍔</span><span>I Got the Party!</span>';
          showNotification(err.message || 'Failed to resolve party mandate', 'error');
        }
      };
    }

    // Hook up past weeks claim buttons in archive
    document.querySelectorAll('.archive-claim-party-btn').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        const target = e.currentTarget as HTMLButtonElement;
        const weekId = target.getAttribute('data-week-id');
        const sponsors = target.getAttribute('data-sponsors') || 'Bottom 2 Ranks';
        if (!weekId) return;

        const confirmed = window.confirm(`Confirm that you received your Paneer Patties Party from ${sponsors}?\n\nThis will fulfill the mandate across the squad and archive it.`);
        if (!confirmed) return;

        target.setAttribute('disabled', 'true');
        target.innerHTML = '<span>⏳</span><span>Confirming...</span>';

        try {
          await resolveWeeklyParty(weekId);
          showNotification('🎉 Mandate fulfilled! Paneer Patties Party marked as received.', 'success');
          window.dispatchEvent(new CustomEvent('weekly-party-resolved', { detail: { week_id: weekId } }));
          await fetchAndRenderWeeklyAchievers();
        } catch (err: any) {
          target.removeAttribute('disabled');
          target.innerHTML = '<span>🍔</span><span>I Got the Party!</span>';
          showNotification(err.message || 'Failed to resolve party mandate', 'error');
        }
      });
    });

    // Hook up detail buttons in archive
    document.querySelectorAll('.view-week-detail-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const weekId = (e.currentTarget as HTMLElement).getAttribute('data-week-id');
        const found = weeksToDisplay.find(w => w.week_id === weekId);
        if (found) {
          openWeeklyWinnerModal(found);
        }
      });
    });

  } catch (err: any) {
    container.innerHTML = `
      <div class="theme-card p-8 text-center text-rose-500 font-mono text-xs">
        Failed to load weekly achievers: ${escapeHtml(err.message)}
      </div>
    `;
  }
}

