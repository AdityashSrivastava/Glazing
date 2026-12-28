import { supabase } from '../supabase';
import { apiFetch, getGymStatus, checkinGym, uncheckGym, getWeeklyAchievers, resolveWeeklyParty, getVerdictsFeed, acknowledgeVerdict, type VerdictItem } from '../api';
import { renderCompleteModal, openCompleteTaskModal, setupCompleteModalLogic } from './components/complete_modal';
import { renderWeeklyWinnerModal, setupWeeklyWinnerModalLogic, openWeeklyWinnerModal } from './components/weekly_winner_modal';
import { renderGymModal, setupGymModalLogic, openGymModal } from './components/gym_modal';
import { renderNavbar, setupNavbarLogic, showNotification } from './components/navbar';
import { openReportModal } from './components/report_modal';
import { isMidtermFreezeActive, openMidtermModal } from './components/midterm_modal';
import { escapeHtml, safeUrl } from '../utils';

interface Task {
  id: string;
  user_id: string;
  user_name: string;
  goal_id?: string | null;
  goal_title?: string | null;
  category?: string | null;
  title: string;
  is_private: boolean;
  estimated_hours: number;
  actual_hours?: number | null;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'ABANDONED';
  proof_url?: string | null;
  points_earned: number;
  active_bounties_count?: number;
  total_bounty_points?: number;
  bounty_issuers?: string[];
  is_sniper?: boolean;
  is_first_blood?: boolean;
  is_proof_verified?: boolean;
  proof_feedback?: string | null;
  tracked_timer_minutes?: number;
  tracked_timer_hours?: number;
  completed_at?: string | null;
  created_at: string;
  updated_at: string;
}

interface FeedStats {
  active_in_progress_count: number;
  active_operatives_count: number;
  completed_today_count: number;
  hours_logged_today: number;
  points_scored_today: number;
  open_bounties_count: number;
  open_bounty_points: number;
}

