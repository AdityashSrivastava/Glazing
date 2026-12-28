export function renderCreateTaskModal(): string {
  return `
    <div id="create-task-modal" class="fixed inset-0 bg-[#1a2933]/35 dark:bg-[#060c11]/68 backdrop-blur-md z-50 hidden flex items-center justify-center p-3 sm:p-4 transition-opacity duration-200">
      <div class="w-full max-w-md relative rounded-[24px] max-h-[92vh] flex flex-col p-5 overflow-hidden bg-white/80 dark:bg-[#17242c]/80 backdrop-blur-2xl border border-white/75 dark:border-[#fbe1b5]/18 shadow-[inset_0_1px_0_rgba(255,255,255,0.9),0_24px_60px_rgba(24,38,46,0.22)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.16),0_28px_68px_rgba(4,9,14,0.62)]">
        
        <div class="flex justify-between items-center mb-4 flex-shrink-0">
          <h2 class="text-base font-bold tracking-tight text-[#121d24] dark:text-[#fbe1b5]">New Task</h2>
          <button id="close-modal-btn" type="button" aria-label="Close modal" class="w-8 h-8 rounded-full flex items-center justify-center text-[#3b4e59] dark:text-[#c7d5db] hover:text-[#121d24] dark:hover:text-[#fbe1b5] hover:bg-black/8 dark:hover:bg-white/10 transition-colors text-xl leading-none cursor-pointer">&times;</button>
        </div>

        <form id="create-task-form" class="flex flex-col flex-1 overflow-hidden min-h-0">
          <div class="overflow-y-auto pr-0.5 space-y-4 flex-1 custom-scrollbar">
            <div>
              <label for="task-title" class="block text-xs font-semibold mb-1.5 text-[#35464f] dark:text-[#c5d4da]">Title</label>
              <input type="text" id="task-title" required class="w-full h-10 px-3.5 rounded-xl bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm font-medium text-[#121d24] dark:text-[#fbe1b5] placeholder:text-[#5c707a]/75 dark:placeholder:text-[#9cb0ba]/65 focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/25 transition-all" placeholder="What are you working on?" />
            </div>

            <!-- Compact Duration Picker -->
            <div class="p-3.5 rounded-2xl modal-subglass">
              <div class="flex items-center justify-between mb-2.5">
                <label class="text-xs font-semibold text-[#35464f] dark:text-[#c5d4da]">Duration</label>
                <span id="create-task-time-equiv" class="text-[11px] font-mono font-bold text-[#466c7d] dark:text-[#8eb9cb]">1 hr 00 min (1.00h)</span>
              </div>

              <div class="flex items-center justify-center gap-3 py-1">
                <!-- Hours -->
                <div class="flex flex-col items-center">
                  <span class="text-[10px] uppercase font-mono text-[#4f6470] dark:text-[#9eb3bd] mb-1 font-semibold tracking-wider">Hours</span>
                  <div class="flex items-center">
                    <input 
                      type="number" 
                      id="create-task-hours" 
                      min="0" 
                      max="12" 
                      value="1" 
                      class="w-14 h-10 text-center text-lg font-bold font-mono bg-white/80 dark:bg-black/30 rounded-xl border border-[#2e434f]/15 dark:border-white/14 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] focus:outline-none transition-all"
                    />
                    <div class="flex flex-col ml-1 gap-0.5">
                      <button type="button" id="create-btn-inc-hour" class="w-5 h-[19px] flex items-center justify-center rounded-md bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-[#35464f] dark:text-[#c5d4da] text-[11px] font-bold transition-colors cursor-pointer">+</button>
                      <button type="button" id="create-btn-dec-hour" class="w-5 h-[19px] flex items-center justify-center rounded-md bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-[#35464f] dark:text-[#c5d4da] text-[11px] font-bold transition-colors cursor-pointer">-</button>
                    </div>
                  </div>
                </div>

                <div class="text-xl font-bold text-[#5c8597] dark:text-[#8eb9cb] font-mono pt-4 select-none">:</div>

                <!-- Minutes -->
                <div class="flex flex-col items-center">
                  <span class="text-[10px] uppercase font-mono text-[#4f6470] dark:text-[#9eb3bd] mb-1 font-semibold tracking-wider">Minutes</span>
                  <div class="flex items-center">
                    <input 
                      type="number" 
                      id="create-task-minutes" 
                      min="0" 
                      max="59" 
                      value="0" 
                      class="w-14 h-10 text-center text-lg font-bold font-mono bg-white/80 dark:bg-black/30 rounded-xl border border-[#2e434f]/15 dark:border-white/14 focus:border-[#5c8597] text-[#121d24] dark:text-[#fbe1b5] focus:outline-none transition-all"
                    />
                    <div class="flex flex-col ml-1 gap-0.5">
                      <button type="button" id="create-btn-inc-min" class="w-5 h-[19px] flex items-center justify-center rounded-md bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-[#35464f] dark:text-[#c5d4da] text-[11px] font-bold transition-colors cursor-pointer">+</button>
                      <button type="button" id="create-btn-dec-min" class="w-5 h-[19px] flex items-center justify-center rounded-md bg-black/[0.05] dark:bg-white/[0.08] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] text-[#35464f] dark:text-[#c5d4da] text-[11px] font-bold transition-colors cursor-pointer">-</button>
                    </div>
                  </div>
                </div>
              </div>

              <!-- Quick Presets -->
              <div class="flex flex-wrap items-center justify-center gap-1.5 mt-3 pt-2.5 border-t border-[#2e434f]/10 dark:border-white/10 text-[11px] font-mono">
                <button type="button" class="create-quick-add px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#6c96a8]/20 text-[#35464f] dark:text-[#c5d4da] border border-transparent hover:border-[#6c96a8]/35 transition-colors cursor-pointer" data-mins="15">+15m</button>
                <button type="button" class="create-quick-add px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#6c96a8]/20 text-[#35464f] dark:text-[#c5d4da] border border-transparent hover:border-[#6c96a8]/35 transition-colors cursor-pointer" data-mins="30">+30m</button>
                <button type="button" class="create-quick-add px-2 py-0.5 rounded-full bg-black/[0.05] dark:bg-white/[0.07] hover:bg-[#6c96a8]/20 text-[#35464f] dark:text-[#c5d4da] border border-transparent hover:border-[#6c96a8]/35 transition-colors cursor-pointer" data-mins="60">+1h</button>
                <span class="h-3 w-px bg-[#2e434f]/15 dark:bg-white/15 mx-0.5"></span>
                <button type="button" class="create-preset-set px-2 py-0.5 rounded-full bg-[#6c96a8]/15 text-[#2e434f] dark:text-[#c2dde8] border border-[#6c96a8]/30 font-semibold hover:bg-[#6c96a8]/28 transition-colors cursor-pointer" data-h="0" data-m="25">25m</button>
                <button type="button" class="create-preset-set px-2 py-0.5 rounded-full bg-[#6c96a8]/15 text-[#2e434f] dark:text-[#c2dde8] border border-[#6c96a8]/30 font-semibold hover:bg-[#6c96a8]/28 transition-colors cursor-pointer" data-h="0" data-m="50">50m</button>
                <button type="button" class="create-preset-set px-2 py-0.5 rounded-full bg-[#6c96a8]/15 text-[#2e434f] dark:text-[#c2dde8] border border-[#6c96a8]/30 font-semibold hover:bg-[#6c96a8]/28 transition-colors cursor-pointer" data-h="1" data-m="30">1h 30m</button>
                <button type="button" class="create-preset-set px-2 py-0.5 rounded-full bg-[#6c96a8]/15 text-[#2e434f] dark:text-[#c2dde8] border border-[#6c96a8]/30 font-semibold hover:bg-[#6c96a8]/28 transition-colors cursor-pointer" data-h="2" data-m="0">2h</button>
              </div>

              <input type="hidden" id="task-est" name="estimated_hours" value="1.0" required />
            </div>

            <div>
              <label for="task-goal-id" class="block text-xs font-semibold mb-1.5 text-[#35464f] dark:text-[#c5d4da]">Goal</label>
              <select id="task-goal-id" class="w-full h-10 px-3 rounded-xl bg-white/75 dark:bg-black/25 border border-[#2e434f]/15 dark:border-white/12 text-sm font-medium text-[#121d24] dark:text-[#fbe1b5] focus:outline-none focus:border-[#5c8597] focus:ring-2 focus:ring-[#6c96a8]/25 transition-all">
                <option value="">No linked goal (5 pts/hr)</option>
              </select>
            </div>

            <label for="task-private" class="flex items-center gap-2.5 text-xs font-medium text-[#35464f] dark:text-[#c5d4da] cursor-pointer select-none pt-0.5">
              <input type="checkbox" id="task-private" class="rounded border-[#2e434f]/30 dark:border-white/25 bg-white/80 dark:bg-black/30 text-[#2e434f] dark:text-[#6c96a8] focus:ring-[#6c96a8] w-4 h-4 cursor-pointer" />
              <span>Private task</span>
            </label>
          </div>

          <div class="pt-4 mt-4 border-t border-[#2e434f]/10 dark:border-white/10 flex-shrink-0">
            <button type="submit" id="submit-task-btn" class="btn-tactile w-full py-2.5 rounded-full text-sm font-semibold bg-[#2e434f] hover:bg-[#3a5463] dark:bg-[#6c96a8] dark:hover:bg-[#7da6b8] text-[#fbe1b5] dark:text-[#101a21] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_8px_20px_rgba(16,26,33,0.22)] border border-white/15 cursor-pointer transition-all">
              Create Task
            </button>
          </div>
        </form>

      </div>
    </div>
  `;
}
