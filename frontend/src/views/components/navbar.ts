import { supabase } from '../../supabase';
import { apiFetch, updateMyPassword } from '../../api';
import { renderCreateTaskModal } from './modal';
import { renderReportModal, openReportModal, setupReportModalLogic } from './report_modal';
import { isMidtermFreezeActive, openMidtermModal } from './midterm_modal';
import { escapeHtml } from '../../utils';

export function renderChangePasswordModal(): string {
  return `
    <div id="change-pwd-modal" class="fixed inset-0 z-50 bg-[#122029]/40 dark:bg-[#050a0f]/68 backdrop-blur-md hidden flex items-center justify-center p-4">
      <div class="ios-modal-glass max-w-[400px] w-full p-6 space-y-5 rounded-[26px] relative">
        <div class="flex justify-between items-center">
          <div class="flex items-center gap-2">
            <div class="w-8 h-8 rounded-lg bg-accent/10 border border-accent/20 text-accent flex items-center justify-center">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
            </div>
            <div>
              <h3 class="text-base font-bold text-primary">Change Password</h3>
              <p class="text-xs text-body">Update your operative terminal credentials</p>
            </div>
          </div>
          <button type="button" id="close-change-pwd-btn" class="text-body hover:text-primary p-1 rounded-lg hover:bg-surface transition-colors">
            <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path></svg>
          </button>
        </div>

        <div id="change-pwd-error" class="hidden bg-rose-500/10 border border-rose-500/30 p-2.5 text-xs text-rose-500 rounded-xl text-center"></div>

        <form id="change-pwd-form" class="space-y-4">
          <div>
            <label class="block text-xs font-semibold mb-1 text-primary">New Password</label>
            <div class="relative">
              <input
                type="password"
                id="modal-new-pwd"
                required
                class="theme-input font-sans text-[13px] h-9 pl-3 pr-10 text-primary w-full"
                placeholder="••••••••"
              />
              <button
                type="button"
                id="toggle-modal-new-pwd-btn"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary p-1 focus:outline-none transition-colors"
                title="Show / Hide Password"
                aria-label="Toggle password visibility"
              >
                <svg id="modal-eye-icon-1" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
            <p class="text-[11px] text-muted mt-1">Minimum 6 characters.</p>
          </div>

          <div>
            <label class="block text-xs font-semibold mb-1 text-primary">Confirm New Password</label>
            <div class="relative">
              <input
                type="password"
                id="modal-confirm-pwd"
                required
                class="theme-input font-sans text-[13px] h-9 pl-3 pr-10 text-primary w-full"
                placeholder="••••••••"
              />
              <button
                type="button"
                id="toggle-modal-confirm-pwd-btn"
                class="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-primary p-1 focus:outline-none transition-colors"
                title="Show / Hide Password"
                aria-label="Toggle password visibility"
              >
                <svg id="modal-eye-icon-2" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                </svg>
              </button>
            </div>
          </div>

          <div class="flex justify-end gap-2 pt-2">
            <button
              type="button"
              id="cancel-change-pwd-btn"
              class="px-3 py-2 text-xs font-medium text-body hover:text-primary border border-border rounded-xl hover:bg-surface transition-all"
            >
              Cancel
            </button>
            <button
              type="submit"
              id="submit-change-pwd-btn"
              class="btn-primary text-xs font-semibold px-4 py-2 rounded-xl transition-all"
            >
              Update Password
            </button>
          </div>
        </form>
      </div>
    </div>
  `;
}