// Cache Helpers
function getCachedStats(): FeedStats | null {
  try {
    const raw = sessionStorage.getItem('glazing_cached_pulse_stats');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function getCachedFeed(): Task[] | null {
  try {
    const raw = sessionStorage.getItem('glazing_cached_task_feed');
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

// State
let allTasks: Task[] = [];
let allGoals: any[] = [];
let squadVerdicts: VerdictItem[] = [];
let currentFilterStatus: 'ALL' | 'IN_PROGRESS' | 'COMPLETED' | 'BOUNTY' = 'ALL';
let currentFilterOperative = 'ALL';
let currentFilterGoal = 'ALL';
let searchQuery = '';
let currentUserId = '';
let myTotalPoints = 0;

export function renderDashboard(): string {
  const cachedStats = getCachedStats();
  const activeVal = cachedStats ? `${cachedStats.active_operatives_count} Active` : `<span class="inline-block w-8 h-6 bg-white/10 dark:bg-zinc-800 rounded animate-pulse"></span>`;
  const hoursVal = cachedStats ? `${cachedStats.hours_logged_today}h` : `<span class="inline-block w-12 h-6 bg-white/10 dark:bg-zinc-800 rounded animate-pulse"></span>`;
  const pointsVal = cachedStats ? `${cachedStats.points_scored_today} pts` : `<span class="inline-block w-14 h-6 bg-white/10 dark:bg-zinc-800 rounded animate-pulse"></span>`;
  const completedCountVal = cachedStats ? `${cachedStats.completed_today_count} tasks finalized today` : `Syncing squad activity...`;
  const bountyPoolVal = cachedStats ? `${cachedStats.open_bounty_points} pts` : `<span class="inline-block w-14 h-6 bg-white/10 dark:bg-zinc-800 rounded animate-pulse"></span>`;
  const bountiesCountVal = cachedStats ? `${cachedStats.open_bounties_count} active challenge contracts` : `Checking challenge pool...`;

  return `
    <div class="min-h-screen ios-canvas flex flex-col selection:bg-sky-500/30 selection:text-sky-100">
      ${renderNavbar('dashboard')}

      <!-- Main Feed Container -->
      <main class="flex-1 w-full max-w-[1260px] mx-auto px-4 sm:px-6 lg:px-8 py-5 page-fade-in">
        
        <!-- Compact Single-Row Widget Strip: 4 KPIs + Gym Side Check + Initialize Task -->
        <div class="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3 mb-4">
          <!-- In Focus -->
          <div class="ios-glass ios-glass-hover px-4 py-3 flex flex-col justify-between min-h-[82px]">
            <div class="flex items-center justify-between text-body">
              <span class="text-[10px] font-mono uppercase font-semibold tracking-wider opacity-75">In Focus</span>
              <span class="w-2 h-2 rounded-full bg-[#6c96a8] shadow-[0_0_8px_rgba(108,150,168,0.7)] motion-reduce:animate-none animate-pulse"></span>
            </div>
            <div>
              <div id="stat-active-in-field" class="text-xl font-bold font-mono tabular-nums text-primary tracking-tight leading-tight">${activeVal}</div>
              <p class="text-[10px] text-body opacity-70 truncate mt-0.5">Active now</p>
            </div>
          </div>

          <!-- Hours Today -->
          <div class="ios-glass ios-glass-hover px-4 py-3 flex flex-col justify-between min-h-[82px]">
            <div class="flex items-center justify-between text-body">
              <span class="text-[10px] font-mono uppercase font-semibold tracking-wider opacity-75">Hours Today</span>
              <svg class="w-3.5 h-3.5 text-[#6c96a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <div>
              <div id="stat-hours-today" class="text-xl font-bold font-mono tabular-nums text-primary tracking-tight leading-tight">${hoursVal}</div>
              <p class="text-[10px] text-body opacity-70 truncate mt-0.5">IST logged</p>
            </div>
          </div>

          <!-- Squad Points -->
          <div class="ios-glass ios-glass-hover px-4 py-3 flex flex-col justify-between min-h-[82px]">
            <div class="flex items-center justify-between text-body">
              <span class="text-[10px] font-mono uppercase font-semibold tracking-wider opacity-75">Squad Points</span>
              <svg class="w-3.5 h-3.5 text-[#8da249]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
            </div>
            <div>
              <div id="stat-points-today" class="text-xl font-bold font-mono tabular-nums text-primary tracking-tight leading-tight">${pointsVal}</div>
              <p class="text-[10px] text-body opacity-70 truncate mt-0.5" id="stat-completed-count">${completedCountVal}</p>
            </div>
          </div>

          <!-- Bounty Pool -->
          <div class="ios-glass ios-glass-hover px-4 py-3 flex flex-col justify-between min-h-[82px]">
            <div class="flex items-center justify-between text-body">
              <span class="text-[10px] font-mono uppercase font-semibold tracking-wider opacity-75">Bounty Pool</span>
              <svg class="w-3.5 h-3.5 text-[#f89254]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-width="1.8"/><circle cx="12" cy="12" r="3" stroke-width="1.8"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 3v3m0 12v3M3 12h3m12 0h3"/></svg>
            </div>
            <div>
              <div id="stat-bounty-pool" class="text-xl font-bold font-mono tabular-nums text-[#f89254] tracking-tight leading-tight">${bountyPoolVal}</div>
              <p class="text-[10px] text-body opacity-70 truncate mt-0.5" id="stat-bounties-count">${bountiesCountVal}</p>
            </div>
          </div>

          <!-- Standout Daily Gym Side-Checkbox Widget (with custom SVG emblem) -->
          <div class="ios-glass gym-widget-glass px-3.5 py-2.5 flex flex-col justify-between min-h-[82px] relative overflow-hidden">
            <!-- Decorative background dumbbell silhouette SVG -->
            <svg class="absolute -right-2 -bottom-2 w-16 h-16 text-[#3e4f1b]/[0.12] dark:text-[#d4e0a8]/[0.1] pointer-events-none" viewBox="0 0 64 64" fill="currentColor" aria-hidden="true">
              <rect x="6" y="20" width="8" height="24" rx="3" />
              <rect x="15" y="14" width="6" height="36" rx="3" />
              <rect x="21" y="28" width="22" height="8" rx="3" />
              <rect x="43" y="14" width="6" height="36" rx="3" />
              <rect x="50" y="20" width="8" height="24" rx="3" />
            </svg>

            <div class="flex items-center justify-between gap-1.5 relative z-10">
              <div class="flex items-center gap-1.5 min-w-0">
                <span class="w-5 h-5 rounded-md bg-[#748838]/25 dark:bg-[#8da249]/35 border border-[#5a6c27]/30 dark:border-[#fbe1b5]/30 flex items-center justify-center shrink-0">
                  <svg class="w-3.5 h-3.5 text-[#3e4f1b] dark:text-[#fbe1b5]" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                    <path d="M6.5 6.5v11M17.5 6.5v11M3 9v6M21 9v6M6.5 12h11"/>
                  </svg>
                </span>
                <span class="text-[10px] font-mono uppercase font-bold tracking-wider text-[#2f3d14] dark:text-[#fbe1b5] truncate">Gym</span>
              </div>
              <span id="gym-streak-badge" class="hidden text-[9px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-[#748838]/25 dark:bg-[#8da249]/40 text-[#2f3d14] dark:text-[#fbe1b5] border border-[#5a6c27]/35 dark:border-[#fbe1b5]/30 shrink-0">0d</span>
            </div>

            <div class="flex items-center justify-between gap-2 mt-1.5 relative z-10">
              <div id="gym-checked-view" class="hidden w-full flex items-center justify-between gap-2 text-[#3e4f1b] dark:text-[#e6f0be] text-xs font-bold font-mono min-w-0">
                <button
                  id="gym-uncheck-btn"
                  type="button"
                  title="Uncheck today's gym and remove +5 pts"
                  aria-label="Uncheck today's gym"
                  class="flex items-center gap-1.5 min-w-0 py-1.5 px-2.5 rounded-xl bg-[#8da249]/25 hover:bg-[#f89254]/25 border border-[#8da249]/45 hover:border-[#f89254]/50 transition-all cursor-pointer active:scale-95 w-full justify-between"
                >
                  <span class="flex items-center gap-1.5 min-w-0">
                    <span class="w-4 h-4 rounded-md bg-[#8da249] text-[#121d24] flex items-center justify-center shrink-0 shadow-[0_0_8px_rgba(141,162,73,0.5)]">
                      <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"/></svg>
                    </span>
                    <span id="gym-checked-text" class="truncate text-[11px] whitespace-nowrap">Done +5</span>
                  </span>
                  <span class="text-xs opacity-75 shrink-0 font-mono leading-none">&times;</span>
                </button>
              </div>
              <button
                id="gym-checkin-btn"
                type="button"
                class="w-full flex items-center justify-between gap-2 py-1.5 px-2.5 rounded-xl bg-[#8da249] hover:bg-[#9db552] text-[#121d24] text-[11px] font-bold shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_4px_14px_rgba(141,162,73,0.35)] transition-all active:scale-95 cursor-pointer"
                title="Check in for daily gym (+5 pts)"
              >
                <span class="flex items-center gap-1.5 truncate">
                  <span class="w-3.5 h-3.5 rounded border-2 border-[#121d24]/60 inline-block shrink-0"></span>
                  <span class="truncate">Check in</span>
                </span>
                <span class="font-mono text-[10px] font-black shrink-0">+5</span>
              </button>
            </div>
            <p id="gym-status-desc" class="sr-only">Hit the gym today? Check in to claim +5 pts.</p>
          </div>

          <!-- Initialize Task Action Widget -->
          <button
            id="open-create-task-btn"
            type="button"
            class="ios-glass ios-glass-hover px-4 py-3 flex flex-col justify-between min-h-[82px] text-left cursor-pointer border-[#6c96a8]/35 bg-gradient-to-br from-[#6c96a8]/22 to-[#2e434f]/40 hover:from-[#6c96a8]/32 hover:to-[#2e434f]/50"
          >
            <div class="flex items-center justify-between w-full">
              <span class="text-[10px] font-mono uppercase font-semibold tracking-wider text-[#2e434f]/80 dark:text-[#fbe1b5]/80">New Action</span>
              <span class="w-5 h-5 rounded-full bg-[#6c96a8]/30 dark:bg-[#6c96a8]/35 border border-[#2e434f]/25 dark:border-[#fbe1b5]/25 flex items-center justify-center text-[#1f2e37] dark:text-[#fbe1b5]">
                <svg class="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"/></svg>
              </span>
            </div>
            <div>
              <div class="text-sm font-bold text-primary tracking-tight leading-tight">Initialize Task</div>
              <p class="text-[10px] text-body opacity-75 truncate mt-0.5">Log a directive</p>
            </div>
          </button>
        </div>

        <!-- Weekly Achiever & Paneer Patties Party Protocol Banner -->
        <div id="dashboard-party-banner" class="hidden mb-4 ios-glass ios-glass-tint-amber px-4 py-3 sm:px-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div class="flex items-center gap-3.5">
            <div class="w-9 h-9 rounded-xl bg-[#f89254]/20 border border-[#f89254]/35 flex items-center justify-center flex-shrink-0 select-none">
              <svg class="w-4 h-4 text-[#f89254]" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z"/></svg>
            </div>
            <div>
              <div class="flex items-center flex-wrap gap-2">
                <h3 id="dashboard-party-title" class="text-xs font-semibold text-[#7c3d12] dark:text-[#fbe1b5] tracking-tight">Paneer Patties Party Protocol</h3>
                <span id="dashboard-party-badge" class="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#f89254]/20 text-[#7c3d12] dark:text-[#fbe1b5] border border-[#c85d1f]/30 dark:border-[#f89254]/35">
                  Weekly Mandate
                </span>
              </div>
              <p id="dashboard-party-desc" class="text-xs text-body mt-0.5 leading-relaxed">
                Loading weekly mandate...
              </p>
            </div>
          </div>
          <div class="flex items-center gap-2 self-start sm:self-auto flex-wrap">
            <button id="dashboard-claim-party-btn" class="hidden px-3.5 py-1.5 rounded-full bg-[#8da249] hover:bg-[#9bb152] text-[#121d24] font-semibold text-xs transition-all cursor-pointer items-center gap-1.5 active:scale-95">
              <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg>
              <span>I Got the Party!</span>
            </button>
            <button id="dashboard-open-party-modal-btn" class="px-3.5 py-1.5 rounded-full bg-[#f89254]/20 hover:bg-[#f89254]/30 text-[#7c3d12] dark:text-[#fbe1b5] font-medium text-xs border border-[#c85d1f]/30 dark:border-[#f89254]/35 transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5">
              <span>View Debrief</span>
            </button>
          </div>
        </div>

        <!-- Compact Single-Row Search & Filter Glass Bar -->
        <div class="ios-glass px-3.5 py-2.5 mb-4">
          <div class="flex flex-col xl:flex-row xl:items-center gap-2.5">
            <!-- Search Input -->
            <div class="relative flex-1 min-w-[200px]">
              <label for="feed-search-input" class="sr-only">Search tasks</label>
              <span class="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-body/70">
                <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
              </span>
              <input 
                type="text" 
                id="feed-search-input" 
                aria-label="Search tasks by title, operative, or objective"
                placeholder="Search tasks, operatives, or goals..." 
                class="ios-input pl-9 pr-8 w-full !h-[36px] !text-xs"
              />
              <button id="clear-search-btn" aria-label="Clear search query" class="absolute inset-y-0 right-0 pr-2.5 flex items-center justify-center text-body hover:text-primary hidden min-w-[28px] min-h-[36px]">
                &times;
              </button>
            </div>

            <!-- iOS Segmented Status Tabs -->
            <div class="ios-segmented flex items-center gap-0.5 overflow-x-auto !p-[3px] shrink-0" id="status-filter-tabs">
              <button data-status="ALL" class="status-tab-btn ios-pill-active px-3 py-1 rounded-[10px] text-[11px] font-semibold transition-all min-h-[30px] flex items-center whitespace-nowrap cursor-pointer">
                All <span id="count-badge-all" class="ml-1 opacity-80 text-[10px] font-mono">(0)</span>
              </button>
              <button data-status="IN_PROGRESS" class="status-tab-btn px-3 py-1 rounded-[10px] text-[11px] font-medium text-body hover:text-primary transition-all min-h-[30px] flex items-center gap-1 whitespace-nowrap cursor-pointer">
                <span>Focus</span> <span id="count-badge-inprogress" class="opacity-70 text-[10px] font-mono">(0)</span>
              </button>
              <button data-status="COMPLETED" class="status-tab-btn px-3 py-1 rounded-[10px] text-[11px] font-medium text-body hover:text-primary transition-all min-h-[30px] flex items-center gap-1 whitespace-nowrap cursor-pointer">
                <span>Done</span> <span id="count-badge-completed" class="opacity-70 text-[10px] font-mono">(0)</span>
              </button>
              <button data-status="BOUNTY" class="status-tab-btn px-3 py-1 rounded-[10px] text-[11px] font-medium text-body hover:text-primary transition-all min-h-[30px] flex items-center gap-1 whitespace-nowrap cursor-pointer">
                <span>Bounty</span> <span id="count-badge-bounty" class="opacity-70 text-[10px] font-mono">(0)</span>
              </button>
            </div>

            <!-- Inline Dropdowns & Count -->
            <div class="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
              <select id="filter-operative-select" aria-label="Filter by operative" class="ios-input py-0 px-2.5 text-[11px] font-medium w-[142px] !h-[36px] cursor-pointer">
                <option value="ALL">All Operatives</option>
                <option value="Adityash">Adityash</option>
                <option value="Manas">Manas</option>
                <option value="Shivansh">Shivansh</option>
                <option value="Praveen">Praveen</option>
                <option value="Harshit">Harshit</option>
                <option value="Harsh">Harsh</option>
                <option value="Vishal">Vishal</option>
                <option value="Aditya">Aditya</option>
              </select>

              <select id="filter-goal-select" aria-label="Filter by objective" class="ios-input py-0 px-2.5 text-[11px] font-medium w-[148px] !h-[36px] cursor-pointer">
                <option value="ALL">All Objectives</option>
              </select>

              <span id="feed-results-count" class="text-body/70 font-mono text-[10px] tabular-nums whitespace-nowrap px-1 hidden sm:inline">0</span>
              <button id="reset-filters-btn" class="text-[#6c96a8] hover:underline text-[11px] font-medium hidden whitespace-nowrap cursor-pointer">
                Reset
              </button>
            </div>
          </div>
        </div>
        
        <!-- Live Stream List Container -->
        <div id="feed-container" class="space-y-3">
          <div class="ios-glass text-center py-14 animate-pulse">
            <span class="font-mono text-xs text-body">Establishing secure telemetry uplink to squad feed...</span>
          </div>
        </div>

      </main>

      <!-- Modals -->
      ${renderCompleteModal()}
      ${renderWeeklyWinnerModal()}
      ${renderGymModal()}
      
      <!-- Inline Quick Bounty Staking Modal -->
      <div id="quick-bounty-modal" class="fixed inset-0 bg-bg/80 backdrop-blur-sm z-50 hidden flex items-center justify-center p-4 transition-opacity duration-200">
        <div class="theme-card w-full max-w-md relative animate-in fade-in zoom-in-95 duration-200 border-yellow-500/40">
          <div class="flex justify-between items-center mb-5 pb-4 border-b border-border">
            <div>
              <h2 class="text-sm font-bold tracking-wider text-yellow-500 uppercase flex items-center gap-2">
                <svg class="w-4 h-4 text-yellow-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v3m0 12v3M3 12h3m12 0h3"/></svg>
                <span>Stake Bounty Escrow</span>
              </h2>
              <p id="bounty-modal-task-title" class="text-xs text-muted truncate max-w-[280px] mt-0.5">Task title</p>
            </div>
            <button id="close-quick-bounty-btn" aria-label="Close bounty modal" class="text-muted hover:text-primary transition-colors text-lg leading-none min-w-[32px] min-h-[32px] flex items-center justify-center">&times;</button>
          </div>

          <form id="quick-bounty-form" class="space-y-4">
            <input type="hidden" id="quick-bounty-task-id" />
            
            <div class="p-3 rounded-lg bg-surface/60 border border-border/80 flex items-center justify-between text-xs">
              <span class="text-muted">Your Available Vault:</span>
              <span id="quick-bounty-vault-pts" class="font-mono font-bold text-accent">0 pts</span>
            </div>

            <div>
              <label for="quick-bounty-points-input" class="block text-[11px] font-semibold uppercase mb-1.5 text-muted tracking-wider">
                Select Points to Stake
              </label>
              
              <!-- Preset Chips -->
              <div class="grid grid-cols-4 gap-2 mb-3">
                <button type="button" data-preset="10" class="bounty-preset-chip py-1.5 rounded-lg border border-border hover:border-yellow-500/60 font-mono text-xs font-bold text-primary hover:bg-yellow-500/10 transition-colors min-h-[36px]">10 pts</button>
                <button type="button" data-preset="15" class="bounty-preset-chip py-1.5 rounded-lg border border-border hover:border-yellow-500/60 font-mono text-xs font-bold text-primary hover:bg-yellow-500/10 transition-colors min-h-[36px]">15 pts</button>
                <button type="button" data-preset="25" class="bounty-preset-chip py-1.5 rounded-lg border border-border hover:border-yellow-500/60 font-mono text-xs font-bold text-primary hover:bg-yellow-500/10 transition-colors min-h-[36px]">25 pts</button>
                <button type="button" data-preset="50" class="bounty-preset-chip py-1.5 rounded-lg border border-border hover:border-yellow-500/60 font-mono text-xs font-bold text-primary hover:bg-yellow-500/10 transition-colors min-h-[36px]">50 pts</button>
              </div>

              <input 
                type="number" 
                id="quick-bounty-points-input" 
                required 
                min="10" 
                step="5" 
                class="theme-input font-mono text-sm min-h-[38px]" 
                placeholder="Custom stake (min 10)" 
                value="15"
              />
              <p class="text-[10px] text-muted mt-1">If the operative completes this task, they win your staked points!</p>
            </div>

            <button type="submit" id="submit-quick-bounty-btn" class="btn-primary w-full bg-yellow-500 hover:bg-yellow-600 text-black font-mono font-bold tracking-wider text-xs uppercase py-2.5 min-h-[40px]">
              Lock Escrow & Issue Bounty
            </button>
          </form>
        </div>
      </div>

    </div>
  `;
}

export function setupDashboardLogic(navigateFn: (route: string) => void) {
  setupNavbarLogic(navigateFn);
  setupWeeklyWinnerModalLogic();
  setupGymModalLogic();

  const refreshBtn = document.getElementById('refresh-feed-btn') as HTMLButtonElement;
  const feedContainer = document.getElementById('feed-container') as HTMLDivElement;
  const searchInput = document.getElementById('feed-search-input') as HTMLInputElement;
  const clearSearchBtn = document.getElementById('clear-search-btn') as HTMLButtonElement;
  const filterOperativeSelect = document.getElementById('filter-operative-select') as HTMLSelectElement;
  const filterGoalSelect = document.getElementById('filter-goal-select') as HTMLSelectElement;
  const resetFiltersBtn = document.getElementById('reset-filters-btn') as HTMLButtonElement;
  const statusTabs = document.querySelectorAll('.status-tab-btn');

  const openModalBtnHeader = document.getElementById('open-create-task-btn') as HTMLButtonElement;

  // Quick Bounty Modal Elements
  const quickBountyModal = document.getElementById('quick-bounty-modal') as HTMLDivElement;
  const closeQuickBountyBtn = document.getElementById('close-quick-bounty-btn') as HTMLButtonElement;
  const quickBountyForm = document.getElementById('quick-bounty-form') as HTMLFormElement;

  // 0. Instant Hydration from Cache (Zero Perceived Latency)
  const cachedFeed = getCachedFeed();
  if (cachedFeed && cachedFeed.length > 0 && allTasks.length === 0) {
    allTasks = cachedFeed;
    updateFilterCounts();
    renderFilteredTasks(feedContainer);
  }
  const cachedStats = getCachedStats();
  if (cachedStats) {
    updatePulseStats(cachedStats);
  }

  // 1. Initial Load (Parallel non-blocking telemetry sync)
  initDashboard();

  // Listen for realtime verdict broadcasts to update squad feed instantly
  const handleVerdictReceived = () => {
    if (feedContainer) loadFeedAndStats(feedContainer);
  };
  window.addEventListener('verdict-received', handleVerdictReceived);
  window.addEventListener('hashchange', () => {
    window.removeEventListener('verdict-received', handleVerdictReceived);
  }, { once: true });

  // 2. Weekly Achiever & Paneer Patties Party Protocol Check

  getWeeklyAchievers().then(data => {
    const latest = data?.latest_completed_week;
    const preview = data?.current_week_preview;
    const partyBanner = document.getElementById('dashboard-party-banner');
    const partyTitle = document.getElementById('dashboard-party-title');
    const partyBadge = document.getElementById('dashboard-party-badge');
    const partyDesc = document.getElementById('dashboard-party-desc');
    const partyBtn = document.getElementById('dashboard-open-party-modal-btn');
    const claimBtn = document.getElementById('dashboard-claim-party-btn');

    if (latest && latest.is_completed && latest.winner && latest.winner.points > 0) {
      // If already resolved, remove/keep hidden from everyone's dashboard!
      if (latest.party_resolved) {
        if (partyBanner) partyBanner.classList.add('hidden');
        return;
      }

      // The week has officially concluded (past Sunday 23:59:59 IST) & mandate is still pending!
      const dutyRanks = (latest.rankings || []).filter(r => r.party_duty).map(r => r.rank);
      const totalOps = (latest.rankings || []).length || 8;
      const r1 = dutyRanks[0] ?? Math.max(1, totalOps - 1);
      const r2 = dutyRanks[1] ?? totalOps;
      const s1 = latest.party_sponsors?.[0] || `Rank ${r1}`;
      const s2 = latest.party_sponsors?.[1] || `Rank ${r2}`;
      const winnerName = latest.winner.display_name;

      if (partyBanner && partyDesc) {
        if (partyTitle) partyTitle.textContent = 'Paneer Patties Party Protocol';
        if (partyBadge) {
          partyBadge.textContent = 'Weekly Mandate';
          partyBadge.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300 border border-orange-500/40 animate-pulse';
        }
        partyDesc.innerHTML = `Rank ${r1} (<strong>${escapeHtml(s1)}</strong>) & Rank ${r2} (<strong>${escapeHtml(s2)}</strong>) owe champion <strong>${escapeHtml(winnerName)}</strong> a Paneer Patties Party!`;
        partyBanner.classList.remove('hidden');
      }

      if (partyBtn) {
        partyBtn.innerHTML = '<svg class="w-3.5 h-3.5 text-orange-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/></svg><span>View Debrief</span>';
        partyBtn.onclick = () => openWeeklyWinnerModal(latest);
      }

      // Check if current user is the champion (only the winner can confirm receipt!)
      const canResolve = Boolean(latest.winner?.is_me);

      if (claimBtn) {
        if (canResolve) {
          claimBtn.classList.remove('hidden');
          claimBtn.classList.add('flex');
          claimBtn.onclick = async () => {
            const confirmed = window.confirm(
              `Did you receive your Paneer Patties Party from ${s1} & ${s2}?\n\n` +
              `Click OK to confirm "I got the party!" and fulfill the mandate.`
            );
            if (!confirmed) return;

            claimBtn.setAttribute('disabled', 'true');
            claimBtn.innerHTML = '<svg class="w-3.5 h-3.5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle><path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg><span>Confirming...</span>';

            try {
              await resolveWeeklyParty(latest.week_id);
              showNotification('Paneer Patties Party fulfilled! Mandate resolved and archived in Leaderboard.', 'success');
              latest.party_resolved = true;

              if (partyBanner) {
                partyBanner.style.transition = 'all 0.5s ease-out';
                partyBanner.style.opacity = '0';
                partyBanner.style.transform = 'translateY(-10px)';
                setTimeout(() => {
                  partyBanner.classList.add('hidden');
                }, 500);
              }

              window.dispatchEvent(new CustomEvent('weekly-party-resolved', { detail: { week_id: latest.week_id } }));
            } catch (err: any) {
              claimBtn.removeAttribute('disabled');
              claimBtn.innerHTML = '<svg class="w-3.5 h-3.5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"/></svg><span>I Got the Party!</span>';
              showNotification(err.message || 'Failed to resolve party mandate', 'error');
            }
          };
        } else {
          claimBtn.classList.add('hidden');
          claimBtn.classList.remove('flex');
        }
      }

      // Automatically show celebratory popup on new week if not seen yet AND not resolved
      const seenKey = `glazing_seen_week_winner_${latest.week_id}`;
      if (!localStorage.getItem(seenKey)) {
        setTimeout(() => {
          openWeeklyWinnerModal(latest);
        }, 600);
      }
    } else if (preview && preview.winner) {
      // Active sprint in progress (e.g. Sunday before 12:00 AM midnight freeze!)
      const previewDutyRanks = (preview.rankings || []).filter(r => r.party_duty).map(r => r.rank);
      const previewTotalOps = (preview.rankings || []).length || 8;
      const pr1 = previewDutyRanks[0] ?? Math.max(1, previewTotalOps - 1);
      const pr2 = previewDutyRanks[1] ?? previewTotalOps;
      const s1 = preview.party_sponsors?.[0] || `Rank ${pr1}`;
      const s2 = preview.party_sponsors?.[1] || `Rank ${pr2}`;
      const winnerName = preview.winner.display_name;

      if (partyBanner && partyDesc) {
        if (partyTitle) partyTitle.textContent = data.is_sunday_night ? 'Sunday Sprint Finale Tonight' : 'Weekly Sprint In Progress';
        if (partyBadge) {
          partyBadge.textContent = data.is_sunday_night ? 'Freezes at 12:00 AM' : 'Live Standings';
          partyBadge.className = 'text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-400/20 text-amber-300 border border-amber-400/40 animate-pulse';
        }
        partyDesc.innerHTML = `Scores freeze tonight at <strong>12:00 AM (midnight IST)</strong>! Current leader: <strong>${escapeHtml(winnerName)}</strong> (${preview.winner.points} pts). Operatives holding #${pr1} (<strong>${escapeHtml(s1)}</strong>) & #${pr2} (<strong>${escapeHtml(s2)}</strong>) at midnight will owe the Paneer Patties Party!`;
        partyBanner.classList.remove('hidden');
      }

      if (partyBtn) {
        partyBtn.innerHTML = '<svg class="w-3.5 h-3.5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg><span>Preview Live Stakes</span>';
        partyBtn.onclick = () => openWeeklyWinnerModal(preview);
      }

      if (claimBtn) {
        claimBtn.classList.add('hidden');
        claimBtn.classList.remove('flex');
      }
    }
  }).catch(err => {
    console.warn('Failed to check weekly achievers:', err);
  });

  // Listen for resolution from modal or other views
  window.addEventListener('weekly-party-resolved', () => {
    const partyBanner = document.getElementById('dashboard-party-banner');
    if (partyBanner) {
      partyBanner.style.transition = 'all 0.5s ease-out';
      partyBanner.style.opacity = '0';
      partyBanner.style.transform = 'translateY(-10px)';
      setTimeout(() => {
        partyBanner.classList.add('hidden');
      }, 500);
    }
  });

  // 3. Event Listeners for Filters & Search
  if (searchInput) {
    searchInput.addEventListener('input', (e) => {
      searchQuery = (e.target as HTMLInputElement).value.trim().toLowerCase();
      if (clearSearchBtn) clearSearchBtn.classList.toggle('hidden', searchQuery.length === 0);
      renderFilteredTasks(feedContainer);
    });
  }

  if (clearSearchBtn && searchInput) {
    clearSearchBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      clearSearchBtn.classList.add('hidden');
      renderFilteredTasks(feedContainer);
    });
  }

  statusTabs.forEach(tab => {
    tab.addEventListener('click', (e) => {
      const btn = e.currentTarget as HTMLButtonElement;
      const status = btn.getAttribute('data-status') as any;
      currentFilterStatus = status;

      // Update button styling (iOS segmented glass pills)
      statusTabs.forEach(t => {
        t.className = 'status-tab-btn px-3.5 py-1.5 rounded-[10px] text-xs font-medium text-body hover:text-primary transition-all min-h-[34px] flex items-center gap-1.5 whitespace-nowrap cursor-pointer';
      });
      btn.className = 'status-tab-btn ios-pill-active px-3.5 py-1.5 rounded-[10px] text-xs font-semibold transition-all min-h-[34px] flex items-center gap-1.5 whitespace-nowrap cursor-pointer';

      renderFilteredTasks(feedContainer);
    });
  });

  if (filterOperativeSelect) {
    filterOperativeSelect.addEventListener('change', (e) => {
      currentFilterOperative = (e.target as HTMLSelectElement).value;
      renderFilteredTasks(feedContainer);
    });
  }

  if (filterGoalSelect) {
    filterGoalSelect.addEventListener('change', (e) => {
      currentFilterGoal = (e.target as HTMLSelectElement).value;
      renderFilteredTasks(feedContainer);
    });
  }

  if (resetFiltersBtn) {
    resetFiltersBtn.addEventListener('click', () => {
      currentFilterStatus = 'ALL';
      currentFilterOperative = 'ALL';
      currentFilterGoal = 'ALL';
      searchQuery = '';
      if (searchInput) searchInput.value = '';
      if (clearSearchBtn) clearSearchBtn.classList.add('hidden');
      if (filterOperativeSelect) filterOperativeSelect.value = 'ALL';
      if (filterGoalSelect) filterGoalSelect.value = 'ALL';

      statusTabs.forEach(t => {
        const isAll = t.getAttribute('data-status') === 'ALL';
        t.className = isAll 
          ? 'status-tab-btn px-3 py-1.5 rounded-lg text-xs font-medium transition-all bg-accent text-white shadow-sm'
          : 'status-tab-btn px-3 py-1.5 rounded-lg text-xs font-medium text-body hover:text-primary hover:bg-surface transition-all';
      });

      renderFilteredTasks(feedContainer);
    });
  }

  if (refreshBtn) {
    refreshBtn.addEventListener('click', async () => {
      const spinner = document.getElementById('refresh-spinner');
      if (spinner) spinner.classList.add('animate-spin');
      await loadFeedAndStats(feedContainer);
      if (spinner) setTimeout(() => spinner.classList.remove('animate-spin'), 400);
    });
  }

  // --- Create Task Button Integration (Delegated to Global Navbar Modal) ---
  if (openModalBtnHeader) {
    openModalBtnHeader.addEventListener('click', () => {
      document.getElementById('open-modal-btn')?.click();
    });
  }

  // Auto-refresh feed when a task is initialized anywhere in the app
  window.addEventListener('task-created', () => {
    loadFeedAndStats(feedContainer);
  });

  // --- Complete Modal Logic ---
  setupCompleteModalLogic(async () => {
    await loadFeedAndStats(feedContainer);
  });

  // --- Daily Gym Checkpoint Button Logic ---
  const gymBtn = document.getElementById('gym-checkin-btn') as HTMLButtonElement;
  if (gymBtn) {
    gymBtn.onclick = async () => {
      if (isMidtermFreezeActive()) {
        showNotification("Operations Suspended: Gym checkpoints deferred until 06 Nov 2026 for Midterms.", "error");
        openMidtermModal();
        return;
      }
      gymBtn.disabled = true;
      gymBtn.textContent = 'Registering...';
      try {
        const gymStatus = await checkinGym();
        showNotification('Gym Checkpoint Verified! +5 points scored today!', 'success');
        await updateGymCheckpointUI();
        await loadFeedAndStats(feedContainer);
        openGymModal(gymStatus);
      } catch (err: any) {
        alert(`Failed to check in: ${err.message}`);
        gymBtn.disabled = false;
        gymBtn.innerHTML = '<span class="flex items-center gap-1.5 whitespace-nowrap"><span class="w-3.5 h-3.5 rounded border-2 border-[#121d24]/60 inline-block shrink-0"></span><span>Check in</span></span><span class="font-mono text-[10px] font-black shrink-0">+5</span>';
      }
    };
  }

  // --- Quick Bounty Modal Logic ---
  if (closeQuickBountyBtn && quickBountyModal) {
    closeQuickBountyBtn.addEventListener('click', () => quickBountyModal.classList.add('hidden'));
    quickBountyModal.addEventListener('click', (e) => {
      if (e.target === quickBountyModal) quickBountyModal.classList.add('hidden');
    });
  }

  const presetChips = quickBountyModal?.querySelectorAll('.bounty-preset-chip');
  const pointsInput = document.getElementById('quick-bounty-points-input') as HTMLInputElement;
  presetChips?.forEach(chip => {
    chip.addEventListener('click', (e) => {
      const val = (e.currentTarget as HTMLButtonElement).getAttribute('data-preset');
      if (val && pointsInput) pointsInput.value = val;
    });
  });

  if (quickBountyForm) {
    quickBountyForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isMidtermFreezeActive()) {
        showNotification("Operations Suspended: Bounty staking is paused until 06 Nov 2026 for Midterms.", "error");
        openMidtermModal();
        return;
      }
      const submitBtn = document.getElementById('submit-quick-bounty-btn') as HTMLButtonElement;
      submitBtn.disabled = true;
      submitBtn.textContent = 'LOCKING ESCROW...';

      const taskId = (document.getElementById('quick-bounty-task-id') as HTMLInputElement).value;
      const pointsToStake = parseInt(pointsInput.value, 10);

      if (isNaN(pointsToStake) || pointsToStake < 10) {
        alert('Minimum bounty stake is 10 points.');
        submitBtn.disabled = false;
        submitBtn.textContent = 'Lock Escrow & Issue Bounty';
        return;
      }

      if (pointsToStake > myTotalPoints) {
        alert(`Insufficient points in vault. You have ${myTotalPoints} pts available.`);
        submitBtn.disabled = false;
        submitBtn.textContent = 'Lock Escrow & Issue Bounty';
        return;
      }

      try {
        await apiFetch('/bounties', {
          method: 'POST',
          body: JSON.stringify({ target_task_id: taskId, points_at_stake: pointsToStake })
        });
        
        quickBountyModal.classList.add('hidden');
        quickBountyForm.reset();
        await loadFeedAndStats(feedContainer);
      } catch (err: any) {
        alert(`Failed to stake bounty: ${err.message}`);
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Lock Escrow & Issue Bounty';
      }
    });
  }
}

