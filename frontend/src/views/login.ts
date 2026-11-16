import { supabase } from '../supabase';
import { setOperativePassword, warmupBackend } from '../api';

type AuthMode = 'signin' | 'signup' | 'reset';

export function renderLogin(): string {
  return `
    <div class="min-h-screen w-full flex flex-col justify-between items-center px-4 py-2 sm:px-6 sm:py-2 bg-stripe-mesh relative font-sans selection:bg-accent/20 selection:text-accent overflow-y-auto">
      
      <!-- Top Navigation Header (Full width across window) -->
      <header class="w-full max-w-5xl mx-auto flex justify-between items-center py-1 sm:py-1.5 z-10 shrink-0">
        <a href="#" id="brand-logo-link" class="text-base sm:text-lg font-extrabold tracking-tight text-primary hover:text-accent transition-colors">
          GLAZING
        </a>

        <div class="flex items-center space-x-2 sm:space-x-3">
          <button
            type="button"
            id="dark-mode-toggle"
            class="text-primary hover:text-accent p-1.5 rounded-full transition-colors focus:outline-none focus:ring-1 focus:ring-accent/40"
            title="Toggle Dark Mode"
            aria-label="Toggle Dark Mode"
          >
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
            </svg>
          </button>
          <a
            href="#"
            id="back-to-home"
            class="text-xs font-medium text-body hover:text-primary transition-colors flex items-center px-2.5 py-1 rounded-full hover:bg-surface/60"
          >
            <span class="mr-1">&larr;</span> Back to home
          </a>
        </div>
      </header>

      <!-- Center Authentication Card (Zero scroll across all viewports, calibrated padding) -->
      <main class="w-full flex-1 flex items-center justify-center py-1 z-10">
        <div class="theme-card max-w-[380px] w-full !p-5 space-y-3 relative overflow-hidden shadow-2xl dark:shadow-none border border-black/5 dark:border-white/10 bg-white/95 dark:bg-[#18181b]/95 backdrop-blur-xl">
          
          <!-- Header Text -->
          <div class="text-left space-y-0.5">
            <h1 id="auth-title" class="text-lg font-bold tracking-tight text-primary">
              Sign in
            </h1>
            <p id="auth-subtitle" class="text-xs text-body leading-normal">
              Enter your credentials to access your workspace.
            </p>
          </div>

          <!-- Segmented Mode Tabs (Sign In / Create Account) -->
          <div id="auth-tabs" class="grid grid-cols-2 gap-1 bg-surface p-1 rounded-xl border border-border text-xs font-semibold h-8.5" role="tablist">
            <button
              type="button"
              id="tab-signin"
              role="tab"
              aria-selected="true"
              class="py-1 px-3 rounded-lg bg-white dark:bg-zinc-800 text-primary font-semibold shadow-sm transition-all text-center focus:outline-none"
            >
              Sign In
            </button>
            <button
              type="button"
              id="tab-signup"
              role="tab"
              aria-selected="false"
              class="py-1 px-3 rounded-lg text-body hover:text-primary transition-all text-center focus:outline-none"
            >
              Create Account
            </button>
          </div>

          <!-- Reset Password Banner (Visible only in Reset mode) -->
          <div id="reset-banner" class="hidden flex items-center justify-between p-2 rounded-lg bg-accent/10 border border-accent/20 text-xs">
            <span class="text-primary font-semibold text-xs">Reset or Set Password</span>
            <button
              type="button"
              id="cancel-reset-btn"
              class="text-accent hover:underline font-semibold focus:outline-none text-xs"
            >
              Cancel
            </button>
          </div>

          <!-- Inline Status Alerts -->
          <div
            id="auth-error"
            role="alert"
            class="hidden p-2 text-xs text-rose-500 bg-rose-500/10 border border-rose-500/20 rounded-xl transition-all text-center font-medium leading-relaxed"
          ></div>

          <div
            id="auth-success"
            role="status"
            class="hidden p-2 text-xs text-emerald-500 bg-emerald-500/10 border border-emerald-500/20 rounded-xl transition-all text-center font-medium leading-relaxed"
          ></div>

          <!-- Auth Form (Pixel-perfect input heights, labels, and padding) -->
          <form id="auth-form" class="space-y-2" novalidate>
            
            <!-- Full Name (Create Account Only) -->
            <div id="name-container" class="hidden space-y-1">
              <label for="name-input" class="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                Full name
              </label>
              <input
                type="text"
                id="name-input"
                autocomplete="name"
                class="theme-input theme-input-sm font-sans text-xs text-primary w-full"
                placeholder="Alex Vance"
              />
            </div>

            <!-- Email Address -->
            <div class="space-y-1">
              <label for="email-input" class="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                Email
              </label>
              <input
                type="email"
                id="email-input"
                required
                autocomplete="email"
                class="theme-input theme-input-sm font-sans text-xs text-primary w-full"
                placeholder="name@glazing.com"
              />
            </div>

            <!-- Current Password (Reset Mode Only) -->
            <div id="current-pwd-container" class="hidden space-y-1">
              <div class="flex items-center justify-between">
                <label for="current-password-input" class="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Current password
                </label>
                <span class="text-[10px] text-muted font-mono">Verification</span>
              </div>
              <div class="relative">
                <input
                  type="password"
                  id="current-password-input"
                  autocomplete="current-password"
                  class="theme-input theme-input-sm font-sans text-xs pr-9 text-primary w-full"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  id="toggle-current-password-btn"
                  class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-primary transition-colors focus:outline-none rounded-md"
                  title="Toggle password visibility"
                  aria-label="Toggle password visibility"
                >
                  <svg id="current-eye-icon" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Password Field with View Toggle -->
            <div class="space-y-1">
              <div class="flex items-center justify-between">
                <label for="password-input" id="pwd-label" class="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                  Password
                </label>
                <button
                  type="button"
                  id="forgot-password-link"
                  class="text-[11px] text-accent hover:underline font-medium focus:outline-none"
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
                  class="theme-input theme-input-sm font-sans text-xs pr-9 text-primary w-full"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  id="toggle-password-btn"
                  class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-primary transition-colors focus:outline-none rounded-md"
                  title="Toggle password visibility"
                  aria-label="Toggle password visibility"
                >
                  <svg id="eye-icon" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                  </svg>
                </button>
              </div>
            </div>

            <!-- Confirm Password (Create Account & Reset Modes) -->
            <div id="confirm-pwd-container" class="hidden space-y-1">
              <label for="confirm-password-input" class="block text-[11px] font-semibold uppercase tracking-wide text-primary">
                Confirm password
              </label>
              <div class="relative">
                <input
                  type="password"
                  id="confirm-password-input"
                  autocomplete="new-password"
                  class="theme-input theme-input-sm font-sans text-xs pr-9 text-primary w-full"
                  placeholder="••••••••••••"
                />
                <button
                  type="button"
                  id="toggle-confirm-password-btn"
                  class="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-primary transition-colors focus:outline-none rounded-md"
                  title="Toggle password visibility"
                  aria-label="Toggle password visibility"
                >
                  <svg id="confirm-eye-icon" class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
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
              class="btn-primary w-full h-9 flex items-center justify-center text-xs font-semibold rounded-xl transition-all active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed mt-2 shadow-sm hover:shadow-md"
            >
              <svg id="submit-spinner" class="hidden animate-spin -ml-1 mr-2 h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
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
                class="text-[11px] text-body hover:text-primary transition-colors focus:outline-none"
              >
                Don't have an account? <span class="text-accent font-semibold hover:underline">Create an account &rarr;</span>
              </button>
            </div>
          </form>

          <!-- Subtle Trust Footer -->
          <div class="text-center pt-2.5 border-t border-border/50">
            <p class="text-[10px] text-muted font-mono tracking-tight flex items-center justify-center space-x-1.5">
              <svg class="w-3 h-3 text-accent/80" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
              <span>End-to-end encrypted · Glazing Matrix</span>
            </p>
          </div>

        </div>
      </main>

      <!-- Bottom Minimal Footer (Full width across window) -->
      <footer class="w-full max-w-5xl mx-auto py-1 sm:py-1.5 flex items-center justify-between text-[11px] text-muted/60 shrink-0">
        <span>&copy; ${new Date().getFullYear()} Glazing Inc.</span>
        <span class="font-mono text-[10px]">Closed-Loop Telemetry</span>
      </footer>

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
  const nameInput = document.getElementById('name-input') as HTMLInputElement;
  const nameContainer = document.getElementById('name-container') as HTMLDivElement;
  const emailInput = document.getElementById('email-input') as HTMLInputElement;
  const passwordInput = document.getElementById('password-input') as HTMLInputElement;
  const confirmPasswordInput = document.getElementById('confirm-password-input') as HTMLInputElement;
  const currentPasswordInput = document.getElementById('current-password-input') as HTMLInputElement;
  
  const currentContainer = document.getElementById('current-pwd-container') as HTMLDivElement;
  const confirmContainer = document.getElementById('confirm-pwd-container') as HTMLDivElement;
  const forgotPasswordLink = document.getElementById('forgot-password-link') as HTMLButtonElement;
  
  const authTabs = document.getElementById('auth-tabs') as HTMLDivElement;
  const tabSignin = document.getElementById('tab-signin') as HTMLButtonElement;
  const tabSignup = document.getElementById('tab-signup') as HTMLButtonElement;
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

  // Switch between Sign-in, Sign-up, and Reset modes
  function setMode(mode: AuthMode) {
    currentMode = mode;
    clearAlerts();

    const activeTabClass = 'py-1 px-3 rounded-lg bg-white dark:bg-zinc-800 text-primary font-semibold shadow-sm transition-all text-center focus:outline-none';
    const inactiveTabClass = 'py-1 px-3 rounded-lg text-body hover:text-primary transition-all text-center focus:outline-none';

    if (currentMode === 'signin') {
      authTabs?.classList.remove('hidden');
      resetBanner?.classList.add('hidden');
      tabSignin.className = activeTabClass;
      tabSignin.setAttribute('aria-selected', 'true');
      tabSignup.className = inactiveTabClass;
      tabSignup.setAttribute('aria-selected', 'false');

      titleEl.textContent = 'Sign in';
      subtitleEl.textContent = 'Enter your credentials to access your workspace.';
      
      nameContainer?.classList.add('hidden');
      if (nameInput) nameInput.required = false;
      
      currentContainer?.classList.add('hidden');
      if (currentPasswordInput) currentPasswordInput.required = false;

      pwdLabel.textContent = 'Password';
      passwordInput.setAttribute('autocomplete', 'current-password');
      forgotPasswordLink?.classList.remove('hidden');

      confirmContainer?.classList.add('hidden');
      if (confirmPasswordInput) confirmPasswordInput.required = false;

      submitBtnText.textContent = 'Sign in';
      switchModeLink.innerHTML = 'Don\'t have an account? <span class="text-accent font-semibold hover:underline">Create an account &rarr;</span>';

    } else if (currentMode === 'signup') {
      authTabs?.classList.remove('hidden');
      resetBanner?.classList.add('hidden');
      tabSignup.className = activeTabClass;
      tabSignup.setAttribute('aria-selected', 'true');
      tabSignin.className = inactiveTabClass;
      tabSignin.setAttribute('aria-selected', 'false');

      titleEl.textContent = 'Create account';
      subtitleEl.textContent = 'Join your squad and track verifiable execution.';

      nameContainer?.classList.remove('hidden');
      if (nameInput) nameInput.required = true;

      currentContainer?.classList.add('hidden');
      if (currentPasswordInput) currentPasswordInput.required = false;

      pwdLabel.textContent = 'Password';
      passwordInput.setAttribute('autocomplete', 'new-password');
      forgotPasswordLink?.classList.add('hidden');

      confirmContainer?.classList.remove('hidden');
      if (confirmPasswordInput) confirmPasswordInput.required = true;

      submitBtnText.textContent = 'Create account';
      switchModeLink.innerHTML = 'Already have an account? <span class="text-accent font-semibold hover:underline">Sign in &rarr;</span>';

    } else if (currentMode === 'reset') {
      authTabs?.classList.add('hidden');
      resetBanner?.classList.remove('hidden');

      titleEl.textContent = 'Set password';
      subtitleEl.textContent = 'Update your credentials for secure account access.';

      nameContainer?.classList.add('hidden');
      if (nameInput) nameInput.required = false;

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

  // Tab & Link Event Listeners
  if (tabSignin) tabSignin.addEventListener('click', () => setMode('signin'));
  if (tabSignup) tabSignup.addEventListener('click', () => setMode('signup'));
  if (forgotPasswordLink) forgotPasswordLink.addEventListener('click', () => setMode('reset'));
  if (cancelResetBtn) cancelResetBtn.addEventListener('click', () => setMode('signin'));
  
  if (switchModeLink) {
    switchModeLink.addEventListener('click', () => {
      if (currentMode === 'signin') {
        setMode('signup');
      } else {
        setMode('signin');
      }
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
    const fullName = (nameInput?.value || '').trim();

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

    // SIGN UP MODE
    if (currentMode === 'signup') {
      const confirmPwd = confirmPasswordInput?.value || '';
      if (password !== confirmPwd) {
        showError('Passwords do not match. Please verify.');
        confirmPasswordInput?.focus();
        return;
      }

      setLoading(true, 'Creating account...');

      try {
        const usernamePrefix = email.split('@')[0] || 'User';
        const fallbackName = usernamePrefix.charAt(0).toUpperCase() + usernamePrefix.slice(1);

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: fullName || fallbackName,
            }
          }
        });

        if (error) {
          throw error;
        }

        if (data.session) {
          showSuccess('Account created! Entering workspace...');
          return;
        }

        if (data.user && (!data.user.identities || data.user.identities.length === 0)) {
          showError('An account with this email already exists. Please sign in.');
          setLoading(false, 'Create account');
          return;
        }

        showSuccess(`Account registered! Check ${email} if confirmation is required.`);
        setLoading(false, 'Create account');
      } catch (err: any) {
        let msg = err.message || 'Failed to create account.';
        if (msg.toLowerCase().includes('already registered')) {
          msg = 'An account with this email already exists. Please sign in.';
        }
        showError(msg);
        setLoading(false, 'Create account');
      }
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
