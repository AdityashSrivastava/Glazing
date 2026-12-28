import { warmupBackend } from '../api';

export function renderLanding(): string {
  return `
    <div class="min-h-screen ios-canvas flex flex-col font-sans overflow-x-hidden selection:bg-[#6c96a8]/30 selection:text-primary">
      
      <!-- Seamless Editorial Header (transparent at top, subtle frost on scroll) -->
      <header id="landing-header" class="fixed top-0 inset-x-0 z-50 h-16 flex items-center bg-transparent border-b border-transparent transition-[background-color,border-color,backdrop-filter] duration-200">
        <div class="max-w-[1140px] w-full mx-auto px-6 flex items-center justify-between">
          <a href="#" class="text-[15px] font-bold tracking-[0.04em] text-[#1f2e37] dark:text-[#fbe1b5] hover:opacity-75 transition-opacity">
            GLAZING
          </a>
          
          <div class="flex items-center gap-3">
             <button
               type="button"
               id="dark-mode-toggle"
               class="w-9 h-9 rounded-lg flex items-center justify-center text-[#35464f] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] hover:bg-[#2e434f]/[0.07] dark:hover:bg-white/[0.08] transition-colors cursor-pointer"
               title="Toggle theme"
               aria-label="Toggle theme"
             >
               <svg class="w-[18px] h-[18px] dark:hidden" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z"></path>
               </svg>
               <svg class="w-[18px] h-[18px] hidden dark:block" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                 <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.75" d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z"></path>
               </svg>
             </button>
             <button
               id="nav-sign-in-btn"
               class="h-9 px-4 rounded-lg text-[13px] font-semibold bg-[#1f2e37] hover:bg-[#2c404c] text-[#f6efe3] dark:bg-[#fbe1b5] dark:hover:bg-[#f2d49f] dark:text-[#121d24] transition-colors flex items-center cursor-pointer"
             >
               Sign in
             </button>
          </div>
        </div>
      </header>

      <!-- Main Landing Body -->
      <main class="flex-1 w-full relative">
        
        <!-- Hero Section -->
        <section id="leaderboard-preview" class="relative pt-24 pb-12 sm:pt-28 sm:pb-16 md:pt-28 md:pb-20 overflow-hidden">
          <!-- Soft Ambient Coastal Glows (no hard mesh seam) -->
          <div class="absolute top-1/4 left-1/2 -translate-x-1/2 w-[700px] h-[400px] bg-[#6c96a8]/14 dark:bg-[#6c96a8]/18 rounded-full blur-[120px] pointer-events-none z-0"></div>
          <div class="absolute top-1/3 left-1/4 w-[350px] h-[250px] bg-[#8da249]/12 dark:bg-[#8da249]/12 rounded-full blur-[100px] pointer-events-none z-0"></div>

          <div class="relative z-10 max-w-[1140px] mx-auto px-6 flex flex-col lg:flex-row items-center gap-12 lg:gap-8">
            
            <!-- Hero Copy -->
            <div class="lg:w-1/2 text-left space-y-5">

              <h1 class="text-[38px] sm:text-[48px] lg:text-[52px] leading-[1.08] font-bold text-primary tracking-[-0.03em]">
                Track the work.<br />
                Keep score <span class="text-[#4a7688] dark:text-[#6c96a8]">together.</span>
              </h1>

              <p class="text-[15px] sm:text-[17px] leading-[1.6] text-body max-w-md">
                Daily accountability for a private squad of 8. Log hours, verify proof, stake points, and reset at midnight IST.
              </p>

              <!-- CTA Row -->
              <div class="flex flex-wrap items-center gap-3 pt-2">
                <button
                  id="hero-start-btn"
                  class="rounded-full text-sm font-semibold py-2.5 px-6 bg-[#2e434f] hover:bg-[#3a5463] text-[#fbe1b5] dark:bg-[#6c96a8] dark:hover:bg-[#7ba6b8] dark:text-[#101a21] shadow-sm transition-all active:scale-95 flex items-center cursor-pointer"
                >
                  Enter Cockpit <span class="ml-2">&rarr;</span>
                </button>
                <a
                  href="#mechanics-simulator"
                  class="ios-btn-glass text-sm font-medium py-2.5 px-5 flex items-center"
                >
                  <svg class="w-4 h-4 mr-2 text-[#4a7688] dark:text-[#6c96a8]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M14.752 11.168l-3.197-2.132A1 1 0 0010 9.87v4.263a1 1 0 001.555.832l3.197-2.132a1 1 0 000-1.664z" />
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.8" d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  Try Scoring
                </a>
              </div>

              <!-- Key Metrics Matrix -->
              <div class="grid grid-cols-3 gap-2 sm:gap-4 pt-4 sm:pt-6 border-t border-border/60 max-w-lg">
                <div>
                  <div class="text-base sm:text-xl font-bold font-mono text-primary">15.0x</div>
                  <div class="text-[10px] sm:text-xs text-body mt-0.5 font-medium">DSA Multiplier</div>
                </div>
                <div>
                  <div class="text-base sm:text-xl font-bold font-mono text-primary">00:00</div>
                  <div class="text-[10px] sm:text-xs text-body mt-0.5 font-medium">Midnight IST</div>
                </div>
                <div>
                  <div class="text-base sm:text-xl font-bold font-mono text-accent">+5 pts</div>
                  <div class="text-[10px] sm:text-xs text-body mt-0.5 font-medium">Proof & Gym</div>
                </div>
              </div>
            </div>

            <!-- Hero Interactive 3D Canvas & Holographic Cards -->
            <div class="lg:w-1/2 w-full flex justify-center items-center relative perspective-1000 py-10 sm:py-16">
              <!-- 3D Canvas Matrix (Rotates strictly BEHIND the score panel) -->
              <canvas
                id="hero-3d-canvas"
                class="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[820px] sm:w-[980px] h-[580px] sm:h-[700px] max-w-none z-0 pointer-events-none opacity-95 dark:opacity-100"
              ></canvas>

              <!-- 3D Interactive Card Stack (In Front at z-10) -->
              <div
                id="hero-3d-card-stack"
                class="relative w-full max-w-[430px] z-10 transition-transform duration-200 ease-out cursor-pointer select-none"
                style="transform-style: preserve-3d;"
              >
                <!-- Main Leaderboard Card (Transparent Frosted Glass Cockpit: Vague Silhouette Through-Glow) -->
                <div
                  class="w-full ios-glass p-5 sm:p-6 shadow-2xl relative space-y-3.5 transition-all duration-300"
                  style="transform: translateZ(25px);"
                >
                  <div class="flex justify-between items-center border-b border-border/60 pb-3">
                    <div>
                      <div class="flex items-center space-x-2">
                        <span class="text-sm font-bold text-primary">Daily Squad Leaderboard</span>
                        <span class="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
                      </div>
                      <p class="text-[11px] text-body mt-0.5 font-mono">Reset in <span class="text-amber-500 font-semibold">04h 28m 12s</span> (Midnight IST)</p>
                    </div>
                    <span class="px-2.5 py-1 bg-rose-500/10 border border-rose-500/20 text-rose-500 text-[10px] font-bold rounded-full animate-pulse tracking-wider">
                      LIVE SPRINT
                    </span>
                  </div>

                  <!-- Operative Rankings (Praveen is No. 1) -->
                  <div class="space-y-2.5">
                    <!-- Rank 1: Praveen (Champion) -->
                    <div class="flex items-center space-x-3 p-2.5 bg-accent/10 rounded-xl border border-accent/25 hover:border-accent/40 transition-colors">
                      <div class="w-7 h-7 rounded-lg bg-accent text-white flex items-center justify-center text-xs font-bold shadow-sm">1</div>
                      <div class="flex-1">
                        <div class="flex items-center justify-between">
                          <span class="text-xs font-bold text-primary">Praveen <span class="text-[9px] px-1.5 py-0.2 bg-amber-500/15 text-amber-500 rounded font-semibold ml-1">FIRST BLOOD</span></span>
                          <span class="text-xs font-mono font-bold text-accent">142.5 pts</span>
                        </div>
                        <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 mt-1.5 overflow-hidden">
                          <div class="bg-accent h-full rounded-full" style="width: 88%;"></div>
                        </div>
                      </div>
                    </div>

                    <!-- Rank 2: Harshit -->
                    <div class="flex items-center space-x-3 p-2 rounded-xl hover:bg-surface/80 transition-colors">
                      <div class="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center text-body text-xs font-bold">2</div>
                      <div class="flex-1">
                        <div class="flex items-center justify-between">
                          <span class="text-xs font-semibold text-primary">Harshit <span class="text-[9px] px-1.5 py-0.2 bg-emerald-500/15 text-emerald-500 rounded font-semibold ml-1">GYM ✓</span></span>
                          <span class="text-xs font-mono font-semibold text-primary">115.0 pts</span>
                        </div>
                        <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 mt-1.5 overflow-hidden">
                          <div class="bg-cyan-500 h-full rounded-full" style="width: 72%;"></div>
                        </div>
                      </div>
                    </div>

                    <!-- Rank 3: Manas -->
                    <div class="flex items-center space-x-3 p-2 rounded-xl hover:bg-surface/80 transition-colors">
                      <div class="w-7 h-7 rounded-lg bg-surface border border-border flex items-center justify-center text-body text-xs font-bold">3</div>
                      <div class="flex-1">
                        <div class="flex items-center justify-between">
                          <span class="text-xs font-semibold text-primary">Manas</span>
                          <span class="text-xs font-mono font-semibold text-body">82.5 pts</span>
                        </div>
                        <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-1.5 mt-1.5 overflow-hidden">
                          <div class="bg-amber-500 h-full rounded-full" style="width: 52%;"></div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <!-- Floating Micro Badge -->
                  <div
                    class="absolute -bottom-3.5 right-3 sm:-bottom-4 sm:right-4 bg-[#fbf6ec]/95 dark:bg-[#16232c]/95 border border-[#2e434f]/15 dark:border-[#fbe1b5]/16 shadow-xl rounded-xl px-2.5 py-1 sm:px-3 sm:py-1.5 flex items-center space-x-1.5 sm:space-x-2 text-[10px] sm:text-[11px] font-mono text-primary font-semibold backdrop-blur-md"
                    style="transform: translateZ(35px);"
                  >
                    <span class="text-amber-500">🍔</span>
                    <span>Patties Sponsor Duty: 4th & 5th</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        <!-- Active Squad Ticker Strip -->
        <section class="border-y border-border/60 bg-surface/40 backdrop-blur-sm py-5 sm:py-6 relative z-10">
          <div class="max-w-[1140px] mx-auto px-6 flex flex-col lg:flex-row items-center justify-between gap-4 lg:gap-8">
            <div class="flex items-center space-x-2 text-xs font-mono text-muted uppercase tracking-wider shrink-0">
              <span class="w-2 h-2 rounded-full bg-emerald-500"></span>
              <span>Squad Operatives (8/8)</span>
            </div>
            
            <div class="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 w-full lg:w-auto">
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-accent/15 text-accent flex items-center justify-center font-bold text-[10px]">A</span>
                <span class="truncate">Adityash</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-cyan-500/15 text-cyan-500 flex items-center justify-center font-bold text-[10px]">H</span>
                <span class="truncate">Harshit</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-amber-500/15 text-amber-500 flex items-center justify-center font-bold text-[10px]">M</span>
                <span class="truncate">Manas</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-emerald-500/15 text-emerald-500 flex items-center justify-center font-bold text-[10px]">S</span>
                <span class="truncate">Shivansh</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-rose-500/15 text-rose-500 flex items-center justify-center font-bold text-[10px]">P</span>
                <span class="truncate">Praveen</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-violet-500/15 text-violet-500 flex items-center justify-center font-bold text-[10px]">H</span>
                <span class="truncate">Harsh</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-sky-500/15 text-sky-500 flex items-center justify-center font-bold text-[10px]">V</span>
                <span class="truncate">Vishal</span>
              </div>
              <div class="flex items-center gap-2.5 px-3.5 py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-primary min-w-0 sm:min-w-[132px]">
                <span class="w-6 h-6 shrink-0 rounded-md bg-orange-500/15 text-orange-500 flex items-center justify-center font-bold text-[10px]">A</span>
                <span class="truncate">Aditya</span>
              </div>
            </div>
          </div>
        </section>

        <!-- SECTION 1: Operative Command Suite (Replaces Image 2 Empty Grey Skeleton) -->
        <section id="operative-suite" class="py-12 sm:py-16 md:py-20 max-w-[1140px] mx-auto px-6 relative z-10">
          <div class="flex flex-col lg:flex-row items-center gap-12">
            
            <!-- Left Narrative -->
            <div class="lg:w-1/2 space-y-6 text-left">
              <div class="w-10 h-10 rounded-xl bg-accent/10 border border-accent/20 flex items-center justify-center text-accent">
                <svg class="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>

              <h2 class="text-3xl sm:text-4xl font-bold text-primary tracking-tight">
                A fully integrated suite of operative tools.
              </h2>

              <p class="text-[17px] text-body leading-relaxed">
                We bring together everything that's required to eliminate slacking, log verifiable hours, and enforce squad ranking. No fluff, no distractions—pure telemetry and gamified stakes.
              </p>

              <!-- Interactive View Switcher Tabs -->
              <div class="space-y-3 pt-2">
                <button
                  type="button"
                  data-suite-tab="race"
                  class="suite-tab-btn active w-full p-3.5 rounded-xl border border-accent bg-accent/5 dark:bg-accent/10 text-left flex items-start space-x-3 transition-all cursor-pointer"
                >
                  <div class="w-8 h-8 rounded-lg bg-accent text-white flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">01</div>
                  <div>
                    <div class="text-sm font-bold text-primary">Daily Leaderboard Sprint</div>
                    <div class="text-xs text-body mt-0.5">Automatic domain multipliers, midnight IST resets, and patty sponsor penalties.</div>
                  </div>
                </button>

                <button
                  type="button"
                  data-suite-tab="bounty"
                  class="suite-tab-btn w-full p-3.5 rounded-xl border border-border hover:border-accent/40 bg-surface text-left flex items-start space-x-3 transition-all cursor-pointer"
                >
                  <div class="w-8 h-8 rounded-lg bg-surface border border-border text-body flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">02</div>
                  <div>
                    <div class="text-sm font-bold text-primary">P2P Bounty Stakes</div>
                    <div class="text-xs text-body mt-0.5">Stake earned points on friends' tasks with countdown escrow and automated payouts.</div>
                  </div>
                </button>

                <button
                  type="button"
                  data-suite-tab="radar"
                  class="suite-tab-btn w-full p-3.5 rounded-xl border border-border hover:border-accent/40 bg-surface text-left flex items-start space-x-3 transition-all cursor-pointer"
                >
                  <div class="w-8 h-8 rounded-lg bg-surface border border-border text-body flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">03</div>
                  <div>
                    <div class="text-sm font-bold text-primary">Telemetry & Competency Radar</div>
                    <div class="text-xs text-body mt-0.5">3-axis competency mapping (DSA, Development, College) with historical completion rates.</div>
                  </div>
                </button>
              </div>
            </div>

            <!-- Right Interactive Display Panel (Rich High-Fidelity Cockpit Preview) -->
            <div class="lg:w-1/2 w-full">
              <div class="theme-card p-6 rounded-3xl border border-black/10 dark:border-white/10 shadow-2xl relative overflow-hidden bg-surface/90 backdrop-blur-xl">
                <!-- Mac Chrome Header Bar -->
                <div class="flex items-center justify-between border-b border-border/60 pb-3 mb-5">
                  <div class="flex items-center space-x-2">
                    <div class="w-3 h-3 rounded-full bg-rose-500/80"></div>
                    <div class="w-3 h-3 rounded-full bg-amber-500/80"></div>
                    <div class="w-3 h-3 rounded-full bg-emerald-500/80"></div>
                    <span class="text-[11px] font-mono text-muted pl-2">glazing-cockpit // v2.4</span>
                  </div>
                  <div class="flex items-center space-x-1.5 text-[10px] font-mono text-emerald-500">
                    <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    <span>WS_CONNECTED</span>
                  </div>
                </div>

                <!-- Tab Dynamic Content 1: Race Preview -->
                <div id="suite-view-race" class="suite-view-panel space-y-4">
                  <div class="flex justify-between items-center text-xs">
                    <span class="font-bold text-primary">TODAY'S EXECUTION PACE</span>
                    <span class="font-mono text-accent font-semibold">142.5 pts Lead</span>
                  </div>
                  
                  <div class="space-y-3">
                    <div class="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border/60">
                      <div class="flex justify-between text-xs font-semibold text-primary mb-1.5">
                        <span>Praveen · Performance Sprint (4.5h)</span>
                        <span class="font-mono text-accent">56.25 pts</span>
                      </div>
                      <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                        <div class="bg-gradient-to-r from-accent to-cyan-400 h-full rounded-full" style="width: 85%;"></div>
                      </div>
                    </div>

                    <div class="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border/60">
                      <div class="flex justify-between text-xs font-semibold text-primary mb-1.5">
                        <span>Harshit · DSA Hard (3.0h)</span>
                        <span class="font-mono text-cyan-500">45.0 pts</span>
                      </div>
                      <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                        <div class="bg-cyan-500 h-full rounded-full" style="width: 65%;"></div>
                      </div>
                    </div>

                    <div class="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border/60">
                      <div class="flex justify-between text-xs font-semibold text-primary mb-1.5">
                        <span>Manas · College Work (2.5h)</span>
                        <span class="font-mono text-amber-500">25.0 pts</span>
                      </div>
                      <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                        <div class="bg-amber-500 h-full rounded-full" style="width: 40%;"></div>
                      </div>
                    </div>
                  </div>

                  <div class="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-xs text-emerald-500">
                    <span class="font-semibold">All 8 Operatives checked in today</span>
                    <span class="font-mono text-[11px] font-bold">100% SQUAD ATTENDANCE</span>
                  </div>
                </div>

                <!-- Tab Dynamic Content 2: Bounty Preview -->
                <div id="suite-view-bounty" class="suite-view-panel hidden space-y-4">
                  <div class="p-4 rounded-xl bg-amber-500/10 border border-amber-500/25">
                    <div class="flex justify-between items-start mb-2">
                      <div>
                        <span class="text-[10px] font-mono uppercase text-amber-500 font-bold bg-amber-500/20 px-2 py-0.5 rounded">HIGH-STAKES BOUNTY</span>
                        <h4 class="text-sm font-bold text-primary mt-1.5">Deploy Next.js Cache Layer</h4>
                      </div>
                      <div class="text-right">
                        <div class="text-xs text-muted font-mono font-semibold">STAKE POOL</div>
                        <div class="text-base font-bold font-mono text-amber-500">100 PTS</div>
                      </div>
                    </div>
                    <div class="text-xs text-body leading-relaxed">
                      Target: Finish by 23:59 IST with verified commit and latency benchmark.
                    </div>
                    <div class="mt-3 flex items-center justify-between text-[11px] font-mono border-t border-amber-500/20 pt-2">
                      <span class="text-primary font-semibold">Initiator: Manas</span>
                      <span class="text-amber-500 font-semibold">Target: Adityash</span>
                    </div>
                  </div>

                  <div class="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border/60 flex items-center justify-between text-xs">
                    <span class="text-primary font-medium">Bounty resolution is strictly automated at midnight.</span>
                    <span class="text-accent font-semibold">Zero-Escape Rule</span>
                  </div>
                </div>

                <!-- Tab Dynamic Content 3: Radar Preview -->
                <div id="suite-view-radar" class="suite-view-panel hidden space-y-4">
                  <div class="grid grid-cols-3 gap-3 text-center">
                    <div class="p-3 rounded-xl bg-accent/10 border border-accent/20">
                      <div class="text-lg font-bold font-mono text-accent">15.0x</div>
                      <div class="text-[11px] font-semibold text-primary mt-0.5">DSA</div>
                      <div class="text-[10px] text-body mt-0.5">Algorithms</div>
                    </div>
                    <div class="p-3 rounded-xl bg-cyan-500/10 border border-cyan-500/20">
                      <div class="text-lg font-bold font-mono text-cyan-500">12.5x</div>
                      <div class="text-[11px] font-semibold text-primary mt-0.5">Dev</div>
                      <div class="text-[10px] text-body mt-0.5">Shipping Code</div>
                    </div>
                    <div class="p-3 rounded-xl bg-amber-500/10 border border-amber-500/20">
                      <div class="text-lg font-bold font-mono text-amber-500">10.0x</div>
                      <div class="text-[11px] font-semibold text-primary mt-0.5">College</div>
                      <div class="text-[10px] text-body mt-0.5">Academics</div>
                    </div>
                  </div>

                  <div class="p-3 rounded-xl bg-black/5 dark:bg-white/5 border border-border/60 space-y-2">
                    <div class="flex justify-between text-xs font-semibold text-primary">
                      <span>Weekly Squad Target (800 pts)</span>
                      <span class="font-mono text-accent">680 / 800 pts (85%)</span>
                    </div>
                    <div class="w-full bg-black/10 dark:bg-white/10 rounded-full h-2 overflow-hidden">
                      <div class="bg-accent h-full rounded-full" style="width: 85%;"></div>
                    </div>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        <!-- SECTION 2: Algorithm & Interactive Simulator (Adaptive Light/Dark Theme) -->
        <section id="mechanics-simulator" class="py-12 sm:py-16 md:py-20 bg-surface/60 dark:bg-gradient-to-b dark:from-[#09090b] dark:via-[#0d1117] dark:to-[#09090b] border-y border-border relative z-10 text-primary transition-colors overflow-hidden">
          <!-- Background Ambient Glow -->
          <div class="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[500px] bg-accent/10 dark:bg-accent/15 rounded-full blur-[140px] pointer-events-none"></div>

          <div class="max-w-[1140px] mx-auto px-6 flex flex-col lg:flex-row items-center gap-12 relative z-10">
            
            <!-- Left Narrative & Live Simulator Controls -->
            <div class="lg:w-1/2 space-y-6 text-left">
              <div class="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/25 text-cyan-600 dark:text-cyan-400 text-xs font-mono font-semibold">
                <span>MATHEMATICAL TRANSPARENCY</span>
              </div>

              <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
                Algorithm-driven accountability.
              </h2>

              <p class="text-[17px] text-body leading-relaxed">
                Points are not subjective impressions. Glazing calculates execution telemetry dynamically based on domain multipliers, proof validation hashes, and physical fitness consistency.
              </p>

              <!-- Interactive Simulator Card -->
              <div class="p-6 ios-glass space-y-4 transition-colors">
                <div class="text-xs font-mono font-bold text-accent uppercase tracking-wider">Interactive Multiplier Cockpit</div>
                
                <!-- Domain Selector Chips -->
                <div>
                  <label class="block text-xs font-semibold text-primary mb-2">Select Domain Multiplier</label>
                  <div class="grid grid-cols-3 gap-2">
                    <button type="button" data-domain="dsa" data-rate="15.0" class="sim-domain-chip active p-2.5 rounded-xl border border-accent bg-accent text-white text-xs font-bold transition-all text-center shadow-sm">
                      DSA (15x)
                    </button>
                    <button type="button" data-domain="dev" data-rate="12.5" class="sim-domain-chip p-2.5 rounded-xl border border-border bg-surface text-body text-xs font-semibold hover:border-accent/40 transition-all text-center">
                      Dev (12.5x)
                    </button>
                    <button type="button" data-domain="college" data-rate="10.0" class="sim-domain-chip p-2.5 rounded-xl border border-border bg-surface text-body text-xs font-semibold hover:border-accent/40 transition-all text-center">
                      College (10x)
                    </button>
                  </div>
                </div>

                <!-- Hours Slider -->
                <div>
                  <div class="flex justify-between items-center text-xs mb-1.5 font-semibold text-primary">
                    <span>Execution Duration</span>
                    <span id="sim-hours-display" class="font-mono text-accent text-sm font-bold">4.0 hrs</span>
                  </div>
                  <input
                    type="range"
                    id="sim-hours-slider"
                    min="1"
                    max="8"
                    step="0.5"
                    value="4"
                    class="w-full accent-[#6c96a8] cursor-pointer"
                  />
                  <div class="flex justify-between text-[10px] text-muted font-mono mt-1">
                    <span>1.0h</span>
                    <span>4.0h</span>
                    <span>8.0h</span>
                  </div>
                </div>

                <!-- Checkbox Toggles -->
                <div class="grid grid-cols-2 gap-3 pt-1">
                  <label class="flex items-center space-x-2.5 p-2.5 rounded-xl bg-surface dark:bg-white/5 border border-border dark:border-white/10 cursor-pointer hover:bg-surface/80 dark:hover:bg-white/10 transition-colors">
                    <input type="checkbox" id="sim-proof-check" checked class="w-4 h-4 accent-[#6c96a8] rounded" />
                    <span class="text-xs font-semibold text-primary">Proof of Work (+5)</span>
                  </label>
                  <label class="flex items-center space-x-2.5 p-2.5 rounded-xl bg-surface dark:bg-white/5 border border-border dark:border-white/10 cursor-pointer hover:bg-surface/80 dark:hover:bg-white/10 transition-colors">
                    <input type="checkbox" id="sim-gym-check" checked class="w-4 h-4 accent-[#8da249] rounded" />
                    <span class="text-xs font-semibold text-primary">Gym Protocol (+5)</span>
                  </label>
                </div>

                <!-- Calculated Score Result Banner -->
                <div class="p-4 rounded-xl bg-accent/10 dark:bg-accent/20 border border-accent/25 dark:border-accent/40 flex items-center justify-between transition-colors">
                  <div>
                    <div class="text-[10px] font-mono text-accent uppercase font-bold">Total Awarded Telemetry</div>
                    <div id="sim-formula" class="text-xs text-body dark:text-slate-300 mt-0.5 font-mono">(4.0 × 15) + 5 proof + 5 gym</div>
                  </div>
                  <div id="sim-total-score" class="text-2xl font-black font-mono text-primary dark:text-white tracking-tight">
                    70.0 pts
                  </div>
                </div>
              </div>
            </div>

            <!-- Right Syntax Highlighted Execution Engine -->
            <div class="lg:w-1/2 w-full">
              <div class="rounded-2xl border border-[#2e434f]/25 dark:border-[#fbe1b5]/15 bg-[#121d24] shadow-2xl p-6 font-mono text-[13px] leading-relaxed overflow-x-auto text-[#fbe1b5] transition-colors">
                
                <!-- Terminal Header -->
                <div class="flex items-center justify-between border-b border-white/10 pb-3 mb-4">
                  <div class="flex items-center space-x-2">
                    <div class="w-3 h-3 rounded-full bg-[#f43f5e]"></div>
                    <div class="w-3 h-3 rounded-full bg-[#f59e0b]"></div>
                    <div class="w-3 h-3 rounded-full bg-[#10b981]"></div>
                    <span class="text-xs text-slate-400 pl-2">app/engine/points.py</span>
                  </div>
                  <span class="text-[10px] text-cyan-400 bg-cyan-500/10 px-2 py-0.5 rounded font-mono">Python 3.12 // FastAPI</span>
                </div>

                <!-- Code Lines -->
                <div class="space-y-1">
                  <div>
                    <span class="text-[#c792ea]">def</span>
                    <span class="text-[#82aaff] font-bold"> calculate_execution_score</span><span class="text-[#89ddff]">(</span>
                  </div>
                  <div class="pl-4">
                    <span class="text-[#d6deeb]">domain: </span><span class="text-[#f78c6c]">str</span><span class="text-[#89ddff]">,</span>
                  </div>
                  <div class="pl-4">
                    <span class="text-[#d6deeb]">actual_hrs: </span><span class="text-[#f78c6c]">float</span><span class="text-[#89ddff]">,</span>
                  </div>
                  <div class="pl-4">
                    <span class="text-[#d6deeb]">proof_verified: </span><span class="text-[#f78c6c]">bool</span> <span class="text-[#89ddff]">=</span> <span class="text-[#ff5874]">False</span><span class="text-[#89ddff]">,</span>
                  </div>
                  <div class="pl-4">
                    <span class="text-[#d6deeb]">gym_completed: </span><span class="text-[#f78c6c]">bool</span> <span class="text-[#89ddff]">=</span> <span class="text-[#ff5874]">False</span>
                  </div>
                  <div>
                    <span class="text-[#89ddff]">) -> </span><span class="text-[#f78c6c]">float</span><span class="text-[#89ddff]">:</span>
                  </div>

                  <div class="pt-2 pl-4 text-[#697098] italic"># Rate Multipliers: DSA=15.0, Dev=12.5, College=10.0, Base=5.0</div>
                  <div id="code-line-rate" class="pl-4 transition-colors p-0.5 rounded">
                    <span class="text-[#d6deeb]">rate = </span><span class="text-[#82aaff]">DOMAIN_RATES</span><span class="text-[#89ddff]">[</span><span class="text-[#ecc48d]" id="code-domain-name">"dsa"</span><span class="text-[#89ddff]">]</span>
                  </div>
                  <div class="pl-4">
                    <span class="text-[#d6deeb]">score = round(actual_hrs * rate, 2)</span>
                  </div>

                  <div class="pt-2 pl-4 text-[#697098] italic"># Verifiable execution bonuses</div>
                  <div id="code-line-proof" class="pl-4 transition-colors p-0.5 rounded">
                    <span class="text-[#c792ea]">if</span> <span class="text-[#d6deeb]">proof_verified: score += </span><span class="text-[#f78c6c]">5.0</span>
                  </div>
                  <div id="code-line-gym" class="pl-4 transition-colors p-0.5 rounded">
                    <span class="text-[#c792ea]">if</span> <span class="text-[#d6deeb]">gym_completed:  score += </span><span class="text-[#10b981]">5.0</span>
                  </div>

                  <div class="pt-2 pl-4">
                    <span class="text-[#c792ea]">return</span> <span class="text-[#82aaff]">score</span>
                  </div>
                </div>

              </div>
            </div>

          </div>
        </section>

        <!-- SECTION 3: Features Bento Grid -->
        <section id="features-bento" class="py-12 sm:py-16 md:py-20 max-w-[1140px] mx-auto px-6 relative z-10">
          <div class="text-center max-w-2xl mx-auto mb-16 space-y-3">
            <h2 class="text-3xl sm:text-4xl font-bold tracking-tight text-primary">
              Engineered for maximum velocity.
            </h2>
            <p class="text-base text-body">
              Everything built into Glazing is targeted toward closing the gap between intention and real verifiable execution.
            </p>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            
            <!-- Bento 1: Daily Leaderboard -->
            <div class="theme-card p-6 rounded-2xl border border-border hover:border-accent/40 transition-all flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-accent/10 text-accent flex items-center justify-center mb-4">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"></path></svg>
                </div>
                <h3 class="text-lg font-bold text-primary mb-2">Daily Leaderboard Sprint</h3>
                <p class="text-xs text-body leading-relaxed">
                  Realtime ranking with instantaneous WebSocket presence. Resets strictly at midnight IST. Rank 1 is the Champion; 4th and 5th sponsor the Friday weekly patties.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono text-accent font-semibold">
                <span>Midnight IST Reset</span>
                <span>&rarr;</span>
              </div>
            </div>

            <!-- Bento 2: P2P Bounty Escrow -->
            <div class="theme-card p-6 rounded-2xl border border-border hover:border-amber-500/40 transition-all flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-500 flex items-center justify-center mb-4">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <h3 class="text-lg font-bold text-primary mb-2">P2P Bounty Hunt</h3>
                <p class="text-xs text-body leading-relaxed">
                  Put points on the line. Stake your earned points on another squad member's difficult task. If they finish by midnight they win your stake; if they fail, you collect.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono text-amber-500 font-semibold">
                <span>Staked P2P Escrow</span>
                <span>&rarr;</span>
              </div>
            </div>

            <!-- Bento 3: Macro Objectives -->
            <div class="theme-card p-6 rounded-2xl border border-border hover:border-cyan-500/40 transition-all flex flex-col justify-between">
              <div>
                <div class="w-10 h-10 rounded-xl bg-cyan-500/10 text-cyan-500 flex items-center justify-center mb-4">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                </div>
                <h3 class="text-lg font-bold text-primary mb-2">Macro Competency Goals</h3>
                <p class="text-xs text-body leading-relaxed">
                  Group your daily execution under 3 core pillars: Development, DSA, and College Work. Ensure your sprint grind aligns with long-term strategic mastery.
                </p>
              </div>
              <div class="mt-4 pt-3 border-t border-border/60 flex items-center justify-between text-xs font-mono text-cyan-500 font-semibold">
                <span>3 Core Pillars</span>
                <span>&rarr;</span>
              </div>
            </div>

          </div>
        </section>

      </main>

      <!-- SECTION 4: Authentic Cockpit Footer (Clean, High-Density, Professional) -->
      <footer class="bg-surface/50 dark:bg-[#09090b]/80 border-t border-border pt-12 pb-8 sm:pt-16 sm:pb-10 relative z-10 text-[13px] transition-colors">
        <div class="max-w-[1140px] mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-6 sm:gap-8">
          
          <!-- Col 1: Brand & Status (Clean typography, no logo icon) -->
          <div class="col-span-2 md:col-span-1 space-y-3">
             <span class="font-extrabold text-primary text-xl tracking-tight block">GLAZING</span>
             <p class="text-body text-xs leading-relaxed max-w-xs">
               Private high-density productivity matrix for 8 squad operatives. Resets nightly at midnight IST.
             </p>
             <div class="inline-flex items-center space-x-2 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-600 dark:text-emerald-400 text-[11px] font-mono">
               <span class="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
               <span>8/8 Operatives Active</span>
             </div>
          </div>

          <!-- Col 2: Platform Features -->
          <div class="space-y-3">
            <h4 class="font-bold text-primary text-xs uppercase tracking-wider font-mono">Cockpit Suite</h4>
            <ul class="space-y-2 text-body font-medium text-xs">
              <li><a href="#leaderboard-preview" class="hover:text-accent transition-colors">Daily Leaderboard Sprint</a></li>
              <li><a href="#operative-suite" class="hover:text-accent transition-colors">P2P Bounty Escrow</a></li>
              <li><a href="#features-bento" class="hover:text-accent transition-colors">Macro Objectives</a></li>
              <li><a href="#operative-suite" class="hover:text-accent transition-colors">Telemetry & Radar</a></li>
              <li><a href="javascript:void(0)" class="hover:text-accent transition-colors">Gym Checkpoint Protocol</a></li>
            </ul>
          </div>

          <!-- Col 3: Scoring Mechanics -->
          <div class="space-y-3">
            <h4 class="font-bold text-primary text-xs uppercase tracking-wider font-mono">Scoring Engine</h4>
            <ul class="space-y-2 text-body font-medium text-xs">
              <li><span class="text-accent font-mono font-semibold">15.0 pts/hr</span> — DSA Multiplier</li>
              <li><span class="text-cyan-500 font-mono font-semibold">12.5 pts/hr</span> — Dev Multiplier</li>
              <li><span class="text-amber-500 font-mono font-semibold">10.0 pts/hr</span> — College Multiplier</li>
              <li><span class="text-emerald-500 font-mono font-semibold">+5.0 pts</span> — Verified Proof of Work</li>
              <li><span class="text-emerald-500 font-mono font-semibold">+5.0 pts</span> — Daily Gym Streak</li>
            </ul>
          </div>

          <!-- Col 4: Squad Operatives -->
          <div class="space-y-3">
            <h4 class="font-bold text-primary text-xs uppercase tracking-wider font-mono">Squad Roster</h4>
            <ul class="space-y-2 text-body font-medium text-xs">
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-accent"></span>
                <span class="text-primary font-semibold">Praveen</span>
                <span class="text-muted">(Champion)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-cyan-500"></span>
                <span class="text-primary font-semibold">Harshit</span>
                <span class="text-muted">(DSA Specialist)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-amber-500"></span>
                <span class="text-primary font-semibold">Manas</span>
                <span class="text-muted">(Architect)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                <span class="text-primary font-semibold">Shivansh</span>
                <span class="text-muted">(Security)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-slate-400"></span>
                <span class="text-primary font-semibold">Adityash</span>
                <span class="text-muted">(Lead Dev)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-violet-500"></span>
                <span class="text-primary font-semibold">Harsh</span>
                <span class="text-muted">(Operative)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-sky-500"></span>
                <span class="text-primary font-semibold">Vishal</span>
                <span class="text-muted">(Operative)</span>
              </li>
              <li class="flex items-center space-x-1.5">
                <span class="w-1.5 h-1.5 rounded-full bg-orange-500"></span>
                <span class="text-primary font-semibold">Aditya</span>
                <span class="text-muted">(Operative)</span>
              </li>
            </ul>
          </div>

        </div>

        <!-- Bottom Copyright & Back to Top -->
        <div class="max-w-[1140px] mx-auto px-6 pt-6 mt-10 border-t border-border flex flex-col sm:flex-row items-center justify-between text-xs text-muted gap-3">
          <span>&copy; ${new Date().getFullYear()} Glazing Inc. High-Density Operative Accountability.</span>
          <div class="flex items-center space-x-4">
            <span class="font-mono text-[11px]">Strictly Closed-Loop Protocol</span>
            <button
              type="button"
              id="back-to-top-btn"
              class="text-accent hover:underline font-medium focus:outline-none"
            >
              Back to top &uarr;
            </button>
          </div>
        </div>
      </footer>

    </div>
  `;
}

