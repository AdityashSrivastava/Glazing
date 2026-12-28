import { supabase } from '../supabase';
import { setOperativePassword, warmupBackend } from '../api';

type AuthMode = 'signin' | 'reset';

export function renderLogin(): string {
  return `
    <div class="min-h-screen w-full flex flex-col justify-between px-6 py-5 sm:px-10 sm:py-6 ios-canvas relative font-sans selection:bg-accent/20 selection:text-accent overflow-y-auto page-fade-in">
      
      <!-- Minimal Top Bar -->
      <header class="w-full max-w-6xl mx-auto flex justify-between items-center z-10 shrink-0">
        <a href="#" id="brand-logo-link" class="text-[17px] font-extrabold tracking-tight text-primary hover:opacity-80 transition-opacity">
          GLAZING
        </a>

        <div class="flex items-center gap-2.5">
          <button
            type="button"
            id="dark-mode-toggle"
            class="ios-btn-glass w-9 h-9 flex items-center justify-center cursor-pointer"
            title="Toggle theme"
            aria-label="Toggle theme"
          >
            <svg class="w-4 h-4 dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
            <svg class="w-4 h-4 hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
            </svg>
          </button>
          <a
            href="#"
            id="back-to-home"
            class="ios-btn-glass text-xs font-medium flex items-center px-3.5 h-9"
          >
            <span class="mr-1.5">&larr;</span> Home
          </a>
        </div>
      </header>

      <!-- Editorial Asymmetric Split Layout -->
      <main class="w-full max-w-6xl mx-auto flex-1 grid grid-cols-1 lg:grid-cols-12 items-center gap-10 lg:gap-12 py-8 z-10">
        
        <!-- Left Side: Quiet Typography & Squad Mark -->
        <div class="lg:col-span-7 flex flex-col justify-center space-y-6 text-left max-w-xl">
          <h2 class="text-4xl sm:text-5xl lg:text-[56px] font-extrabold tracking-[-0.035em] leading-[1.06] text-[#121d24] dark:text-[#fbe1b5]">
            Back to<br />
            <span class="text-[#5c8597] dark:text-[#8eb9cb]">the board.</span>
          </h2>
          <p class="text-[15px] sm:text-base text-[#475b66] dark:text-[#b6c6cd] leading-relaxed max-w-md">
            Sign in with your squad email to log work, check the daily standings, and settle the week.
          </p>

          <!-- Subtle Member Initials Row -->
          <div class="flex items-center gap-3 pt-1">
            <div class="flex -space-x-2">
              <span class="w-8 h-8 rounded-full bg-[#2e434f] text-[#fbe1b5] dark:bg-[#6c96a8]/35 dark:text-[#fbe1b5] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">A</span>
              <span class="w-8 h-8 rounded-full bg-[#6c96a8] text-white dark:bg-[#8da249]/40 dark:text-[#fbe1b5] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">M</span>
              <span class="w-8 h-8 rounded-full bg-[#8da249] text-white dark:bg-[#f89254]/40 dark:text-[#fbe1b5] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">S</span>
              <span class="w-8 h-8 rounded-full bg-[#e07b3c] text-white dark:bg-[#fbe1b5]/25 dark:text-[#fbe1b5] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">P</span>
              <span class="w-8 h-8 rounded-full bg-[#475b66] text-[#fbe1b5] dark:bg-[#6c96a8]/25 dark:text-[#c7d5db] text-[11px] font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">H</span>
              <span class="w-8 h-8 rounded-full bg-[#5c8597]/25 text-[#1f2e37] dark:bg-white/10 dark:text-[#fbe1b5] text-[11px] font-mono font-bold flex items-center justify-center ring-2 ring-[#f6efe3] dark:ring-[#121d24]">+3</span>
            </div>
            <span class="text-xs font-medium text-[#475b66] dark:text-[#9eb3bd]">Private squad workspace</span>
          </div>
        </div>

        <!-- Right Side: Tactile Glass Sign-in Surface -->
        <div class="lg:col-span-5 w-full flex justify-start lg:justify-end">
          <div class="w-full max-w-[430px] p-7 sm:p-9 rounded-[28px] space-y-6 bg-white/75 dark:bg-[#17242c]/72 backdrop-blur-2xl border border-white/80 dark:border-[#fbe1b5]/16 shadow-[inset_0_1px_0_rgba(255,255,255,0.92),0_24px_60px_rgba(46,67,79,0.12)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.14),0_28px_68px_rgba(4,9,14,0.52)]">
            
            <!-- Header Text -->
            <div class="space-y-1">
              <h1 id="auth-title" class="text-xl font-bold tracking-tight text-[#121d24] dark:text-[#fbe1b5]">
                Sign in
              </h1>
              <p id="auth-subtitle" class="text-xs text-[#4f6470] dark:text-[#9eb3bd]">
                Use your @glazing.com account.
              </p>
            </div>

            <!-- Reset Password Banner (Visible only in Reset mode) -->
            <div id="reset-banner" class="hidden flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#6c96a8]/15 border border-[#6c96a8]/30 text-xs">
              <span class="text-[#121d24] dark:text-[#fbe1b5] font-semibold">Reset or Set Password</span>
              <button
                type="button"
                id="cancel-reset-btn"
                class="text-[#2e5a6e] dark:text-[#8eb9cb] hover:underline font-semibold focus:outline-none cursor-pointer"
              >
                Cancel
              </button>
            </div>

            <!-- Inline Status Alerts -->
            <div
              id="auth-error"
              role="alert"
              class="hidden p-3 text-xs text-rose-700 dark:text-rose-200 bg-rose-500/12 border border-rose-500/25 rounded-xl text-center font-medium leading-relaxed"
            ></div>

            <div
              id="auth-success"
              role="status"
              class="hidden p-3 text-xs text-[#3e4f1b] dark:text-[#d4e0a8] bg-[#8da249]/16 border border-[#748838]/30 rounded-xl text-center font-medium leading-relaxed"
            ></div>

            <!-- Auth Form -->
            <form id="auth-form" class="space-y-4" novalidate>
              
              <!-- Email Address -->
              <div class="space-y-1.5">
                <label for="email-input" class="block text-xs font-semibold text-[#2e434f] dark:text-[#c7d5db]">
                  Email
                </label>
                <input
                  type="email"
                  id="email-input"
                  required
                  autocomplete="email"
                  class="w-full h-11 px-4 rounded-xl bg-white/85 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#62757f]/70 dark:placeholder:text-[#8aa0ab]/60 focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/22 transition-all"
                  placeholder="name@glazing.com"
                />
              </div>

              <!-- Current Password (Reset Mode Only) -->
              <div id="current-pwd-container" class="hidden space-y-1.5">
                <div class="flex items-center justify-between">
                  <label for="current-password-input" class="block text-xs font-semibold text-[#2e434f] dark:text-[#c7d5db]">
                    Current password
                  </label>
                  <span class="text-[11px] text-[#5c707a] dark:text-[#8aa0ab]">Leave blank if first time</span>
                </div>
                <div class="relative">
                  <input
                    type="password"
                    id="current-password-input"
                    autocomplete="current-password"
                    class="w-full h-11 px-4 pr-11 rounded-xl bg-white/85 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#62757f]/70 dark:placeholder:text-[#8aa0ab]/60 focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/22 transition-all"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    id="toggle-current-password-btn"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#4f6470] dark:text-[#9eb3bd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors rounded-lg cursor-pointer"
                    title="Toggle password visibility"
                    aria-label="Toggle password visibility"
                  >
                    <svg id="current-eye-icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Password Field with View Toggle -->
              <div class="space-y-1.5">
                <div class="flex items-center justify-between">
                  <label for="password-input" id="pwd-label" class="block text-xs font-semibold text-[#2e434f] dark:text-[#c7d5db]">
                    Password
                  </label>
                  <button
                    type="button"
                    id="forgot-password-link"
                    class="text-xs text-[#2e5a6e] dark:text-[#8eb9cb] hover:underline font-medium focus:outline-none cursor-pointer"
                  >
                    Forgot password?
                  </button>
                </div>
                <div class="relative">
                  <input
                    type="password"
                    id="password-input"
                    required
                    autocomplete="current-password"
                    class="w-full h-11 px-4 pr-11 rounded-xl bg-white/85 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#62757f]/70 dark:placeholder:text-[#8aa0ab]/60 focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/22 transition-all"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    id="toggle-password-btn"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#4f6470] dark:text-[#9eb3bd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors rounded-lg cursor-pointer"
                    title="Toggle password visibility"
                    aria-label="Toggle password visibility"
                  >
                    <svg id="eye-icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Confirm Password (Reset Mode Only) -->
              <div id="confirm-pwd-container" class="hidden space-y-1.5">
                <label for="confirm-password-input" class="block text-xs font-semibold text-[#2e434f] dark:text-[#c7d5db]">
                  Confirm password
                </label>
                <div class="relative">
                  <input
                    type="password"
                    id="confirm-password-input"
                    autocomplete="new-password"
                    class="w-full h-11 px-4 pr-11 rounded-xl bg-white/85 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#62757f]/70 dark:placeholder:text-[#8aa0ab]/60 focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/22 transition-all"
                    placeholder="••••••••••••"
                  />
                  <button
                    type="button"
                    id="toggle-confirm-password-btn"
                    class="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-[#4f6470] dark:text-[#9eb3bd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors rounded-lg cursor-pointer"
                    title="Toggle password visibility"
                    aria-label="Toggle password visibility"
                  >
                    <svg id="confirm-eye-icon" class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                    </svg>
                  </button>
                </div>
              </div>

              <!-- Submit Button -->
              <button
                type="submit"
                id="submit-btn"
                class="btn-tactile w-full h-11 flex items-center justify-center text-sm font-semibold rounded-full bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#6c96a8] dark:hover:bg-[#7da6b8] text-[#fbe1b5] dark:text-[#101a21] shadow-[inset_0_1px_0_rgba(255,255,255,0.22),0_10px_24px_rgba(16,26,33,0.2)] transition-all disabled:opacity-60 disabled:cursor-not-allowed mt-2 cursor-pointer"
              >
                <svg id="submit-spinner" class="hidden animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <span id="submit-btn-text">Sign in</span>
              </button>

              <!-- Toggle Mode Link -->
              <div class="text-center pt-1">
                <button
                  type="button"
                  id="switch-mode-link"
                  class="text-xs text-[#4f6470] dark:text-[#9eb3bd] hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-colors focus:outline-none cursor-pointer"
                >
                  First time or new password? <span class="text-[#2e5a6e] dark:text-[#8eb9cb] font-semibold hover:underline">Set password &rarr;</span>
                </button>
              </div>
            </form>

          </div>
        </div>
      </main>

      <!-- Spacer for vertical balance -->
      <div class="h-4 shrink-0"></div>

    </div>
  `;
}