// --- Data Fetching and Initialization ---
async function initDashboard() {
  const feedContainer = document.getElementById('feed-container') as HTMLDivElement;
  try {
    const { data: { session } } = await supabase.auth.getSession();
    currentUserId = session?.user.id || '';

    // Fire all dashboard initialization in parallel for minimal latency
    // 1. Telemetry stream (pulse stats & task feed) - highest priority
    const telemetryPromise = loadFeedAndStats(feedContainer);

    // 2. User vault balance in parallel (non-blocking)
    const mePromise = apiFetch('/users/me')
      .then(me => {
        myTotalPoints = me?.total_lifetime_points || 0;
      })
      .catch(() => {});

    // 3. Goal filters in parallel (non-blocking)
    const goalsPromise = apiFetch('/goals')
      .then(goals => {
        allGoals = goals || [];
        const goalSelect = document.getElementById('filter-goal-select') as HTMLSelectElement;
        if (goalSelect) {
          goalSelect.innerHTML = '<option value="ALL">All Linked Goals</option>' + 
            allGoals.map(g => `<option value="${escapeHtml(g.id)}">${escapeHtml(g.title)}</option>`).join('');
        }
      })
      .catch(() => {});

    // 4. Daily gym status in parallel (non-blocking)
    const gymPromise = updateGymCheckpointUI().catch(() => {});

    await Promise.allSettled([telemetryPromise, mePromise, goalsPromise, gymPromise]);
  } catch (err: any) {
    if (feedContainer && allTasks.length === 0) {
      feedContainer.innerHTML = `
        <div class="theme-card border-rose-500/30 bg-rose-500/5 text-center py-8">
           <span class="font-mono text-xs text-rose-500">Failed to initialize telemetry: ${escapeHtml(err.message)}</span>
        </div>
      `;
    }
  }
}

