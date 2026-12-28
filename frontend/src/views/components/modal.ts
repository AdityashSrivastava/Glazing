export function renderCreateTaskModal(): string {
  return `
    <div id="create-task-modal" role="dialog" aria-modal="true" aria-labelledby="create-task-modal-title" data-state="closed" class="winner-modal-backdrop fixed inset-0 bg-[#122029]/40 dark:bg-[#050a0f]/68 backdrop-blur-md z-50 hidden flex items-center justify-center p-3 sm:p-4">
      <div class="winner-modal-surface ios-modal-glass w-full max-w-[440px] relative rounded-[26px] max-h-[92vh] flex flex-col overflow-hidden">

        <!-- Header -->
        <div class="flex items-start justify-between gap-3 px-5 pt-5 pb-3.5 flex-shrink-0">
          <div class="flex items-center gap-3 min-w-0">
            <div class="w-9 h-9 rounded-[12px] bg-[#6c96a8]/18 dark:bg-[#6c96a8]/22 border border-[#5c8597]/28 dark:border-[#9ec7d8]/28 flex items-center justify-center text-[#2e434f] dark:text-[#fbe1b5] shrink-0 shadow-[inset_0_1px_0_rgba(255,255,255,0.45)]">
              <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2.2" d="M12 4v16m8-8H4"/>
              </svg>
            </div>
            <div class="min-w-0">
              <h2 id="create-task-modal-title" class="text-[16px] font-bold tracking-tight text-[#121d24] dark:text-[#fbe1b5] leading-tight">Initialize Task</h2>
              <p class="text-[11.5px] text-[#4f6470] dark:text-[#9eb3bd] truncate mt-0.5">Log a focused directive to the feed</p>
            </div>
          </div>
          <button id="close-modal-btn" type="button" aria-label="Close modal" class="w-8 h-8 rounded-full flex items-center justify-center text-[#4f6470] dark:text-[#a8bcc6] bg-black/[0.04] dark:bg-white/[0.06] hover:bg-black/[0.09] dark:hover:bg-white/[0.12] border border-[#2e434f]/10 dark:border-white/10 hover:text-[#121d24] dark:hover:text-[#fbe1b5] transition-all cursor-pointer shrink-0">
            <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
            </svg>
          </button>
        </div>

        <form id="create-task-form" class="flex flex-col flex-1 overflow-hidden min-h-0">
          <div class="overflow-y-auto px-5 pb-4 space-y-3.5 flex-1 custom-scrollbar">

            <!-- Title -->
            <div>
              <label for="task-title" class="block text-[11.5px] font-semibold tracking-wide text-[#35464f] dark:text-[#c5d4da] mb-1.5">Title</label>
              <input
                type="text"
                id="task-title"
                required
                autocomplete="off"
                class="w-full h-11 px-3.5 rounded-[13px] bg-white/75 dark:bg-black/28 border border-[#2e434f]/14 dark:border-white/12 text-[13.5px] font-medium text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#5c707a]/70 dark:placeholder:text-[#9cb0ba]/55 shadow-[inset_0_1px_2px_rgba(46,67,79,0.05)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] focus:outline-none focus:border-[#5c8597] focus:ring-3 focus:ring-[#6c96a8]/22 transition-all"
                placeholder="What are you working on?"
              />
            </div>

            <!-- Duration Dial Card -->
            <div class="p-3.5 rounded-[18px] modal-subglass">
              <div class="flex items-center justify-between gap-2 mb-3">
                <span class="text-[11.5px] font-semibold tracking-wide text-[#35464f] dark:text-[#c5d4da]">Duration</span>
                <div class="flex items-center gap-1.5">
                  <span id="create-task-time-equiv" class="text-[11px] font-mono font-semibold text-[#3f6272] dark:text-[#9cc3d4] tabular-nums">1h 00m · 1.00h</span>
                  <span id="create-task-xp-preview" class="text-[10.5px] font-mono font-bold px-2 py-0.5 rounded-full bg-[#8da249]/18 dark:bg-[#8da249]/22 border border-[#748838]/30 dark:border-[#a8c25c]/32 text-[#4c5b21] dark:text-[#cfe28c] tabular-nums">+5.0 pts</span>
                </div>
              </div>

              <!-- iOS Clock Stepper Dial -->
              <div class="flex items-center justify-center gap-2.5 sm:gap-3 py-1">
                <!-- Hours -->
                <div class="flex flex-col items-center">
                  <div class="flex items-center gap-1.5">
                    <button type="button" id="create-btn-dec-hour" aria-label="Decrease hours" class="btn-tactile w-8 h-8 rounded-[10px] flex items-center justify-center bg-white/65 dark:bg-white/[0.07] hover:bg-white/90 dark:hover:bg-white/[0.14] border border-[#2e434f]/12 dark:border-white/12 text-[#2e434f] dark:text-[#d8e3e8] text-base font-medium leading-none cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">&minus;</button>
                    <input
                      type="number"
                      id="create-task-hours"
                      min="0"
                      max="12"
                      value="01"
                      aria-label="Hours"
                      class="ios-num-input w-[58px] h-12 text-center text-[22px] font-bold font-mono bg-white/80 dark:bg-black/32 rounded-[14px] border border-[#2e434f]/14 dark:border-white/12 focus:border-[#5c8597] focus:ring-3 focus:ring-[#6c96a8]/22 text-[#121d24] dark:text-[#fbe1b5] focus:outline-none shadow-[inset_0_1px_3px_rgba(46,67,79,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.34)] transition-all"
                    />
                    <button type="button" id="create-btn-inc-hour" aria-label="Increase hours" class="btn-tactile w-8 h-8 rounded-[10px] flex items-center justify-center bg-white/65 dark:bg-white/[0.07] hover:bg-white/90 dark:hover:bg-white/[0.14] border border-[#2e434f]/12 dark:border-white/12 text-[#2e434f] dark:text-[#d8e3e8] text-base font-medium leading-none cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">+</button>
                  </div>
                  <span class="text-[10px] uppercase font-mono text-[#526773] dark:text-[#8fa5b0] mt-1.5 font-semibold tracking-widest">Hours</span>
                </div>

                <div class="text-2xl font-bold text-[#5c8597]/75 dark:text-[#8eb9cb]/75 font-mono pb-5 select-none">:</div>

                <!-- Minutes -->
                <div class="flex flex-col items-center">
                  <div class="flex items-center gap-1.5">
                    <button type="button" id="create-btn-dec-min" aria-label="Decrease minutes" class="btn-tactile w-8 h-8 rounded-[10px] flex items-center justify-center bg-white/65 dark:bg-white/[0.07] hover:bg-white/90 dark:hover:bg-white/[0.14] border border-[#2e434f]/12 dark:border-white/12 text-[#2e434f] dark:text-[#d8e3e8] text-base font-medium leading-none cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">&minus;</button>
                    <input
                      type="number"
                      id="create-task-minutes"
                      min="0"
                      max="59"
                      value="00"
                      aria-label="Minutes"
                      class="ios-num-input w-[58px] h-12 text-center text-[22px] font-bold font-mono bg-white/80 dark:bg-black/32 rounded-[14px] border border-[#2e434f]/14 dark:border-white/12 focus:border-[#5c8597] focus:ring-3 focus:ring-[#6c96a8]/22 text-[#121d24] dark:text-[#fbe1b5] focus:outline-none shadow-[inset_0_1px_3px_rgba(46,67,79,0.06)] dark:shadow-[inset_0_1px_3px_rgba(0,0,0,0.34)] transition-all"
                    />
                    <button type="button" id="create-btn-inc-min" aria-label="Increase minutes" class="btn-tactile w-8 h-8 rounded-[10px] flex items-center justify-center bg-white/65 dark:bg-white/[0.07] hover:bg-white/90 dark:hover:bg-white/[0.14] border border-[#2e434f]/12 dark:border-white/12 text-[#2e434f] dark:text-[#d8e3e8] text-base font-medium leading-none cursor-pointer shadow-[inset_0_1px_0_rgba(255,255,255,0.65)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.1)]">+</button>
                  </div>
                  <span class="text-[10px] uppercase font-mono text-[#526773] dark:text-[#8fa5b0] mt-1.5 font-semibold tracking-widest">Minutes</span>
                </div>
              </div>

              <!-- Quick Presets -->
              <div class="mt-3 pt-2.5 border-t border-[#2e434f]/10 dark:border-white/10 space-y-2 text-[11px] font-mono">
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] uppercase tracking-wider text-[#5a6f7a] dark:text-[#869ca7] font-semibold w-7 shrink-0">Set</span>
                  <div class="grid grid-cols-4 gap-1.5 flex-1">
                    <button type="button" class="create-preset-set ios-preset-chip py-1 rounded-[10px] font-semibold text-center cursor-pointer" data-h="0" data-m="25">25m</button>
                    <button type="button" class="create-preset-set ios-preset-chip py-1 rounded-[10px] font-semibold text-center cursor-pointer" data-h="0" data-m="50">50m</button>
                    <button type="button" class="create-preset-set ios-preset-chip py-1 rounded-[10px] font-semibold text-center cursor-pointer" data-h="1" data-m="30">1h 30m</button>
                    <button type="button" class="create-preset-set ios-preset-chip py-1 rounded-[10px] font-semibold text-center cursor-pointer" data-h="2" data-m="0">2h</button>
                  </div>
                </div>
                <div class="flex items-center justify-between gap-2">
                  <span class="text-[10px] uppercase tracking-wider text-[#5a6f7a] dark:text-[#869ca7] font-semibold w-7 shrink-0">Add</span>
                  <div class="grid grid-cols-3 gap-1.5 flex-1">
                    <button type="button" class="create-quick-add ios-preset-chip py-1 rounded-[10px] font-medium text-center cursor-pointer" data-mins="15">+15m</button>
                    <button type="button" class="create-quick-add ios-preset-chip py-1 rounded-[10px] font-medium text-center cursor-pointer" data-mins="30">+30m</button>
                    <button type="button" class="create-quick-add ios-preset-chip py-1 rounded-[10px] font-medium text-center cursor-pointer" data-mins="60">+1h</button>
                  </div>
                </div>
              </div>

              <input type="hidden" id="task-est" name="estimated_hours" value="1.0" required />
            </div>

            <!-- Goal Select -->
            <div>
              <label for="task-goal-id" class="block text-[11.5px] font-semibold tracking-wide text-[#35464f] dark:text-[#c5d4da] mb-1.5">Linked Goal</label>
              <div class="relative">
                <select
                  id="task-goal-id"
                  class="appearance-none w-full h-11 pl-3.5 pr-10 rounded-[13px] bg-white/75 dark:bg-black/28 border border-[#2e434f]/14 dark:border-white/12 text-[13.5px] font-medium text-[#121d24] dark:text-[#fbe1b5] shadow-[inset_0_1px_2px_rgba(46,67,79,0.05)] dark:shadow-[inset_0_1px_2px_rgba(0,0,0,0.28)] focus:outline-none focus:border-[#5c8597] focus:ring-3 focus:ring-[#6c96a8]/22 transition-all cursor-pointer truncate"
                >
                  <option value="" data-rate="5">No linked goal (5 pts/hr)</option>
                </select>
                <span class="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-[#4f6470] dark:text-[#9eb3bd]">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                  </svg>
                </span>
              </div>
            </div>

            <!-- Private Task iOS Toggle -->
            <label for="task-private" class="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-[14px] modal-subglass cursor-pointer select-none transition-colors hover:border-[#5c8597]/30">
              <div class="flex items-center gap-2.5 min-w-0">
                <div class="w-7 h-7 rounded-[9px] bg-[#2e434f]/[0.08] dark:bg-white/[0.07] border border-[#2e434f]/10 dark:border-white/10 flex items-center justify-center text-[#35464f] dark:text-[#c5d4da] shrink-0">
                  <svg class="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"/>
                  </svg>
                </div>
                <div class="min-w-0">
                  <div class="text-[12.5px] font-semibold text-[#121d24] dark:text-[#fbe1b5] leading-tight">Private task</div>
                  <div class="text-[11px] text-[#526773] dark:text-[#8fa5b0] truncate">Only visible to you</div>
                </div>
              </div>
              <div class="relative shrink-0">
                <input type="checkbox" id="task-private" class="sr-only peer" />
                <div class="ios-toggle-track"></div>
              </div>
            </label>
          </div>

          <!-- Footer Actions -->
          <div class="px-5 py-3.5 border-t border-[#2e434f]/10 dark:border-white/10 bg-white/25 dark:bg-black/15 flex items-center gap-2.5 flex-shrink-0">
            <button type="button" id="cancel-task-btn" class="ios-btn-glass !rounded-[13px] h-11 px-4 text-[13px] font-medium cursor-pointer shrink-0">
              Cancel
            </button>
            <button type="submit" id="submit-task-btn" class="btn-tactile flex-1 h-11 rounded-[13px] text-[13.5px] font-semibold bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#6c96a8] dark:hover:bg-[#7da8ba] text-[#fbe1b5] dark:text-[#0f1920] shadow-[inset_0_1px_0_rgba(255,255,255,0.28),0_8px_20px_rgba(16,26,33,0.22)] border border-white/15 cursor-pointer transition-all disabled:opacity-60 disabled:cursor-not-allowed">
              Create Task
            </button>
          </div>
        </form>

      </div>
    </div>
  `;
}