export function renderNavbar(activeTab: 'dashboard' | 'leaderboard' | 'goals' | 'analytics' | 'bounties' | 'timer'): string {
  const navPill = (tab: typeof activeTab, id: string, label: string) =>
    `<a href="#" id="${id}" class="${
      activeTab === tab
        ? 'ios-pill-active font-semibold'
        : 'text-body hover:text-primary hover:bg-white/[0.06]'
    } px-3.5 py-1.5 rounded-full text-[13px] transition-all whitespace-nowrap">${label}</a>`;

  return `
    <header class="sticky top-0 z-40 w-full h-[64px] backdrop-blur-2xl bg-[#f6efe3]/85 dark:bg-[#101a21]/78 border-b border-[#2e434f]/15 dark:border-[#fbe1b5]/10 shadow-[0_4px_20px_rgba(46,67,79,0.08)] dark:shadow-[0_4px_24px_rgba(8,15,20,0.22)] flex items-center">
      <div class="w-full mx-auto px-5 sm:px-8 flex items-center justify-between gap-4">
        <div class="flex items-center gap-6 lg:gap-8">
          <div class="flex items-center gap-2 cursor-pointer shrink-0" id="nav-brand">
            <h1 class="text-[17px] font-extrabold tracking-tight text-primary">GLAZING</h1>
          </div>
          
          <nav class="hidden md:flex items-center gap-1 ios-segmented !rounded-full !p-1">
            ${navPill('dashboard', 'nav-dashboard', 'Activity Feed')}
            ${navPill('leaderboard', 'nav-leaderboard', 'Leaderboard')}
            ${navPill('goals', 'nav-goals', 'Goals')}
            ${navPill('timer', 'nav-timer', 'Pomodoro')}
            ${navPill('analytics', 'nav-analytics', 'Analytics')}
            ${navPill('bounties', 'nav-bounties', 'Bounties')}
          </nav>
        </div>
        
        <div class="flex items-center gap-2.5 sm:gap-3 shrink-0">
           <!-- Theme Toggle Button -->
           <button id="dark-mode-toggle" class="ios-btn-glass w-9 h-9 flex items-center justify-center cursor-pointer" title="Toggle Theme" aria-label="Toggle Theme">
             <svg class="w-4 h-4 dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path></svg>
             <svg class="w-4 h-4 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
           </button>

           <!-- Report to Mr. Bombastic (Available to all users) -->
           <button id="nav-report-bombastic-btn" type="button" class="ios-btn-glass h-9 px-3 flex items-center gap-1.5 text-xs font-medium cursor-pointer" title="Report to Mr. Bombastic" aria-label="Report to Mr. Bombastic">
             <svg class="w-3.5 h-3.5 text-[#e07b3c] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z"/></svg>
             <span class="hidden lg:inline">Report</span>
           </button>

           <!-- Global Initialize Task Button (Available across all authenticated views) -->
           <button id="open-modal-btn" class="rounded-full text-xs font-semibold py-2 px-4 bg-[#2e434f] hover:bg-[#3a5463] text-[#fbe1b5] dark:bg-[#6c96a8]/90 dark:hover:bg-[#6c96a8] dark:text-[#101a21] border border-[#2e434f]/20 dark:border-[#fbe1b5]/30 shadow-[inset_0_1px_0_rgba(255,255,255,0.25),0_4px_14px_rgba(46,67,79,0.2)] transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer">
             <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
               <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.5" d="M12 4v16m8-8H4"></path>
             </svg>
             <span class="hidden sm:inline">Initialize Task</span>
             <span class="sm:hidden">Task</span>
           </button>
           
           <!-- Profile Dropdown (anchored near right edge) -->
           <div class="relative">
              <button id="profile-dropdown-btn" class="ios-btn-glass flex items-center gap-2.5 py-1 pl-1.5 pr-3 cursor-pointer">
                <div class="w-7 h-7 rounded-full bg-[#6c96a8]/20 dark:bg-[#6c96a8]/25 border border-[#2e434f]/20 dark:border-[#fbe1b5]/25 text-primary flex items-center justify-center overflow-hidden">
                  <span id="profile-initial" class="text-xs font-bold font-mono">U</span>
                </div>
                <span id="profile-name" class="text-[13px] font-semibold text-primary max-w-[120px] truncate hidden sm:inline">User</span>
                <svg class="w-3.5 h-3.5 opacity-70 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"></path></svg>
              </button>
              
              <div id="profile-dropdown-menu" class="hidden absolute right-0 mt-2.5 w-60 rounded-2xl backdrop-blur-2xl bg-[#fbf6ec]/95 dark:bg-[#16232c]/88 border border-[#2e434f]/15 dark:border-[#fbe1b5]/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.75),0_20px_50px_rgba(46,67,79,0.18)] dark:shadow-[inset_0_1px_0_rgba(251,225,181,0.16),0_20px_50px_rgba(6,12,17,0.5)] z-50 p-2 origin-top-right">
                <div class="px-3 py-2.5 mb-1 rounded-xl bg-[#2e434f]/[0.08] dark:bg-[#2e434f]/45 border border-[#2e434f]/12 dark:border-[#fbe1b5]/10">
                   <p class="text-[10px] text-body uppercase font-mono tracking-wider opacity-75">Signed in as</p>
                   <p id="profile-email" class="text-xs text-primary font-semibold truncate mt-0.5">...</p>
                </div>

                <div class="space-y-0.5 py-1">
                  <a href="#" id="menu-dashboard" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-body hover:text-primary hover:bg-[#6c96a8]/15 transition-colors">
                    <svg class="w-4 h-4 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M4 6h16M4 12h16M4 18h10"/></svg>
                    <span>Activity Feed</span>
                  </a>
                  <a href="#" id="menu-leaderboard" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-body hover:text-primary hover:bg-[#6c96a8]/15 transition-colors">
                    <svg class="w-4 h-4 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/></svg>
                    <span>Leaderboard</span>
                  </a>
                  <a href="#" id="menu-goals" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-body hover:text-primary hover:bg-[#6c96a8]/15 transition-colors">
                    <svg class="w-4 h-4 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><circle cx="12" cy="12" r="9" stroke-width="1.8"/><circle cx="12" cy="12" r="4" stroke-width="1.8"/></svg>
                    <span>Objectives & Goals</span>
                  </a>
                  <a href="#" id="menu-timer" class="flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-body hover:text-primary hover:bg-[#6c96a8]/15 transition-colors">
                    <svg class="w-4 h-4 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/></svg>
                    <span>Pomodoro Timer</span>
                  </a>
                  <a href="#/bombastic" id="menu-bombastic" class="hidden flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-[#f89254] font-mono font-medium hover:bg-[#f89254]/15 transition-colors">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z"/><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z"/></svg>
                    <span>Overseer Cockpit</span>
                  </a>
                </div>

                <div class="border-t border-[#2e434f]/12 dark:border-[#fbe1b5]/10 my-1"></div>

                <div class="space-y-0.5 pt-0.5">
                  <button type="button" id="menu-report-bombastic" class="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-primary hover:bg-[#f89254]/15 transition-colors cursor-pointer">
                    <svg class="w-4 h-4 text-[#e07b3c] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M3 21v-4m0 0V5a2 2 0 012-2h6.5l1 1H21l-3 6 3 6h-8.5l-1-1H5a2 2 0 00-2 2z"/></svg>
                    <span>Report to Mr. Bombastic</span>
                  </button>
                  <button type="button" id="menu-change-pwd" class="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-primary hover:bg-[#6c96a8]/15 transition-colors cursor-pointer">
                    <svg class="w-4 h-4 opacity-75 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"/></svg>
                    <span>Change Password</span>
                  </button>
                  <button id="logout-btn" class="w-full text-left flex items-center gap-2.5 px-3 py-2 rounded-xl text-[13px] text-[#f89254] hover:bg-[#f89254]/15 transition-colors font-semibold cursor-pointer">
                    <svg class="w-4 h-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1"/></svg>
                    <span>Sign Out</span>
                  </button>
                </div>
              </div>
           </div>
        </div>
      </div>
    </header>

    <!-- Global Modals Mounted with Navbar -->
    ${renderCreateTaskModal()}
    ${renderChangePasswordModal()}
    ${renderReportModal()}
  `;
}