async function loadFeedAndStats(container: HTMLDivElement) {
  try {
    let tasks: Task[] = [];
    let stats: FeedStats | null = null;

    try {
      // 1. Single roundtrip fast telemetry endpoint
      const [telemetry, verdicts] = await Promise.all([
        apiFetch('/tasks/telemetry'),
        getVerdictsFeed()
      ]);
      stats = telemetry.stats;
      tasks = telemetry.tasks || [];
      squadVerdicts = verdicts || [];
    } catch {
      // 2. Parallel fallback for standard endpoints
      const [feedRes, statsRes, verdicts] = await Promise.all([
        apiFetch('/tasks/feed'),
        apiFetch('/tasks/stats'),
        getVerdictsFeed()
      ]);
      tasks = feedRes || [];
      stats = statsRes;
      squadVerdicts = verdicts || [];
    }

    if (stats) {
      updatePulseStats(stats);
      try {
        sessionStorage.setItem('glazing_cached_pulse_stats', JSON.stringify(stats));
      } catch {}
    }

    if (tasks) {
      allTasks = tasks;
      updateFilterCounts();
      renderFilteredTasks(container);

      try {
        sessionStorage.setItem('glazing_cached_task_feed', JSON.stringify(tasks));
      } catch {}
    }

    const lastUpdated = document.getElementById('last-updated-text');
    if (lastUpdated) {
      const now = new Date();
      lastUpdated.textContent = `Synced at ${now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}`;
    }
  } catch (err: any) {
    if (container && allTasks.length === 0) {
      container.innerHTML = `
        <div class="theme-card border-rose-500/30 bg-rose-500/5 text-center py-8">
           <span class="font-mono text-xs text-rose-500">Telemetry uplink error: ${escapeHtml(err.message)}</span>
        </div>
      `;
    }
  }
}