const EYE_OPEN_SVG = `
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
`;

const EYE_CLOSED_SVG = `
  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l18 18" />
`;

export function setupLoginLogic(navigateFn: (route: string) => void) {
  warmupBackend();
  let currentMode: AuthMode = 'signin';

  // Elements
  const form = document.getElementById('auth-form') as HTMLFormElement;
  const emailInput = document.getElementById('email-input') as HTMLInputElement;
  const passwordInput = document.getElementById('password-input') as HTMLInputElement;
  const confirmPasswordInput = document.getElementById('confirm-password-input') as HTMLInputElement;
  const currentPasswordInput = document.getElementById('current-password-input') as HTMLInputElement;
  
  const currentContainer = document.getElementById('current-pwd-container') as HTMLDivElement;
  const confirmContainer = document.getElementById('confirm-pwd-container') as HTMLDivElement;
  const forgotPasswordLink = document.getElementById('forgot-password-link') as HTMLButtonElement;
  
  const resetBanner = document.getElementById('reset-banner') as HTMLDivElement;
  const cancelResetBtn = document.getElementById('cancel-reset-btn') as HTMLButtonElement;
  
  const titleEl = document.getElementById('auth-title') as HTMLElement;
  const subtitleEl = document.getElementById('auth-subtitle') as HTMLElement;
  const pwdLabel = document.getElementById('pwd-label') as HTMLElement;
  const submitBtn = document.getElementById('submit-btn') as HTMLButtonElement;
  const submitBtnText = document.getElementById('submit-btn-text') as HTMLElement;
  const submitSpinner = document.getElementById('submit-spinner') as HTMLElement;
  const switchModeLink = document.getElementById('switch-mode-link') as HTMLButtonElement;
  
  const errorDiv = document.getElementById('auth-error') as HTMLDivElement;
  const successDiv = document.getElementById('auth-success') as HTMLDivElement;
  
  const backToHome = document.getElementById('back-to-home') as HTMLAnchorElement;
  const brandLogoLink = document.getElementById('brand-logo-link') as HTMLAnchorElement;
  const darkToggle = document.getElementById('dark-mode-toggle');

  const togglePasswordBtn = document.getElementById('toggle-password-btn') as HTMLButtonElement;
  const eyeIcon = document.getElementById('eye-icon') as unknown as SVGElement;
  const toggleCurrentPasswordBtn = document.getElementById('toggle-current-password-btn') as HTMLButtonElement;
  const currentEyeIcon = document.getElementById('current-eye-icon') as unknown as SVGElement;
  const toggleConfirmPasswordBtn = document.getElementById('toggle-confirm-password-btn') as HTMLButtonElement;
  const confirmEyeIcon = document.getElementById('confirm-eye-icon') as unknown as SVGElement;

  // Backend warmup on input focus
  emailInput?.addEventListener('focus', () => warmupBackend(), { once: true });
  passwordInput?.addEventListener('focus', () => warmupBackend(), { once: true });

  // Show/Hide password toggle logic
  function setupEyeToggle(button: HTMLButtonElement | null, input: HTMLInputElement | null, icon: SVGElement | null) {
    if (!button || !input || !icon) return;
    button.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const isPassword = input.type === 'password';
      input.type = isPassword ? 'text' : 'password';
      icon.innerHTML = isPassword ? EYE_CLOSED_SVG : EYE_OPEN_SVG;
    });
  }

  setupEyeToggle(togglePasswordBtn, passwordInput, eyeIcon);
  setupEyeToggle(toggleCurrentPasswordBtn, currentPasswordInput, currentEyeIcon);
  setupEyeToggle(toggleConfirmPasswordBtn, confirmPasswordInput, confirmEyeIcon);

  function showError(msg: string) {
    if (!errorDiv) return;
    errorDiv.textContent = msg;
    errorDiv.classList.remove('hidden');
    successDiv?.classList.add('hidden');
  }

  function showSuccess(msg: string) {
    if (!successDiv) return;
    successDiv.textContent = msg;
    successDiv.classList.remove('hidden');
    errorDiv?.classList.add('hidden');
  }

  function clearAlerts() {
    errorDiv?.classList.add('hidden');
    successDiv?.classList.add('hidden');
  }

  function setLoading(loading: boolean, text?: string) {
    if (!submitBtn || !submitBtnText || !submitSpinner) return;
    submitBtn.disabled = loading;
    if (loading) {
      submitSpinner.classList.remove('hidden');
      if (text) submitBtnText.textContent = text;
    } else {
      submitSpinner.classList.add('hidden');
      if (text) submitBtnText.textContent = text;
    }
  }

  // Switch between Sign-in and Reset modes (Closed-loop: no public registration)
  function setMode(mode: AuthMode) {
    currentMode = mode;
    clearAlerts();

    if (currentMode === 'signin') {
      resetBanner?.classList.add('hidden');

      titleEl.textContent = 'Sign in';
      subtitleEl.textContent = 'Enter your credentials to access your workspace.';
      
      currentContainer?.classList.add('hidden');
      if (currentPasswordInput) currentPasswordInput.required = false;

      pwdLabel.textContent = 'Password';
      passwordInput.setAttribute('autocomplete', 'current-password');
      forgotPasswordLink?.classList.remove('hidden');

      confirmContainer?.classList.add('hidden');
      if (confirmPasswordInput) confirmPasswordInput.required = false;

      submitBtnText.textContent = 'Sign in';
      switchModeLink.innerHTML = 'Need to update credentials? <span class="text-accent font-semibold hover:underline">Set password &rarr;</span>';

    } else {
      resetBanner?.classList.remove('hidden');

      titleEl.textContent = 'Set password';
      subtitleEl.textContent = 'Update your credentials for secure account access.';

      currentContainer?.classList.remove('hidden');
      if (currentPasswordInput) currentPasswordInput.required = false;

      pwdLabel.textContent = 'New Password';
      passwordInput.setAttribute('autocomplete', 'new-password');
      forgotPasswordLink?.classList.add('hidden');

      confirmContainer?.classList.remove('hidden');
      if (confirmPasswordInput) confirmPasswordInput.required = true;

      submitBtnText.textContent = 'Save password & sign in';
      switchModeLink.innerHTML = '&larr; <span class="text-accent font-semibold hover:underline">Return to sign in</span>';
    }
  }

  // Link Event Listeners
  if (forgotPasswordLink) forgotPasswordLink.addEventListener('click', () => setMode('reset'));
  if (cancelResetBtn) cancelResetBtn.addEventListener('click', () => setMode('signin'));
  
  if (switchModeLink) {
    switchModeLink.addEventListener('click', () => {
      setMode(currentMode === 'signin' ? 'reset' : 'signin');
    });
  }

  // Dark mode toggle
  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      const isDark = document.documentElement.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  // Navigation Links
  if (backToHome) {
    backToHome.addEventListener('click', (e) => {
      e.preventDefault();
      navigateFn('landing');
    });
  }

  if (brandLogoLink) {
    brandLogoLink.addEventListener('click', (e) => {
      e.preventDefault();
      navigateFn('landing');
    });
  }

  if (!form) return;

  // Form Submission
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    clearAlerts();

    const email = (emailInput?.value || '').trim().toLowerCase();
    const password = passwordInput?.value || '';

    if (!email) {
      showError('Please enter your email.');
      emailInput?.focus();
      return;
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
      showError('Please enter a valid email.');
      emailInput?.focus();
      return;
    }

    if (password.length < 6) {
      showError('Password must be at least 6 characters.');
      passwordInput?.focus();
      return;
    }

    // RESET / SET PASSWORD MODE
    if (currentMode === 'reset') {
      const confirmPwd = confirmPasswordInput?.value || '';
      if (password !== confirmPwd) {
        showError('Passwords do not match. Please verify.');
        confirmPasswordInput?.focus();
        return;
      }

      setLoading(true, 'Updating...');

      try {
        const currentPassword = (currentPasswordInput?.value || '').trim();
        await setOperativePassword(email, password, currentPassword || undefined);

        showSuccess('Password updated! Signing in...');

        const { error: signInErr } = await supabase.auth.signInWithPassword({
          email,
          password
        });

        if (signInErr) {
          throw signInErr;
        }
      } catch (err: any) {
        showError(err.message || 'Failed to update password.');
        setLoading(false, 'Save password & sign in');
      }
      return;
    }

    // SIGN IN MODE
    setLoading(true, 'Signing in...');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        throw error;
      }

      if (data.session) {
        showSuccess('Authentication successful! Loading...');
      }
    } catch (err: any) {
      let msg = err.message || 'Authentication failed.';
      if (msg.toLowerCase().includes('invalid login credentials')) {
        msg = 'Incorrect email or password.';
      }
      showError(msg);
      setLoading(false, 'Sign in');
    }
  });
}