// -------------------------------------------------------------
// Interactive 3D Canvas Wireframe Polyhedron & Orbital Engine
// (Single Expansive Canvas: Rotates strictly BEHIND the Score Panel)
// -------------------------------------------------------------
function initHero3DCanvas() {
  const canvas = document.getElementById('hero-3d-canvas') as HTMLCanvasElement;
  if (!canvas) return;

  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  let cssWidth = 0;
  let cssHeight = 0;
  let dpr = window.devicePixelRatio || 1;

  function updateDimensions() {
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    cssWidth = rect.width || 820;
    cssHeight = rect.height || 580;
    dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssWidth * dpr);
    canvas.height = Math.round(cssHeight * dpr);
  }

  updateDimensions();
  window.addEventListener('resize', updateDimensions);

  // 1. Outer 3D Icosahedron (Normalized Golden Ratio Unit Sphere)
  const phi = (1 + Math.sqrt(5)) / 2;
  const rawIco: [number, number, number][] = [
    [-1,  phi,  0], [ 1,  phi,  0], [-1, -phi,  0], [ 1, -phi,  0],
    [ 0, -1,  phi], [ 0,  1,  phi], [ 0, -1, -phi], [ 0,  1, -phi],
    [ phi,  0, -1], [ phi,  0,  1], [-phi,  0, -1], [-phi,  0,  1]
  ];
  const icoNorm = Math.sqrt(1 + phi * phi);
  const icoVertices = rawIco.map(v => [v[0] / icoNorm, v[1] / icoNorm, v[2] / icoNorm] as [number, number, number]);

  const icoEdges: [number, number][] = [];
  for (let i = 0; i < rawIco.length; i++) {
    for (let j = i + 1; j < rawIco.length; j++) {
      const dx = rawIco[i][0] - rawIco[j][0];
      const dy = rawIco[i][1] - rawIco[j][1];
      const dz = rawIco[i][2] - rawIco[j][2];
      const dist = Math.sqrt(dx * dx + dy * dy + dz * dz);
      if (Math.abs(dist - 2) < 0.1) {
        icoEdges.push([i, j]);
      }
    }
  }

  // 2. Inner Core: Vivid Floating Crimson Octahedron (Expanded for High Visibility)
  const octVertices: [number, number, number][] = [
    [ 1,  0,  0], [-1,  0,  0],
    [ 0,  1,  0], [ 0, -1,  0],
    [ 0,  0,  1], [ 0,  0, -1]
  ];
  const octEdges: [number, number][] = [
    [0, 2], [0, 3], [0, 4], [0, 5],
    [1, 2], [1, 3], [1, 4], [1, 5],
    [2, 4], [4, 3], [3, 5], [5, 2]
  ];

  // 3. Orbital Telemetry Ring (40 parametric points tilted in 3D)
  const RING_POINTS = 40;
  const ringAngles: number[] = [];
  for (let i = 0; i < RING_POINTS; i++) {
    ringAngles.push((i / RING_POINTS) * Math.PI * 2);
  }

  // 4. Floating Ambient Data Particles
  const particles: { x: number; y: number; z: number; size: number; speed: number; phase: number }[] = [];
  for (let i = 0; i < 45; i++) {
    particles.push({
      x: (Math.random() - 0.5) * 750,
      y: (Math.random() - 0.5) * 550,
      z: (Math.random() - 0.5) * 500,
      size: Math.random() * 2 + 1,
      speed: Math.random() * 0.004 + 0.002,
      phase: Math.random() * Math.PI * 2
    });
  }

  let baseAngleY = 0.45;
  let baseAngleX = 0.25;
  let baseAngleZ = 0.15;
  let lastTime = 0;

  // Responsive cursor tilt & momentum
  let mouseTiltX = 0;
  let mouseTiltY = 0;
  let targetTiltX = 0;
  let targetTiltY = 0;
  let mouseVelX = 0;
  let mouseVelY = 0;
  let lastMouseX = 0;
  let lastMouseY = 0;
  let lastMoveTime = 0;

  // Mouse Parallax & Dynamic Momentum Driver
  window.addEventListener('mousemove', (e) => {
    const normX = (e.clientX / window.innerWidth - 0.5) * 2;
    const normY = (e.clientY / window.innerHeight - 0.5) * 2;
    targetTiltY = normX * 0.38; // Responsive viewing tilt
    targetTiltX = normY * 0.28;

    const now = performance.now();
    const dtMove = Math.max(1, now - lastMoveTime);
    const dx = e.clientX - lastMouseX;
    const dy = e.clientY - lastMouseY;
    lastMouseX = e.clientX;
    lastMouseY = e.clientY;
    lastMoveTime = now;

    if (dtMove < 100) {
      mouseVelY += (dx / dtMove) * 0.015;
      mouseVelX += (dy / dtMove) * 0.012;
      mouseVelY = Math.max(-1.5, Math.min(1.5, mouseVelY));
      mouseVelX = Math.max(-1.2, Math.min(1.2, mouseVelX));
    }
  });

  window.addEventListener('mouseleave', () => {
    targetTiltX = 0;
    targetTiltY = 0;
  });

  // 3D Point Projector Helper (Full Pitch, Yaw & Roll 3-Axis Euler Engine)
  function project(
    x: number,
    y: number,
    z: number,
    cosY: number,
    sinY: number,
    cosX: number,
    sinX: number,
    cosZ: number,
    sinZ: number,
    centerX: number,
    centerY: number
  ) {
    // 1. Roll around Z
    const x1 = x * cosZ - y * sinZ;
    const y1 = x * sinZ + y * cosZ;
    const z1 = z;

    // 2. Yaw around Y
    const x2 = x1 * cosY + z1 * sinY;
    const z2 = -x1 * sinY + z1 * cosY;
    const y2 = y1;

    // 3. Pitch around X
    const y3 = y2 * cosX - z2 * sinX;
    const z3 = y2 * sinX + z2 * cosX;
    const x3 = x2;

    const fov = 700 / (700 + z3);
    const px = centerX + x3 * fov;
    const py = centerY + y3 * fov;
    return { x: px, y: py, z: z3, fov };
  }

  function render(time: number) {
    if (!ctx) return;

    if (cssWidth === 0 || cssHeight === 0) updateDimensions();

    const isDark = document.documentElement.classList.contains('dark');

    ctx.save();
    ctx.scale(dpr, dpr);
    ctx.clearRect(0, 0, cssWidth, cssHeight);

    const dt = Math.min(0.04, Math.max(0.008, (time - (lastTime || time)) * 0.001 || 0.016));
    lastTime = time;

    const t = time * 0.001;

    // Organic non-linear multi-harmonic angular velocities
    // Operates continuously even when cursor is inactive
    const autoVelY = 0.38 + 0.22 * Math.sin(t * 0.73) + 0.14 * Math.cos(t * 1.618 + 0.4) + 0.09 * Math.sin(t * 2.718);
    const autoVelX = 0.24 + 0.16 * Math.cos(t * 0.89) - 0.12 * Math.sin(t * 1.414 + 0.8) + 0.08 * Math.cos(t * 2.236);
    const autoVelZ = 0.16 + 0.12 * Math.sin(t * 0.53 + 1.2) + 0.08 * Math.cos(t * 1.17 - 0.5);

    // Exponential decay of interactive kinetic mouse impulses
    mouseVelY *= 0.94;
    mouseVelX *= 0.94;

    // Smooth spring damping for cursor tilt
    mouseTiltX += (targetTiltX - mouseTiltX) * 0.06;
    mouseTiltY += (targetTiltY - mouseTiltY) * 0.06;

    // Advance autonomous base angles
    baseAngleY += (autoVelY + mouseVelY) * dt;
    baseAngleX += (autoVelX + mouseVelX) * dt;
    baseAngleZ += autoVelZ * dt;

    // Outer Cage composite angles
    const totalAngleY = baseAngleY + mouseTiltY;
    const totalAngleX = baseAngleX + mouseTiltX;
    const totalAngleZ = baseAngleZ;

    const cosY = Math.cos(totalAngleY);
    const sinY = Math.sin(totalAngleY);
    const cosX = Math.cos(totalAngleX);
    const sinX = Math.sin(totalAngleX);
    const cosZ = Math.cos(totalAngleZ);
    const sinZ = Math.sin(totalAngleZ);

    // Organic zero-gravity floating displacement & non-linear radius breathing
    const floatX = Math.sin(t * 0.65) * 10 + Math.cos(t * 1.35 + 0.4) * 6;
    const floatY = Math.cos(t * 0.75) * 12 + Math.sin(t * 1.55 - 0.2) * 7;
    const centerX = cssWidth / 2 + floatX;
    const centerY = cssHeight / 2 + floatY;

    const radiusBreath = Math.sin(t * 0.92) * 8 + Math.sin(t * 1.84 + 1.2) * 4;
    const baseRadius = Math.min(cssWidth, cssHeight) * 0.46;
    const outerRadius = Math.max(250, Math.min(310, baseRadius)) + radiusBreath;
    // Expanded inner core radius (0.72 of outer) so red structure is prominently visible
    const innerRadius = outerRadius * 0.72;
    const ringRadius = outerRadius * 1.18;

    // ---------------------------------------------------------
    // A. Floating Ambient Constellation Particles
    // ---------------------------------------------------------
    particles.forEach(p => {
      p.y -= p.speed * 40;
      if (p.y < -300) p.y = 300;

      const pt = project(p.x, p.y, p.z, cosY, sinY, cosX, sinX, cosZ, sinZ, centerX, centerY);
      if (pt.x > 0 && pt.x < cssWidth && pt.y > 0 && pt.y < cssHeight) {
        ctx.beginPath();
        const pAlpha = 0.25 + 0.3 * Math.sin(time * 0.002 + p.phase);
        ctx.fillStyle = isDark
          ? `rgba(56, 189, 248, ${pAlpha * pt.fov})`
          : `rgba(99, 91, 255, ${pAlpha * pt.fov})`;
        ctx.arc(pt.x, pt.y, p.size * pt.fov, 0, Math.PI * 2);
        ctx.fill();
      }
    });

    // ---------------------------------------------------------
    // B. Projected Vertices (Outer Blue/Cyan Icosahedron + Inner Red Octahedron)
    // ---------------------------------------------------------
    const outerProjected = icoVertices.map(v =>
      project(v[0] * outerRadius, v[1] * outerRadius, v[2] * outerRadius, cosY, sinY, cosX, sinX, cosZ, sinZ, centerX, centerY)
    );

    // Inner core has independent counter-phase harmonics
    const innerAngleY = baseAngleY * 1.35 + Math.sin(t * 1.1) * 0.6 - mouseTiltY * 0.4;
    const innerAngleX = baseAngleX * 0.85 + Math.cos(t * 0.95) * 0.5 - mouseTiltX * 0.4;
    const innerAngleZ = baseAngleZ * 1.25 + Math.sin(t * 0.75) * 0.7;

    const innerCosY = Math.cos(innerAngleY);
    const innerSinY = Math.sin(innerAngleY);
    const innerCosX = Math.cos(innerAngleX);
    const innerSinX = Math.sin(innerAngleX);
    const innerCosZ = Math.cos(innerAngleZ);
    const innerSinZ = Math.sin(innerAngleZ);

    const innerProjected = octVertices.map(v =>
      project(v[0] * innerRadius, v[1] * innerRadius, v[2] * innerRadius, innerCosY, innerSinY, innerCosX, innerSinX, innerCosZ, innerSinZ, centerX, centerY)
    );

    // ---------------------------------------------------------
    // C. Dashed Laser Inter-Shell Struts (Connecting Red Inner to Blue Outer)
    // ---------------------------------------------------------
    ctx.save();
    ctx.setLineDash([3, 6]);
    ctx.lineWidth = 1;
    for (let i = 0; i < innerProjected.length; i++) {
      const pIn = innerProjected[i];
      const pOut = outerProjected[(i * 2) % outerProjected.length];
      const avgZ = (pIn.z + pOut.z) / 2;
      const strutAlpha = Math.max(0.12, Math.min(0.40, (avgZ + outerRadius) / (outerRadius * 2)));

      const strutGrad = ctx.createLinearGradient(pIn.x, pIn.y, pOut.x, pOut.y);
      strutGrad.addColorStop(0, `rgba(244, 63, 94, ${strutAlpha})`);
      strutGrad.addColorStop(1, `rgba(6, 182, 212, ${strutAlpha * 0.8})`);

      ctx.strokeStyle = strutGrad;
      ctx.beginPath();
      ctx.moveTo(pIn.x, pIn.y);
      ctx.lineTo(pOut.x, pOut.y);
      ctx.stroke();
    }
    ctx.restore();

    // ---------------------------------------------------------
    // D. Vivid Red/Crimson Inner Core Edges (Clearly Visible & Emphasized)
    // ---------------------------------------------------------
    octEdges.forEach(([i, j]) => {
      const p1 = innerProjected[i];
      const p2 = innerProjected[j];
      const avgZ = (p1.z + p2.z) / 2;
      const alpha = Math.max(0.35, Math.min(0.95, (avgZ + innerRadius) / (innerRadius * 1.8)));

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);

      const redGrad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      if (isDark) {
        redGrad.addColorStop(0, `rgba(244, 63, 94, ${alpha})`);
        redGrad.addColorStop(1, `rgba(251, 113, 133, ${alpha * 0.9})`);
      } else {
        redGrad.addColorStop(0, `rgba(225, 29, 72, ${alpha * 0.9})`);
        redGrad.addColorStop(1, `rgba(244, 63, 94, ${alpha * 0.8})`);
      }

      ctx.strokeStyle = redGrad;
      ctx.lineWidth = 2.0;
      ctx.stroke();
    });

    // ---------------------------------------------------------
    // E. Red Inner Core Vertices (Luminous Rose Bloom Halos)
    // ---------------------------------------------------------
    innerProjected.forEach(p => {
      const nodeAlpha = Math.max(0.4, Math.min(1.0, (p.z + innerRadius) / (innerRadius * 1.8)));

      const rHalo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 14 * p.fov);
      rHalo.addColorStop(0, isDark ? `rgba(244, 63, 94, ${0.85 * nodeAlpha})` : `rgba(225, 29, 72, ${0.75 * nodeAlpha})`);
      rHalo.addColorStop(0.5, isDark ? `rgba(251, 113, 133, ${0.4 * nodeAlpha})` : `rgba(244, 63, 94, ${0.35 * nodeAlpha})`);
      rHalo.addColorStop(1, 'rgba(244, 63, 94, 0)');
      ctx.fillStyle = rHalo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 14 * p.fov, 0, Math.PI * 2);
      ctx.fill();

      // White-Pink Hot Core
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.5 * p.fov, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#ffffff' : '#fda4af';
      ctx.fill();
    });

    // ---------------------------------------------------------
    // F. Outer Blue/Cyan Icosahedron Edges
    // ---------------------------------------------------------
    icoEdges.forEach(([i, j]) => {
      const p1 = outerProjected[i];
      const p2 = outerProjected[j];
      const avgZ = (p1.z + p2.z) / 2;
      const depthFactor = Math.max(0.20, Math.min(0.85, (avgZ + outerRadius) / (outerRadius * 2)));

      ctx.beginPath();
      ctx.moveTo(p1.x, p1.y);
      ctx.lineTo(p2.x, p2.y);

      const grad = ctx.createLinearGradient(p1.x, p1.y, p2.x, p2.y);
      if (isDark) {
        grad.addColorStop(0, `rgba(99, 91, 255, ${depthFactor})`);
        grad.addColorStop(1, `rgba(6, 182, 212, ${depthFactor * 0.9})`);
      } else {
        grad.addColorStop(0, `rgba(79, 70, 229, ${depthFactor * 0.85})`);
        grad.addColorStop(1, `rgba(2, 132, 199, ${depthFactor * 0.75})`);
      }

      ctx.strokeStyle = grad;
      ctx.lineWidth = Math.max(1, depthFactor * 1.8);
      ctx.stroke();
    });

    // ---------------------------------------------------------
    // G. Orbital Telemetry Gyroscope Ring & Satellite Beacon
    // ---------------------------------------------------------
    const ringTiltX = 0.58 + Math.sin(t * 0.45) * 0.12;
    const ringTiltZ = 0.38 + Math.cos(t * 0.55) * 0.10;
    const ringCosTX = Math.cos(ringTiltX);
    const ringSinTX = Math.sin(ringTiltX);
    const ringCosTZ = Math.cos(ringTiltZ);
    const ringSinTZ = Math.sin(ringTiltZ);

    const ringProjected = ringAngles.map(theta => {
      const rx = Math.cos(theta) * ringRadius;
      const rz = Math.sin(theta) * ringRadius;
      const rxT = rx * ringCosTZ;
      const ryT = -rx * ringSinTZ + rz * ringSinTX;
      const rzT = rz * ringCosTX;
      return project(rxT, ryT, rzT, cosY, sinY, cosX, sinX, cosZ, sinZ, centerX, centerY);
    });

    ctx.save();
    ctx.beginPath();
    for (let i = 0; i < ringProjected.length; i++) {
      const p = ringProjected[i];
      if (i === 0) ctx.moveTo(p.x, p.y);
      else ctx.lineTo(p.x, p.y);
    }
    ctx.closePath();
    ctx.setLineDash([4, 6]);
    ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.35)' : 'rgba(99, 91, 255, 0.3)';
    ctx.lineWidth = 1.2;
    ctx.stroke();
    ctx.restore();

    // Orbiting Satellite Beacon with non-linear Keplerian orbital velocity
    const orbitBase = t * 1.05;
    const beaconTheta = (orbitBase + 0.38 * Math.sin(orbitBase)) % (Math.PI * 2);
    const bx = Math.cos(beaconTheta) * ringRadius;
    const bz = Math.sin(beaconTheta) * ringRadius;
    const bxT = bx * ringCosTZ;
    const byT = -bx * ringSinTZ + bz * ringSinTX;
    const bzT = bz * ringCosTX;
    const beaconPt = project(bxT, byT, bzT, cosY, sinY, cosX, sinX, cosZ, sinZ, centerX, centerY);

    // Beacon Outer Bloom
    const bBloom = ctx.createRadialGradient(
      beaconPt.x, beaconPt.y, 0,
      beaconPt.x, beaconPt.y, 16 * beaconPt.fov
    );
    bBloom.addColorStop(0, isDark ? 'rgba(56, 189, 248, 0.95)' : 'rgba(99, 91, 255, 0.85)');
    bBloom.addColorStop(0.4, isDark ? 'rgba(99, 91, 255, 0.45)' : 'rgba(56, 189, 248, 0.35)');
    bBloom.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = bBloom;
    ctx.beginPath();
    ctx.arc(beaconPt.x, beaconPt.y, 16 * beaconPt.fov, 0, Math.PI * 2);
    ctx.fill();

    // Beacon Core
    ctx.beginPath();
    ctx.arc(beaconPt.x, beaconPt.y, 3.5 * beaconPt.fov, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();

    // ---------------------------------------------------------
    // H. Outer Vertices: Radiant Bloom Halos & Active Reticles
    // ---------------------------------------------------------
    outerProjected.forEach((p, idx) => {
      const nodeAlpha = Math.max(0.35, Math.min(1.0, (p.z + outerRadius) / (outerRadius * 1.6)));

      // 1. Radial Diffuse Halo Bloom
      const halo = ctx.createRadialGradient(p.x, p.y, 0, p.x, p.y, 15 * p.fov);
      if (isDark) {
        halo.addColorStop(0, `rgba(6, 182, 212, ${0.75 * nodeAlpha})`);
        halo.addColorStop(0.5, `rgba(99, 91, 255, ${0.4 * nodeAlpha})`);
        halo.addColorStop(1, 'rgba(99, 91, 255, 0)');
      } else {
        halo.addColorStop(0, `rgba(79, 70, 229, ${0.65 * nodeAlpha})`);
        halo.addColorStop(0.5, `rgba(2, 132, 199, ${0.35 * nodeAlpha})`);
        halo.addColorStop(1, 'rgba(79, 70, 229, 0)');
      }

      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 15 * p.fov, 0, Math.PI * 2);
      ctx.fill();

      // 2. High-Density Core
      ctx.beginPath();
      ctx.arc(p.x, p.y, 4 * p.fov, 0, Math.PI * 2);
      ctx.fillStyle = isDark ? '#ffffff' : '#312e81';
      ctx.fill();

      // 3. Tactical Target Lock on Leading Vertices
      if (idx === 1 || idx === 8) {
        const pingR = 7 + (Math.sin(time * 0.005 + idx) * 3 + 3) * p.fov;
        ctx.beginPath();
        ctx.arc(p.x, p.y, pingR, 0, Math.PI * 2);
        ctx.strokeStyle = isDark ? 'rgba(56, 189, 248, 0.65)' : 'rgba(99, 91, 255, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    ctx.restore();

    requestAnimationFrame(render);
  }

  requestAnimationFrame(render);
}

// -------------------------------------------------------------
// Mouse 3D Parallax on Hero Card Stack
// -------------------------------------------------------------
function initHeroParallax() {
  const cardStack = document.getElementById('hero-3d-card-stack');
  if (!cardStack) return;

  window.addEventListener('mousemove', (e) => {
    const rect = cardStack.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const deltaX = (e.clientX - centerX) / (window.innerWidth / 2);
    const deltaY = (e.clientY - centerY) / (window.innerHeight / 2);

    const rotX = -deltaY * 12;
    const rotY = deltaX * 14;

    cardStack.style.transform = `rotateX(${rotX}deg) rotateY(${rotY}deg)`;
  });

  cardStack.addEventListener('mouseleave', () => {
    cardStack.style.transform = 'rotateX(4deg) rotateY(-8deg)';
  });
}

// -------------------------------------------------------------
// Interactive Multiplier Engine Simulator (Algorithm Section)
// -------------------------------------------------------------
function initSimulator() {
  let currentRate = 15.0;
  let currentDomainName = 'dsa';
  let currentHours = 4.0;
  let hasProof = true;
  let hasGym = true;

  const domainChips = document.querySelectorAll('.sim-domain-chip');
  const hoursSlider = document.getElementById('sim-hours-slider') as HTMLInputElement;
  const hoursDisplay = document.getElementById('sim-hours-display');
  const proofCheck = document.getElementById('sim-proof-check') as HTMLInputElement;
  const gymCheck = document.getElementById('sim-gym-check') as HTMLInputElement;
  
  const formulaEl = document.getElementById('sim-formula');
  const totalScoreEl = document.getElementById('sim-total-score');
  const codeDomainNameEl = document.getElementById('code-domain-name');
  const codeRateLine = document.getElementById('code-line-rate');
  const codeProofLine = document.getElementById('code-line-proof');
  const codeGymLine = document.getElementById('code-line-gym');

  function calculate() {
    const basePts = currentHours * currentRate;
    const proofPts = hasProof ? 5.0 : 0.0;
    const gymPts = hasGym ? 5.0 : 0.0;
    const total = basePts + proofPts + gymPts;

    if (hoursDisplay) hoursDisplay.textContent = `${currentHours.toFixed(1)} hrs`;
    if (totalScoreEl) totalScoreEl.textContent = `${total.toFixed(1)} pts`;
    
    if (formulaEl) {
      const parts = [`(${currentHours.toFixed(1)} × ${currentRate.toFixed(1)})`];
      if (hasProof) parts.push('+ 5 proof');
      if (hasGym) parts.push('+ 5 gym');
      formulaEl.textContent = `${parts.join(' ')} = ${total.toFixed(1)} pts`;
    }

    if (codeDomainNameEl) codeDomainNameEl.textContent = `"${currentDomainName}"`;

    // Highlight corresponding active lines in code card
    if (codeProofLine) {
      codeProofLine.className = hasProof ? 'pl-4 transition-colors p-0.5 rounded bg-accent/20 text-white' : 'pl-4 transition-colors p-0.5 rounded text-slate-500';
    }
    if (codeGymLine) {
      codeGymLine.className = hasGym ? 'pl-4 transition-colors p-0.5 rounded bg-emerald-500/20 text-emerald-400' : 'pl-4 transition-colors p-0.5 rounded text-slate-500';
    }
    if (codeRateLine) {
      codeRateLine.className = 'pl-4 transition-colors p-0.5 rounded bg-white/10 text-white';
    }
  }

  domainChips.forEach(chip => {
    chip.addEventListener('click', () => {
      domainChips.forEach(c => {
        c.classList.remove('active', 'border-accent', 'bg-accent', 'text-white', 'shadow-sm');
        c.classList.add('border-border', 'bg-surface', 'text-body');
      });
      chip.classList.add('active', 'border-accent', 'bg-accent', 'text-white', 'shadow-sm');
      chip.classList.remove('border-border', 'bg-surface', 'text-body');
      
      currentRate = parseFloat(chip.getAttribute('data-rate') || '15.0');
      currentDomainName = chip.getAttribute('data-domain') || 'dsa';
      calculate();
    });
  });

  if (hoursSlider) {
    hoursSlider.addEventListener('input', () => {
      currentHours = parseFloat(hoursSlider.value);
      calculate();
    });
  }

  if (proofCheck) {
    proofCheck.addEventListener('change', () => {
      hasProof = proofCheck.checked;
      calculate();
    });
  }

  if (gymCheck) {
    gymCheck.addEventListener('change', () => {
      hasGym = gymCheck.checked;
      calculate();
    });
  }

  calculate();
}

// -------------------------------------------------------------
// Suite Tab Switcher (Leaderboard vs Bounty vs Radar)
// -------------------------------------------------------------
function initSuiteTabs() {
  const tabButtons = document.querySelectorAll('.suite-tab-btn');
  const viewRace = document.getElementById('suite-view-race');
  const viewBounty = document.getElementById('suite-view-bounty');
  const viewRadar = document.getElementById('suite-view-radar');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      const targetTab = btn.getAttribute('data-suite-tab');
      
      tabButtons.forEach(b => {
        b.classList.remove('active', 'border-accent', 'bg-accent/5', 'dark:bg-accent/10');
        b.classList.add('border-border', 'bg-surface');
      });

      btn.classList.add('active', 'border-accent', 'bg-accent/5', 'dark:bg-accent/10');
      btn.classList.remove('border-border', 'bg-surface');

      if (viewRace) viewRace.classList.add('hidden');
      if (viewBounty) viewBounty.classList.add('hidden');
      if (viewRadar) viewRadar.classList.add('hidden');

      if (targetTab === 'race' && viewRace) viewRace.classList.remove('hidden');
      if (targetTab === 'bounty' && viewBounty) viewBounty.classList.remove('hidden');
      if (targetTab === 'radar' && viewRadar) viewRadar.classList.remove('hidden');
    });
  });
}