async function updateGymCheckpointUI() {
  const gymCheckedView = document.getElementById('gym-checked-view');
  const gymCheckinBtn = document.getElementById('gym-checkin-btn') as HTMLButtonElement;
  const gymCheckedText = document.getElementById('gym-checked-text');
  const gymStreakBadge = document.getElementById('gym-streak-badge');
  const gymDesc = document.getElementById('gym-status-desc');

  try {
    const status = await getGymStatus();
    if (gymStreakBadge) {
      if (status.streak_days > 0) {
        gymStreakBadge.classList.remove('hidden');
        gymStreakBadge.classList.add('inline-flex');
        gymStreakBadge.classList.add('cursor-pointer');
        gymStreakBadge.innerHTML = `<svg class="w-3 h-3 text-amber-400 inline-block mr-1 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 18.657A8 8 0 016.343 7.343S7 9 9 10c0-2 .5-5 2.986-7C14 5 16.09 5.777 17.656 7.343A7.975 7.975 0 0120 13a7.975 7.975 0 01-2.343 5.657z"/></svg><span>${status.streak_days}-day streak</span>`;
        gymStreakBadge.onclick = () => openGymModal(status);
        gymStreakBadge.title = 'Click to view physical conditioning streak';
      } else {
        gymStreakBadge.classList.add('hidden');
        gymStreakBadge.classList.remove('inline-flex');
        gymStreakBadge.onclick = null;
      }
    }

    if (status.checked_today) {
      if (gymCheckedView) {
        gymCheckedView.classList.remove('hidden');
      }
      if (gymCheckinBtn) gymCheckinBtn.classList.add('hidden');
      if (gymCheckedText) {
        gymCheckedText.textContent = 'Done +5';
      }
      const gymUncheckBtn = document.getElementById('gym-uncheck-btn') as HTMLButtonElement | null;
      if (gymUncheckBtn) {
        gymUncheckBtn.disabled = false;
        gymUncheckBtn.onclick = async () => {
          const confirmed = window.confirm("Uncheck today's gym check-in? This will delete today's checkpoint from the database and remove 5 pts.");
          if (!confirmed) return;
          gymUncheckBtn.disabled = true;
          try {
            await uncheckGym();
            showNotification('Gym check-in removed (-5 pts).', 'success');
            await updateGymCheckpointUI();
            const feedEl = document.getElementById('feed-container') as HTMLDivElement | null;
            if (feedEl) loadFeedAndStats(feedEl);
          } catch (err: any) {
            gymUncheckBtn.disabled = false;
            showNotification(err.message || 'Failed to remove gym check-in', 'error');
          }
        };
      }
      if (gymDesc) {
        gymDesc.textContent = `Physical conditioning registered for today! You scored +5 pts.`;
      }
    } else {
      if (gymCheckedView) gymCheckedView.classList.add('hidden');
      if (gymCheckinBtn) {
        gymCheckinBtn.classList.remove('hidden');
        gymCheckinBtn.disabled = false;
        gymCheckinBtn.innerHTML = `<span class="flex items-center gap-1.5 whitespace-nowrap"><span class="w-3.5 h-3.5 rounded border-2 border-[#121d24]/60 inline-block shrink-0"></span><span>Check in</span></span><span class="font-mono text-[10px] font-black shrink-0">+5</span>`;
      }
      if (gymDesc) {
        gymDesc.textContent = `Hit the gym today? Check in to register your physical conditioning and claim +5 pts.`;
      }
    }
  } catch (err) {
    console.error("Failed to load gym status:", err);
  }
}