export function showNotification(message: string, type: 'success' | 'error' = 'success') {
  let toastContainer = document.getElementById('global-toast-container');
  if (!toastContainer) {
    toastContainer = document.createElement('div');
    toastContainer.id = 'global-toast-container';
    toastContainer.className = 'fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-md w-full pointer-events-none px-4 sm:px-0';
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement('div');
  const isSuccess = type === 'success';
  const bg = isSuccess
    ? 'bg-[#0a1410]/95 border-emerald-500/40 text-emerald-200 shadow-[0_10px_35px_rgba(16,185,129,0.15)]'
    : 'bg-[#150a0d]/95 border-rose-500/40 text-rose-200 shadow-[0_10px_35px_rgba(244,63,94,0.18)]';
  const icon = isSuccess ? '✓' : '⚠️';
  const iconBg = isSuccess ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' : 'bg-rose-500/20 text-rose-400 border border-rose-500/30';

  toast.className = `p-3.5 px-4 rounded-2xl backdrop-blur-xl font-mono text-xs flex items-start gap-3 transform translate-y-3 opacity-0 transition-all duration-300 pointer-events-auto border ${bg}`;
  toast.innerHTML = `
    <div class="w-6 h-6 rounded-lg ${iconBg} flex items-center justify-center text-xs font-bold shrink-0 mt-0.5">
      ${icon}
    </div>
    <div class="flex-1 min-w-0 text-xs leading-relaxed font-medium">
      ${escapeHtml(message)}
    </div>
    <button type="button" class="text-zinc-500 hover:text-white p-0.5 shrink-0 transition-colors" onclick="this.parentElement.remove()">✕</button>
  `;

  toastContainer.appendChild(toast);

  requestAnimationFrame(() => {
    toast.classList.remove('translate-y-3', 'opacity-0');
  });

  const timer = setTimeout(() => {
    toast.classList.add('translate-y-3', 'opacity-0');
    setTimeout(() => toast.remove(), 300);
  }, 5000);

  toast.addEventListener('mouseenter', () => clearTimeout(timer));
}

export function setupNavbarLogic(navigateFn: (route: string) => void) {
  // Navigation Routing
  const routes = ['dashboard', 'leaderboard', 'goals', 'timer', 'analytics', 'bounties'];
  
  const brand = document.getElementById('nav-brand');
  if (brand) brand.addEventListener('click', () => navigateFn('dashboard'));

  routes.forEach(r => {
    const navLink = document.getElementById(`nav-${r}`);
    if (navLink) {
      navLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateFn(r);
      });
    }

    const menuLink = document.getElementById(`menu-${r}`);
    if (menuLink) {
      menuLink.addEventListener('click', (e) => {
        e.preventDefault();
        navigateFn(r);
      });
    }
  });

  // Dark Mode Toggle
  const darkToggle = document.getElementById('dark-mode-toggle');
  if (darkToggle) {
    darkToggle.addEventListener('click', (e) => {
      e.stopPropagation();
      document.documentElement.classList.toggle('dark');
      const isDark = document.documentElement.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  // Profile Dropdown Toggle
  const profileDropdownBtn = document.getElementById('profile-dropdown-btn');
  const profileDropdownMenu = document.getElementById('profile-dropdown-menu');
  if (profileDropdownBtn && profileDropdownMenu) {
    profileDropdownBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdownMenu.classList.toggle('hidden');
    });

    document.addEventListener('click', () => {
      if (!profileDropdownMenu.classList.contains('hidden')) {
        profileDropdownMenu.classList.add('hidden');
      }
    });
  }

  // Report to Mr. Bombastic (Available to ALL users)
  setupReportModalLogic();
  const menuReportBombastic = document.getElementById('menu-report-bombastic');
  if (menuReportBombastic) {
    menuReportBombastic.addEventListener('click', (e) => {
      e.stopPropagation();
      profileDropdownMenu?.classList.add('hidden');
      openReportModal();
    });
  }
  const navReportBombasticBtn = document.getElementById('nav-report-bombastic-btn');
  if (navReportBombasticBtn) {
    navReportBombasticBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      openReportModal();
    });
  }

  // Populate User Profile & Initial
  const nameEl = document.getElementById('profile-name');
  const initialEl = document.getElementById('profile-initial');
  const emailEl = document.getElementById('profile-email');

  supabase.auth.getSession().then(({ data: { session } }) => {
    if (session?.user) {
      const email = session.user.email || '';
      if (emailEl) emailEl.textContent = email;

      const fallbackName = email.split('@')[0] || 'User';
      const fallbackInitial = fallbackName.charAt(0).toUpperCase();

      if (nameEl && (!nameEl.textContent || nameEl.textContent === 'Loading...' || nameEl.textContent === 'User')) {
        nameEl.textContent = fallbackName.charAt(0).toUpperCase() + fallbackName.slice(1);
      }
      if (initialEl && (!initialEl.textContent || initialEl.textContent === 'U')) {
        initialEl.textContent = fallbackInitial;
      }

      if (email.toLowerCase() === 'adityash@glazing.com') {
        const menuBombastic = document.getElementById('menu-bombastic');
        if (menuBombastic) {
          menuBombastic.classList.remove('hidden');
          menuBombastic.addEventListener('click', (e) => {
            e.preventDefault();
            navigateFn('bombastic');
          });
        }
      }
    }
  });


  apiFetch('/users/me')
    .then((user: any) => {
      if (user && user.display_name) {
        if (nameEl) nameEl.textContent = user.display_name;
        if (initialEl) initialEl.textContent = user.display_name.charAt(0).toUpperCase();
      }
    })
    .catch((err) => {
      console.error("Profile fetch error:", err);
    });

  // Logout handler
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', async () => {
      await supabase.auth.signOut();
      navigateFn('login');
    });
  }

  // --- Global Task Initialization Modal Logic ---
  const modal = document.getElementById('create-task-modal') as HTMLDivElement;
  const openModalBtn = document.getElementById('open-modal-btn') as HTMLButtonElement;
  const closeModalBtn = document.getElementById('close-modal-btn') as HTMLButtonElement;
  const createTaskForm = document.getElementById('create-task-form') as HTMLFormElement;

  const getGoalRate = (cat: string): number => {
    const c = (cat || '').toLowerCase();
    if (c.includes('dsa')) return 15;
    if (c.includes('dev') || c.includes('coding') || c.includes('career')) return 12.5;
    if (c.includes('college') || c.includes('studies') || c.includes('learning') || c.includes('work')) return 10;
    return 5;
  };

  const goalSelect = document.getElementById('task-goal-id') as HTMLSelectElement | null;
  const xpPreviewEl = document.getElementById('create-task-xp-preview');
  const cancelTaskBtn = document.getElementById('cancel-task-btn') as HTMLButtonElement | null;
  const taskTitleInput = document.getElementById('task-title') as HTMLInputElement | null;

  const updateCreateXpPreview = () => {
    if (!xpPreviewEl) return;
    const selectedOpt = goalSelect?.selectedOptions?.[0];
    const rate = parseFloat(selectedOpt?.getAttribute('data-rate') || '5') || 5;
    const estHours = parseFloat((document.getElementById('task-est') as HTMLInputElement | null)?.value || '1') || 1;
    const pts = Math.round(estHours * rate * 10) / 10;
    xpPreviewEl.textContent = `+${pts.toFixed(1)} pts`;
  };

  const openCreateTaskModal = async () => {
    if (!modal) return;
    if (isMidtermFreezeActive()) {
      showNotification("Operations Suspended: Glazing has stopped validating actions until 06 Nov 2026 for Midterms.", "error");
      openMidtermModal();
      return;
    }
    modal.classList.remove('hidden');
    requestAnimationFrame(() => {
      modal.setAttribute('data-state', 'open');
      taskTitleInput?.focus();
    });
    setCreateDigitalTime(1, 0);
    await populateGoalDropdown();
    updateCreateXpPreview();
  };

  const closeCreateTaskModal = () => {
    if (!modal || modal.classList.contains('hidden')) return;
    modal.setAttribute('data-state', 'closing');
    setTimeout(() => {
      modal.classList.add('hidden');
      modal.setAttribute('data-state', 'closed');
    }, 160);
  };

  const populateGoalDropdown = async () => {
    const select = document.getElementById('task-goal-id') as HTMLSelectElement;
    if (select) {
      try {
        const goals = await apiFetch('/goals');
        select.innerHTML = '<option value="" data-rate="5">No linked goal (5 pts/hr)</option>' +
          goals.map((g: any) => {
            const privBadge = g.is_private ? '[Private] ' : '';
            const rateNum = getGoalRate(g.category);
            const catLabel = g.category ? ` (${escapeHtml(g.category)} · ${rateNum} pts/hr)` : '';
            return `<option value="${escapeHtml(g.id)}" data-rate="${rateNum}">${privBadge}${escapeHtml(g.title)}${catLabel}</option>`;
          }).join('');
      } catch (e) {
        console.error("Failed to load goals into task modal:", e);
      }
    }
  };

  if (openModalBtn && modal) {
    openModalBtn.addEventListener('click', openCreateTaskModal);
  }

  goalSelect?.addEventListener('change', updateCreateXpPreview);

  // --- Initialize Task Visual Time HUD Logic ---
  const taskEstInput = document.getElementById('task-est') as HTMLInputElement;
  const createHoursInput = document.getElementById('create-task-hours') as HTMLInputElement;
  const createMinsInput = document.getElementById('create-task-minutes') as HTMLInputElement;
  const createTimeEquiv = document.getElementById('create-task-time-equiv');

  const syncPresetActiveState = (hours: number, minutes: number) => {
    document.querySelectorAll('.create-preset-set').forEach(btn => {
      const ph = parseInt(btn.getAttribute('data-h') || '0', 10) || 0;
      const pm = parseInt(btn.getAttribute('data-m') || '0', 10) || 0;
      btn.classList.toggle('ios-preset-chip-active', ph === hours && pm === minutes);
    });
  };

  const setCreateDigitalTime = (h: number, m: number) => {
    let hours = Math.max(0, Math.min(12, h));
    let minutes = Math.max(0, Math.min(59, m));
    if (hours === 0 && minutes < 5) minutes = 5;

    if (createHoursInput) createHoursInput.value = String(hours).padStart(2, '0');
    if (createMinsInput) createMinsInput.value = String(minutes).padStart(2, '0');

    const totalDec = Math.round((hours + (minutes / 60.0)) * 100) / 100;
    if (taskEstInput) taskEstInput.value = String(Math.max(0.1, totalDec));
    if (createTimeEquiv) {
      createTimeEquiv.textContent = `${hours}h ${String(minutes).padStart(2, '0')}m · ${totalDec.toFixed(2)}h`;
    }
    syncPresetActiveState(hours, minutes);
    updateCreateXpPreview();
  };

  createHoursInput?.addEventListener('input', () => {
    setCreateDigitalTime(parseInt(createHoursInput.value) || 0, parseInt(createMinsInput?.value || '0') || 0);
  });

  createMinsInput?.addEventListener('input', () => {
    let m = parseInt(createMinsInput.value) || 0;
    let h = parseInt(createHoursInput?.value || '0') || 0;
    if (m >= 60) {
      h += Math.floor(m / 60);
      m = m % 60;
    }
    setCreateDigitalTime(h, m);
  });

  document.getElementById('create-btn-inc-hour')?.addEventListener('click', () => {
    const curH = parseInt(createHoursInput?.value || '0') || 0;
    const curM = parseInt(createMinsInput?.value || '0') || 0;
    setCreateDigitalTime(curH + 1, curM);
  });

  document.getElementById('create-btn-dec-hour')?.addEventListener('click', () => {
    const curH = parseInt(createHoursInput?.value || '0') || 0;
    const curM = parseInt(createMinsInput?.value || '0') || 0;
    setCreateDigitalTime(Math.max(0, curH - 1), curM);
  });

  document.getElementById('create-btn-inc-min')?.addEventListener('click', () => {
    const curH = parseInt(createHoursInput?.value || '0') || 0;
    const curM = parseInt(createMinsInput?.value || '0') || 0;
    let nextM = curM + 5;
    let nextH = curH;
    if (nextM >= 60) {
      nextH += 1;
      nextM -= 60;
    }
    setCreateDigitalTime(nextH, nextM);
  });

  document.getElementById('create-btn-dec-min')?.addEventListener('click', () => {
    const curH = parseInt(createHoursInput?.value || '0') || 0;
    const curM = parseInt(createMinsInput?.value || '0') || 0;
    let nextM = curM - 5;
    let nextH = curH;
    if (nextM < 0) {
      if (nextH > 0) {
        nextH -= 1;
        nextM += 60;
      } else {
        nextM = 0;
      }
    }
    setCreateDigitalTime(nextH, nextM);
  });

  document.querySelectorAll('.create-quick-add').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const minsToAdd = parseInt((e.currentTarget as HTMLElement).getAttribute('data-mins') || '15') || 15;
      const curH = parseInt(createHoursInput?.value || '0') || 0;
      const curM = parseInt(createMinsInput?.value || '0') || 0;
      const totalM = (curH * 60) + curM + minsToAdd;
      setCreateDigitalTime(Math.floor(totalM / 60), totalM % 60);
    });
  });

  document.querySelectorAll('.create-preset-set').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const h = parseInt((e.currentTarget as HTMLElement).getAttribute('data-h') || '0') || 0;
      const m = parseInt((e.currentTarget as HTMLElement).getAttribute('data-m') || '0') || 0;
      setCreateDigitalTime(h, m);
    });
  });

  if (closeModalBtn && modal) {
    closeModalBtn.addEventListener('click', closeCreateTaskModal);
  }

  if (cancelTaskBtn && modal) {
    cancelTaskBtn.addEventListener('click', closeCreateTaskModal);
  }

  if (modal) {
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeCreateTaskModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !modal.classList.contains('hidden')) {
        closeCreateTaskModal();
      }
    });
  }

  if (createTaskForm) {
    createTaskForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (isMidtermFreezeActive()) {
        showNotification("Operations Suspended: Task creation paused until 06 Nov 2026 for Midterms.", "error");
        openMidtermModal();
        return;
      }
      const submitBtn = document.getElementById('submit-task-btn') as HTMLButtonElement;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Creating...';

      const title = (document.getElementById('task-title') as HTMLInputElement).value;
      const estHours = parseFloat((document.getElementById('task-est') as HTMLInputElement).value);
      const isPrivate = (document.getElementById('task-private') as HTMLInputElement).checked;
      const goalId = (document.getElementById('task-goal-id') as HTMLSelectElement).value;

      try {
        const createdTask = await apiFetch('/tasks', {
          method: 'POST',
          body: JSON.stringify({
            title: title,
            estimated_hours: estHours,
            is_private: isPrivate,
            goal_id: goalId || null
          })
        });

        closeCreateTaskModal();
        createTaskForm.reset();
        setCreateDigitalTime(1, 0);
        showNotification(`Task "${title}" created`);

        // Notify page views that a task was created
        window.dispatchEvent(new CustomEvent('task-created', { detail: createdTask }));
      } catch (err: any) {
        showNotification(`Failed to initialize task: ${err.message}`, 'error');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Create Task';
      }
    });
  }

  // Change Password Modal Logic
  const changePwdModal = document.getElementById('change-pwd-modal') as HTMLDivElement;
  const menuChangePwd = document.getElementById('menu-change-pwd') as HTMLButtonElement;
  const closeChangePwdBtn = document.getElementById('close-change-pwd-btn') as HTMLButtonElement;
  const cancelChangePwdBtn = document.getElementById('cancel-change-pwd-btn') as HTMLButtonElement;
  const changePwdForm = document.getElementById('change-pwd-form') as HTMLFormElement;
  const changePwdError = document.getElementById('change-pwd-error') as HTMLDivElement;

  const modalNewPwd = document.getElementById('modal-new-pwd') as HTMLInputElement;
  const modalConfirmPwd = document.getElementById('modal-confirm-pwd') as HTMLInputElement;
  const toggleModalNewPwdBtn = document.getElementById('toggle-modal-new-pwd-btn') as HTMLButtonElement;
  const toggleModalConfirmPwdBtn = document.getElementById('toggle-modal-confirm-pwd-btn') as HTMLButtonElement;
  const modalEyeIcon1 = document.getElementById('modal-eye-icon-1') as unknown as SVGElement;
  const modalEyeIcon2 = document.getElementById('modal-eye-icon-2') as unknown as SVGElement;

  const EYE_OPEN = `
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  `;
  const EYE_CLOSED = `
    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
  `;

  function setupEyeToggle(button: HTMLButtonElement, input: HTMLInputElement, icon: SVGElement) {
    if (!button || !input || !icon) return;
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      icon.innerHTML = isPassword ? EYE_CLOSED : EYE_OPEN;
    });
  }

  setupEyeToggle(toggleModalNewPwdBtn, modalNewPwd, modalEyeIcon1);
  setupEyeToggle(toggleModalConfirmPwdBtn, modalConfirmPwd, modalEyeIcon2);

  if (menuChangePwd && changePwdModal) {
    menuChangePwd.addEventListener('click', () => {
      profileDropdownMenu?.classList.add('hidden');
      changePwdModal.classList.remove('hidden');
      changePwdError?.classList.add('hidden');
      changePwdForm?.reset();
    });
  }

  const hideChangePwdModal = () => {
    if (changePwdModal) changePwdModal.classList.add('hidden');
  };

  if (closeChangePwdBtn) closeChangePwdBtn.addEventListener('click', hideChangePwdModal);
  if (cancelChangePwdBtn) cancelChangePwdBtn.addEventListener('click', hideChangePwdModal);
  if (changePwdModal) {
    changePwdModal.addEventListener('click', (e) => {
      if (e.target === changePwdModal) hideChangePwdModal();
    });
  }

  if (changePwdForm) {
    changePwdForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const pwd = modalNewPwd.value;
      const confirm = modalConfirmPwd.value;

      if (pwd.length < 6) {
        changePwdError.textContent = 'Password must be at least 6 characters.';
        changePwdError.classList.remove('hidden');
        return;
      }

      if (pwd !== confirm) {
        changePwdError.textContent = 'Passwords do not match.';
        changePwdError.classList.remove('hidden');
        return;
      }

      const submitBtn = document.getElementById('submit-change-pwd-btn') as HTMLButtonElement;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Updating...';

      try {
        await updateMyPassword(pwd);
        hideChangePwdModal();
        showNotification('🔒 Password successfully updated in database!');
      } catch (err: any) {
        changePwdError.textContent = `Error: ${err.message || 'Failed to update'}`;
        changePwdError.classList.remove('hidden');
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = 'Update Password';
      }
    });
  }
}