// -------------------------------------------------------------
// Setup Landing Logic
// -------------------------------------------------------------
export function setupLandingLogic(navigateFn: (route: string) => void) {
  warmupBackend();
  const signInBtn = document.getElementById('nav-sign-in-btn');
  const startBtn = document.getElementById('hero-start-btn');
  const darkToggle = document.getElementById('dark-mode-toggle');
  const backToTopBtn = document.getElementById('back-to-top-btn');

  if (darkToggle) {
    darkToggle.addEventListener('click', () => {
      document.documentElement.classList.toggle('dark');
      const isDark = document.documentElement.classList.contains('dark');
      localStorage.setItem('theme', isDark ? 'dark' : 'light');
    });
  }

  if (signInBtn) {
    signInBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigateFn('login');
    });
  }

  if (startBtn) {
    startBtn.addEventListener('click', (e) => {
      e.preventDefault();
      navigateFn('login');
    });
  }

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  // Seamless header scroll state (transparent at top -> subtle hairline on scroll)
  const landingHeader = document.getElementById('landing-header');
  if (landingHeader) {
    const scrolledClasses = [
      'bg-[#f6efe3]/80',
      'dark:bg-[#121d24]/78',
      'backdrop-blur-xl',
      'border-[#2e434f]/10',
      'dark:border-white/[0.07]'
    ];
    const syncHeader = () => {
      const scrolled = window.scrollY > 24;
      landingHeader.classList.toggle('bg-transparent', !scrolled);
      landingHeader.classList.toggle('border-transparent', !scrolled);
      scrolledClasses.forEach(cls => landingHeader.classList.toggle(cls, scrolled));
    };
    syncHeader();
    window.addEventListener('scroll', syncHeader, { passive: true });
    window.addEventListener('hashchange', () => {
      window.removeEventListener('scroll', syncHeader);
    }, { once: true });
  }

  // Initialize interactive dynamic features
  initHero3DCanvas();
  initHeroParallax();
  initSimulator();
  initSuiteTabs();
}