function updatePulseStats(stats: FeedStats) {
  const elActive = document.getElementById('stat-active-in-field');
  const elHours = document.getElementById('stat-hours-today');
  const elPoints = document.getElementById('stat-points-today');
  const elCompleted = document.getElementById('stat-completed-count');
  const elBountyPool = document.getElementById('stat-bounty-pool');
  const elBountiesCount = document.getElementById('stat-bounties-count');

  if (elActive) elActive.textContent = `${stats.active_operatives_count} Active`;
  if (elHours) elHours.textContent = `${stats.hours_logged_today}h`;
  if (elPoints) elPoints.textContent = `${stats.points_scored_today} pts`;
  if (elCompleted) elCompleted.textContent = `${stats.completed_today_count} tasks finalized today`;
  if (elBountyPool) elBountyPool.textContent = `${stats.open_bounty_points} pts`;
  if (elBountiesCount) elBountiesCount.textContent = `${stats.open_bounties_count} active challenge contracts`;

  try {
    sessionStorage.setItem('glazing_cached_pulse_stats', JSON.stringify(stats));
  } catch {}
}

function updateFilterCounts() {
  const countAll = document.getElementById('count-badge-all');
  const countInProg = document.getElementById('count-badge-inprogress');
  const countComp = document.getElementById('count-badge-completed');
  const countBounty = document.getElementById('count-badge-bounty');

  if (countAll) countAll.textContent = `(${allTasks.length})`;
  if (countInProg) countInProg.textContent = `(${allTasks.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS').length})`;
  if (countComp) countComp.textContent = `(${allTasks.filter(t => t.status === 'COMPLETED').length})`;
  if (countBounty) countBounty.textContent = `(${allTasks.filter(t => (t.active_bounties_count || 0) > 0).length})`;
}

function renderFilteredTasks(container: HTMLDivElement) {
  let filtered = allTasks;

  // 1. Status Filter
  if (currentFilterStatus === 'IN_PROGRESS') {
    filtered = filtered.filter(t => t.status === 'PENDING' || t.status === 'IN_PROGRESS');
  } else if (currentFilterStatus === 'COMPLETED') {
    filtered = filtered.filter(t => t.status === 'COMPLETED');
  } else if (currentFilterStatus === 'BOUNTY') {
    filtered = filtered.filter(t => (t.active_bounties_count || 0) > 0);
  }

  // 2. Operative Filter
  if (currentFilterOperative !== 'ALL') {
    filtered = filtered.filter(t => t.user_name.toLowerCase() === currentFilterOperative.toLowerCase());
  }

  // 3. Goal Filter
  if (currentFilterGoal !== 'ALL') {
    filtered = filtered.filter(t => t.goal_id === currentFilterGoal);
  }

  // 4. Keyword Search
  if (searchQuery) {
    filtered = filtered.filter(t => 
      t.title.toLowerCase().includes(searchQuery) ||
      t.user_name.toLowerCase().includes(searchQuery) ||
      (t.goal_title && t.goal_title.toLowerCase().includes(searchQuery))
    );
  }

  // Update Result Counter & Reset Button
  const resultsCounter = document.getElementById('feed-results-count');
  const resetBtn = document.getElementById('reset-filters-btn');
  if (resultsCounter) {
    resultsCounter.textContent = `Showing ${filtered.length} of ${allTasks.length} executions`;
  }
  const isFiltered = currentFilterStatus !== 'ALL' || currentFilterOperative !== 'ALL' || currentFilterGoal !== 'ALL' || searchQuery.length > 0;
  if (resetBtn) resetBtn.classList.toggle('hidden', !isFiltered);

  // Render empty state
  if (filtered.length === 0) {
    container.innerHTML = `
      <div class="theme-card text-center py-16">
        <div class="w-12 h-12 rounded-full bg-surface border border-border flex items-center justify-center mx-auto mb-3 text-muted">
          <svg class="w-5 h-5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/></svg>
        </div>
        <h3 class="text-sm font-bold text-primary">No tasks match your telemetry criteria</h3>
        <p class="text-xs text-muted mt-1 max-w-sm mx-auto">Try clearing search filters or initialize a new task to dispatch to the squad feed.</p>
        <button id="empty-state-reset-btn" class="btn-primary text-xs font-semibold py-2 px-4 mt-4 min-h-[38px]">
          Reset Telemetry Filters
        </button>
      </div>
    `;

    const emptyResetBtn = document.getElementById('empty-state-reset-btn');
    if (emptyResetBtn) {
      emptyResetBtn.addEventListener('click', () => {
        document.getElementById('reset-filters-btn')?.click();
      });
    }
    return;
  }

  // Render cards (Only show to the verdict operative, for 30 seconds, then remove from activity)
  const operativeVerdicts = (squadVerdicts || []).filter(v => 
    !v.acknowledged && 
    v.target_user_id === currentUserId
  );
  const verdictsHtml = (operativeVerdicts.length > 0) ? `
    <div class="space-y-2 mb-4">
      ${operativeVerdicts.slice(0, 1).map(v => {
        const actionLabels: Record<string, string> = {
          'REVOKE_GYM': '🏋️ GYM CHECK-IN REVOKED',
          'REJECT_TASK': '❌ TASK DECLARED FAKE & VOIDED',
          'REWRITE_TASK': '✍️ TASK AUDITED & HOURS DOCKED',
          'REVERT_PENDING': '🔄 TASK REVERTED TO PENDING'
        };
        const label = actionLabels[v.action_type] || v.action_type;
        return `
          <div id="operative-verdict-banner" data-verdict-id="${escapeHtml(v.id)}" class="p-4 rounded-2xl bg-gradient-to-r from-rose-950/40 via-zinc-950 to-black border border-rose-500/40 relative overflow-hidden text-left shadow-xl shadow-rose-950/20 transition-all duration-500">
            <!-- Top Ambient Accent Line -->
            <div class="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-rose-500 via-amber-500 to-rose-600"></div>

            <div class="flex items-start gap-3.5">
              <div class="w-10 h-10 rounded-xl overflow-hidden border border-rose-500/40 shrink-0 bg-rose-950/30 p-1 shadow-inner">
                <img src="/bombastic.png" alt="Mr. Boombastic" class="w-full h-full object-contain filter drop-shadow-[0_2px_6px_rgba(244,63,94,0.4)]" />
              </div>
              <div class="flex-1 min-w-0">
                <div class="flex items-center justify-between gap-2 flex-wrap">
                  <div class="flex items-center gap-2 flex-wrap">
                    <span class="font-mono text-[9px] font-black uppercase tracking-wider text-rose-400 bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-full">
                      MISTERBOMBASTIC VERDICT
                    </span>
                    <span class="text-xs font-bold text-white font-mono">${escapeHtml(v.target_user_name || 'Operative')}</span>
                    <span class="text-zinc-600 text-xs">•</span>
                    <span class="text-xs font-semibold text-rose-300 font-mono">${label}</span>
                  </div>
                  <span class="font-mono text-xs font-black text-rose-400 shrink-0">${v.points_deducted > 0 ? `-${v.points_deducted} PTS` : 'VOIDED (0 PTS)'}</span>
                </div>
                <div class="text-xs text-zinc-300 mt-1.5 italic leading-relaxed">
                  "${escapeHtml(v.reason)}"
                </div>
                <div class="mt-2.5 flex items-center justify-between text-[10px] font-mono text-zinc-400">
                  <span class="text-rose-400 font-semibold">Active Overseer Sanction</span>
                  <span id="verdict-banner-timer" class="text-zinc-500">Auto-clearing in 30s</span>
                </div>
              </div>
            </div>

            <!-- Countdown Progress Bar -->
            <div class="absolute bottom-0 left-0 right-0 h-1 bg-black/60">
              <div id="verdict-banner-progress" class="h-full bg-rose-500 transition-all duration-1000 ease-linear" style="width: 100%;"></div>
            </div>
          </div>
        `;
      }).join('')}
    </div>
  ` : '';

  container.innerHTML = verdictsHtml + filtered.map(task => {
    const isMe = task.user_id === currentUserId;
    const isClassified = task.title === '[ CLASSIFIED DATA ]';
    const isPending = task.status === 'PENDING';
    const isInProgress = task.status === 'IN_PROGRESS';
    const isCompleted = task.status === 'COMPLETED';
    const isAbandoned = task.status === 'ABANDONED';

    
    // Status Badge
    let statusBadge = '';
    if (isCompleted) {
      statusBadge = `
        <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
          <svg class="w-2.5 h-2.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="3" d="M5 13l4 4L19 7"></path></svg>
          COMPLETED
        </span>
      `;
    } else if (isInProgress) {
      statusBadge = `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-[0_0_12px_rgba(16,185,129,0.2)]">
          <span class="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-reduce:animate-none animate-ping"></span>
          DEEP FOCUS
        </span>
      `;
    } else if (isPending) {
      statusBadge = `
        <span class="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold bg-amber-500/10 text-amber-400 border border-amber-500/30">
          <span class="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
          STANDBY
        </span>
      `;
    } else if (isAbandoned) {
      statusBadge = `
        <span class="inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
          ABANDONED
        </span>
      `;
    }

    const relativeTime = formatRelativeTime(task.created_at);
    const userInitial = (task.user_name || 'Operative').charAt(0).toUpperCase();

    // Bounty Callout Banner
    const hasBounties = (task.active_bounties_count || 0) > 0;
    const targetIconSvg = `<svg class="w-3.5 h-3.5 text-yellow-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v3m0 12v3M3 12h3m12 0h3"/></svg>`;
    const bountyBanner = hasBounties ? `
      <div class="mt-3 p-2.5 rounded-lg border border-yellow-500/30 bg-yellow-500/[0.04] flex items-center justify-between text-xs">
        <div class="flex items-center gap-2 text-yellow-400 font-semibold">
          ${targetIconSvg}
          <span>${task.total_bounty_points} PTS BOUNTY STAKED by ${escapeHtml((task.bounty_issuers || []).join(', ')) || 'Squad Peer'}</span>
        </div>
        <span class="font-mono text-[10px] text-yellow-500 uppercase tracking-wider font-bold">Escrow Active</span>
      </div>
    ` : '';

    const getTaskRate = (cat?: string | null) => {
      const c = (cat || '').toLowerCase();
      if (c.includes('dsa')) return 15.0;
      if (c.includes('dev') || c.includes('coding') || c.includes('career')) return 12.5;
      if (c.includes('college') || c.includes('studies') || c.includes('learning') || c.includes('work')) return 10.0;
      return 5.0;
    };
    const domainRate = getTaskRate(task.category);
    const estRewardPts = Math.round(task.estimated_hours * domainRate) + 5;

    return `
      <div class="ios-glass ios-glass-hover p-5 sm:p-6 ${isInProgress ? 'ios-glass-tint-emerald' : isClassified ? 'border-rose-400/35' : ''} transition-all duration-200">
        <!-- Top Row: Operative, Time, Goal, Status -->
        <div class="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div class="flex items-center gap-2.5">
            <!-- Operative Avatar -->
            <div class="w-7 h-7 rounded-full flex items-center justify-center font-bold text-xs font-mono ${
              isMe ? 'bg-accent/20 text-accent border border-accent/40' : 'bg-surface border border-border text-primary'
            }">
              ${userInitial}
            </div>

            <!-- Operative Name -->
            <div class="flex items-center gap-1.5">
              <span class="text-xs font-bold text-primary tracking-tight">${escapeHtml(task.user_name)}</span>
              ${isMe ? '<span class="text-[9px] font-mono px-1.5 py-0.2 rounded bg-accent/15 text-accent font-bold">YOU</span>' : ''}
              <span class="text-muted text-[11px]">•</span>
              <span class="text-[11px] font-mono text-muted" title="${new Date(task.created_at).toLocaleString()}">${relativeTime}</span>
            </div>
          </div>

          <!-- Status & Goal Badges -->
          <div class="flex items-center gap-2">
            ${task.goal_title ? `
              <span class="px-2 py-0.5 rounded text-[10px] bg-surface border border-border text-muted font-mono tracking-tight truncate max-w-[180px] inline-flex items-center gap-1">
                <svg class="w-2.5 h-2.5 text-accent flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="8" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke-width="2"/></svg>
                <span class="truncate">${escapeHtml(task.goal_title)}</span>
              </span>
            ` : ''}
            ${statusBadge}
          </div>
        </div>

        <!-- Middle Content: Task Title & Badges -->
        <div class="mb-3">
          <h3 class="text-base font-bold tracking-tight ${isClassified ? 'text-rose-400 italic flex items-center gap-1.5' : 'text-primary'}">
            ${isClassified ? `<svg class="w-3.5 h-3.5 text-rose-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/></svg><span>[ CLASSIFIED TACTICAL DATA ]</span>` : escapeHtml(task.title)}
          </h3>

          <!-- Achievement Badges (First Blood, Proof Verified) -->
          <div class="flex flex-wrap items-center gap-2 mt-2">
            ${task.is_first_blood ? `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-rose-500/10 text-rose-400 border border-rose-500/30">
                <svg class="w-2.5 h-2.5 text-rose-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 21a6 6 0 006-6c0-3.5-6-10-6-10S6 11.5 6 15a6 6 0 006 6z"/></svg>
                First Blood (+3 pts)
              </span>
            ` : ''}

            ${task.is_proof_verified ? `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30" title="${escapeHtml(task.proof_feedback || 'System Verified')}">
                <svg class="w-2.5 h-2.5 text-emerald-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"/></svg>
                Proof Verified (+5 pts)
              </span>
            ` : ''}

            <!-- Time Metrics -->
            <span class="text-[11px] font-mono text-muted flex items-center gap-1">
              <span>Target:</span>
              <strong class="text-primary">${task.estimated_hours}h</strong>
            </span>

            ${(task.tracked_timer_minutes || 0) > 0 ? `
              <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-mono font-bold bg-blue-500/10 text-blue-400 border border-blue-500/30">
                <svg class="w-2.5 h-2.5 text-blue-400 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="13" r="8" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v4l2.5 2.5M10 2h4M12 2v3"/></svg>
                ${task.tracked_timer_minutes}m focused
              </span>
            ` : ''}

            ${isCompleted && task.actual_hours !== null && task.actual_hours !== undefined ? `
              <span class="text-[11px] font-mono text-emerald-400 flex items-center gap-1">
                <span>• Logged:</span>
                <strong>${task.actual_hours}h</strong>
              </span>
            ` : ''}
          </div>

          ${isCompleted && task.proof_url && !isClassified ? `
            <div class="mt-2.5 flex flex-wrap items-center gap-2 text-xs">
              <span class="text-muted text-[10px] font-mono uppercase tracking-wider">Proof of Work:</span>
              <a href="${escapeHtml(safeUrl(task.proof_url))}" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 text-[11px] font-mono text-accent hover:underline bg-accent/10 px-2.5 py-1 rounded border border-accent/20 truncate max-w-[320px]">
                ${task.proof_url.match(/\.(png|jpg|jpeg|webp|gif)$/i) || task.proof_url.includes('proof_uploads') ? `
                  <svg class="w-3.5 h-3.5 flex-shrink-0 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                  <span class="truncate">View Screenshot</span>
                ` : `
                  <svg class="w-3.5 h-3.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M10 6H6a2 2 0 00-2 2v10a2 2 0 002 2h10a2 2 0 002-2v-4M14 4h6m0 0v6m0-6L10 14" /></svg>
                  <span class="truncate">${escapeHtml(task.proof_url)}</span>
                `}
              </a>
              ${task.is_proof_verified ? `
                <span class="text-[10px] font-mono text-emerald-400 flex items-center gap-1 font-semibold">
                  <svg class="w-3 h-3 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M5 13l4 4L19 7"/></svg>
                  <span>Verified</span>
                </span>
              ` : ''}
            </div>
          ` : ''}

          ${bountyBanner}
        </div>

        <!-- Bottom Row: Points & Action Controls -->
        <div class="pt-3 border-t border-border/60 flex flex-wrap items-center justify-between gap-3">
          <!-- Points Telemetry -->
          <div>
            ${isCompleted ? `
              <div class="flex items-center gap-1.5">
                <span class="text-base font-black font-mono text-accent">+${task.points_earned} pts</span>
                <span class="text-[10px] font-mono text-muted uppercase">Claimed</span>
              </div>
            ` : `
              <div class="flex items-center gap-1.5">
                <span class="text-xs font-mono text-muted">Est. Reward:</span>
                <span class="text-xs font-mono font-bold text-primary">~${estRewardPts} pts</span>
              </div>
            `}
          </div>

          <!-- Action Buttons -->
          <div class="flex items-center gap-2">
            <!-- Owner Pending / In Progress: Focus toggle, Finalize or Cancel -->
            ${isMe && (isPending || isInProgress) ? `
              <button 
                data-action="focus" 
                data-task-id="${task.id}" 
                data-task-status="${task.status}"
                class="btn-ghost text-xs font-semibold py-1.5 px-2.5 border ${
                  isInProgress ? 'border-emerald-500/40 text-emerald-400 bg-emerald-500/10' : 'border-border text-muted hover:text-primary hover:bg-surface'
                } flex items-center gap-1.5 transition-colors min-h-[32px]"
                title="${isInProgress ? 'Stand down focus' : 'Activate Deep Focus'}"
              >
                ${isInProgress 
                  ? '<span class="w-1.5 h-1.5 rounded-full bg-emerald-400 motion-reduce:animate-none animate-pulse"></span><span>In Focus</span>' 
                  : '<svg class="w-3.5 h-3.5 text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/></svg><span>Deep Focus</span>'}
              </button>
              <button 
                data-action="complete" 
                data-task-id="${task.id}" 
                data-task-title="${encodeURIComponent(task.title)}" 
                data-task-est="${task.estimated_hours}" 
                data-task-category="${encodeURIComponent(task.category || '')}"
                data-task-timer-mins="${task.tracked_timer_minutes || 0}"
                data-task-timer-hours="${task.tracked_timer_hours || 0}"
                class="btn-primary text-xs font-semibold py-1.5 px-3 flex items-center gap-1.5 shadow-sm min-h-[32px]"
              >
                <span>Finalize</span>
              </button>
              <button 
                data-action="cancel" 
                data-task-id="${task.id}" 
                class="btn-ghost text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 py-1.5 px-2 border border-rose-500/20 min-h-[32px]"
                title="Cancel and withdraw this task"
              >
                Cancel
              </button>
            ` : ''}

            <!-- Peer Pending / In Progress: Challenge with Bounty -->
            ${!isMe && (isPending || isInProgress) ? `
              <button 
                data-action="bounty" 
                data-task-id="${task.id}" 
                data-task-title="${encodeURIComponent(task.title)}" 
                class="btn-ghost text-xs font-semibold py-1.5 px-3 border border-yellow-500/40 text-yellow-500 hover:bg-yellow-500/10 flex items-center gap-1.5 min-h-[32px]"
              >
                <svg class="w-3.5 h-3.5 text-yellow-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-width="2"/><circle cx="12" cy="12" r="3" stroke-width="2"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 3v3m0 12v3M3 12h3m12 0h3"/></svg>
                <span>Stake Bounty</span>
              </button>
            ` : ''}

            <!-- Completed Indicator + Report to Mr. Bombastic (peers only) -->
            ${isCompleted ? `
              <div class="flex items-center gap-2">
                ${!isMe && !isClassified ? `
                  <button
                    type="button"
                    data-action="report-task"
                    data-task-id="${escapeHtml(task.id)}"
                    data-task-title="${encodeURIComponent(task.title)}"
                    data-task-owner="${encodeURIComponent(task.user_name || 'Member')}"
                    class="px-2.5 py-1 rounded-full text-[11px] font-medium border border-[#c9672a]/30 text-[#9c4211] dark:text-[#f89254] bg-[#f89254]/10 hover:bg-[#f89254]/22 transition-colors cursor-pointer flex items-center gap-1 min-h-[28px]"
                    title="Report to Mr. Bombastic"
                  >
                    <svg class="w-3 h-3 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z"/></svg>
                    <span>Report</span>
                  </button>
                ` : ''}
                <span class="text-[11px] font-mono text-muted flex items-center gap-1">
                  <svg class="w-3.5 h-3.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path></svg>
                  <span>Finalized</span>
                </span>
              </div>
            ` : ''}
          </div>
        </div>
      </div>
    `;
  }).join('');

  // Attach card event listeners
  setupCardActionListeners(container);
  setupVerdictBannerCountdown(container);
}

let verdictBannerCountdownInterval: any = null;

function setupVerdictBannerCountdown(container: HTMLDivElement) {
  if (verdictBannerCountdownInterval) {
    clearInterval(verdictBannerCountdownInterval);
    verdictBannerCountdownInterval = null;
  }

  const banner = container.querySelector('#operative-verdict-banner') as HTMLDivElement | null;
  if (!banner) return;

  const verdictId = banner.getAttribute('data-verdict-id');
  const timerText = banner.querySelector('#verdict-banner-timer') as HTMLElement | null;
  const progressBar = banner.querySelector('#verdict-banner-progress') as HTMLElement | null;

  let timeLeft = 30;
  verdictBannerCountdownInterval = setInterval(() => {
    timeLeft--;
    if (timerText) timerText.textContent = `Auto-clearing in ${timeLeft}s`;
    if (progressBar) progressBar.style.width = `${Math.max(0, (timeLeft / 30) * 100)}%`;

    if (timeLeft <= 0) {
      clearInterval(verdictBannerCountdownInterval);
      verdictBannerCountdownInterval = null;

      banner.style.transition = 'all 0.5s ease-out';
      banner.style.opacity = '0';
      banner.style.transform = 'translateY(-10px)';
      banner.style.maxHeight = '0px';
      banner.style.marginBottom = '0px';
      banner.style.padding = '0px';
      setTimeout(() => {
        banner.remove();
      }, 500);

      if (verdictId) {
        acknowledgeVerdict(verdictId).catch(() => {});
      }
    }
  }, 1000);
}

function setupCardActionListeners(container: HTMLDivElement) {
  // 0. Toggle Deep Focus Action
  const focusBtns = container.querySelectorAll('[data-action="focus"]');
  focusBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const target = e.currentTarget as HTMLButtonElement;
      const taskId = target.getAttribute('data-task-id');
      if (!taskId) return;
      target.disabled = true;

      try {
        await apiFetch(`/tasks/${taskId}/focus`, { method: 'PATCH' });
        await loadFeedAndStats(container);
      } catch (err: any) {
        alert(`Failed to toggle focus: ${err.message}`);
        target.disabled = false;
      }
    });
  });

  // 1. Complete Task Action
  const completeBtns = container.querySelectorAll('[data-action="complete"]');
  completeBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      if (isMidtermFreezeActive()) {
        showNotification("Operations Suspended: Task completion paused until 06 Nov 2026 for Midterms.", "error");
        openMidtermModal();
        return;
      }
      const target = e.currentTarget as HTMLButtonElement;
      const taskId = target.getAttribute('data-task-id') || '';
      const taskTitle = decodeURIComponent(target.getAttribute('data-task-title') || '');
      const estHours = parseFloat(target.getAttribute('data-task-est') || '0');
      const category = decodeURIComponent(target.getAttribute('data-task-category') || '');
      const timerMins = parseInt(target.getAttribute('data-task-timer-mins') || '0', 10);
      const timerHours = parseFloat(target.getAttribute('data-task-timer-hours') || '0');

      openCompleteTaskModal({
        taskId,
        title: taskTitle,
        estHours,
        trackedTimerMinutes: timerMins,
        trackedTimerHours: timerHours,
        category: category || null
      });
    });
  });

  // 2. Cancel Task Action
  const cancelBtns = container.querySelectorAll('[data-action="cancel"]');
  cancelBtns.forEach(btn => {
    btn.addEventListener('click', async (e) => {
      const taskId = (e.currentTarget as HTMLButtonElement).getAttribute('data-task-id');
      if (!taskId) return;

      const confirmed = window.confirm('Are you sure you want to cancel and remove this task? Any active bounties will be returned to their issuers.');
      if (!confirmed) return;

      try {
        await apiFetch(`/tasks/${taskId}`, { method: 'DELETE' });
        await loadFeedAndStats(container);
      } catch (err: any) {
        alert(`Failed to cancel task: ${err.message}`);
      }
    });
  });

  // 3. Challenge with Bounty Action
  const bountyBtns = container.querySelectorAll('[data-action="bounty"]');
  bountyBtns.forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLButtonElement;
      const taskId = target.getAttribute('data-task-id');
      const taskTitle = decodeURIComponent(target.getAttribute('data-task-title') || '');

      const quickBountyModal = document.getElementById('quick-bounty-modal');
      const taskIdInput = document.getElementById('quick-bounty-task-id') as HTMLInputElement;
      const titleDisplay = document.getElementById('bounty-modal-task-title');
      const vaultDisplay = document.getElementById('quick-bounty-vault-pts');

      if (quickBountyModal && taskIdInput) {
        taskIdInput.value = taskId || '';
        if (titleDisplay) titleDisplay.textContent = taskTitle;
        if (vaultDisplay) vaultDisplay.textContent = `${myTotalPoints} pts`;
        quickBountyModal.classList.remove('hidden');
      }
    });
  });

  // 4. Report completed peer task to Mr. Bombastic
  container.querySelectorAll('[data-action="report-task"]').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const target = e.currentTarget as HTMLButtonElement;
      const taskId = target.getAttribute('data-task-id') || '';
      const taskTitle = decodeURIComponent(target.getAttribute('data-task-title') || '');
      const userName = decodeURIComponent(target.getAttribute('data-task-owner') || 'Member');
      openReportModal({ taskId, taskTitle, userName });
    });
  });
}

function formatRelativeTime(dateStr: string): string {
  if (!dateStr) return '';
  const date = new Date(dateStr);
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - date.getTime()) / 1000);

  if (diffSec < 60) return 'Just now';
  if (diffSec < 3600) return `${Math.floor(diffSec / 60)}m ago`;
  if (diffSec < 86400) return `${Math.floor(diffSec / 3600)}h ago`;
  if (diffSec < 172800) return 'Yesterday';
  return date.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
}
