# Journal

Project: DYNA-85 (Intel 8085) trainer simulator
Board reference: `WhatsApp Image 2026-12-16 at 1.00.43 PM.jpeg`

## 2026-12-16 — DYNA-85 trainer simulator

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-16 | 1 | `dyna85.html` | 8085 CPU core, DYNA-85 panel, monitor grammar, engine self-test | ~+1830 | ~-0 |
| 2026-12-16 | 2 | `Journal.md` | Change record | ~+60 | ~-0 |

Line counts are approximate: this directory is not a git repository, so
`git diff --numstat` was not available.

### Delivered

One self-contained file, 1,830 lines / 68 KB, no dependencies, no build step.

- **Panel:** six-digit 7-segment display, the 20-key 4x5 matrix exactly as
  silk-screened on the board (`INR/EXEC/DCR/V.I` with no digit; `SET/0`,
  `SPH/4`, `GO/H 8`, `U1/C` and so on down to `U4/F`), and the `RES` key above
  the `U1` column — not beside the matrix. Label left, hex digit right.
  Status line under the keys.
- **Two collapsible sections** (`MONITOR COMMANDS`, `BOARD`) hold the reference
  text. Nothing else is on screen.
- **Monitor:** `SET EXEC INR DCR CODE STEP GO REG SPH SPL PCH PCL SAVE LOAD L
  V.I U1-U4 RES`, behaving like the training kit: `SET` a 4-digit address,
  then `CODE` data bytes repeatedly, read back with `EXEC`. A digit key that
  arrives out of sequence is ignored and the display hints `PRESS SET TO ENTER
  AN ADDRESS`.
- **Engine:** full documented 8085 instruction set, AC modelled as carry out of
  bit 3 (needed for a correct `DAA`), `RIM`/`SIM`, `TRAP`/`RST 5.5`/`6.5`/`7.5`/
  `INTR`, and the one-instruction `EI` delay. Monitor EPROM range
  `0000h-0FFFh` refuses writes like the real 2732; user RAM `2000h-27FFh`.

### Deliberately not on the panel

The first build shipped a debugger pane (tabs, assembler editor, hex dump,
breakpoints, trace). That was my addition, not the lab's, and it was removed at
the user's request. The assembler and disassembler remain in the engine only —
reachable from the console as `DYNA85.assemble()` / `DYNA85.disasmBlock()`, and
used by the self-test to prove opcode encoding — with no UI. There is no
git history here, so the full debugger build was copied to
`/tmp/opencode/dyna85.full.html` before the cut.

### Verification (all re-runnable)

| Command | Result |
|---|---|
| `node /tmp/opencode/run-selftest.js` | ALL 39 CHECKS PASSED |
| `node /tmp/opencode/run-monitor-test.js` | ALL 14 MONITOR CHECKS PASSED |
| `node /tmp/opencode/check-ui-boot.js` | ALL 17 UI CHECKS PASSED |
| `node /tmp/opencode/check-scope.js` | both script blocks parse; no cross-block redeclaration |
| `dyna85.html?selftest` in Firefox | 39 passed, 0 failed, rendered in-page |
| Firefox `--headless --screenshot` | panel at 1000 px and 430 px, plus a real keypad-driven run |

The UI checks drive the actual keypad handlers, not the core directly: type
`3E 42 D3 01 76` at `2000h`, press `GO/H`, and the program halts at `2004h`
with `42h` painted on the display through `OUT 01h` (screenshot verified).

### Defects found and fixed during verification

1. `INR`/`DCR`/`MVI` were missing decode cases `0x0C`/`0x0D`/`0x0E`, so half of
   those opcode rows silently did nothing.
2. The assembler emitted `opcode + reg` instead of `opcode + (reg << 3)` for
   `INR`/`DCR`/`MVI`, so `MVI A,05H` produced `0Dh` instead of `3Eh`.
3. The UI block redeclared `cpu`, `mem`, `mon`, `hex2`, `hex4` — all top-level
   `const` in the core block. Both scripts share one global lexical scope, so
   the UI failed to parse and the keypad never rendered. Node's per-block
   `new Function` hid this; only a real browser showed it. A shared-scope gate
   now catches the whole class.
4. `RES` was drawn beside the matrix and hex digits sat in a corner; the photo
   shows `RES` above the `U1` column with the digit inline. Corrected.

### Known limits

- `CODE`, `L`, `V.I`, `U1-U4` behaviour is inferred from trainer-kit
  convention; the photograph does not say. The help panel states the
  assumption.
- No 8279/8255/8253, ADC/DAC, RS232, cassette or cycle-exact bus timing, as
  agreed. Ports are a flat 256-byte array; `OUT 01h` paints the display so a
  program has visible output.

## 2026-12-16 — Logbook and GUI button (follow-up to the cut)

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-16 | 3 | `dyna85.html` | `LOGBOOK` sheet: full verified 8085 opcode table with filter, register-code chips and the 8x8 MOV matrix | ~+330 | ~-0 |
| 2026-12-16 | 4 | `dyna85.html` | `GUI` chip: restores the register/flag/memory/assembler/trace/self-test panes behind one click, plus breakpoints and step-over | ~+430 | ~-60 |
| 2026-12-16 | 5 | `Journal.md` | This entry | ~+20 | ~-0 |

### What was added

- **`LOGBOOK` chip** in the brand row opens a reference sheet: register codes
  (`B0 C1 … A7`), register pairs, condition codes, the full 8x8 `MOV` matrix,
  and every mnemonic grouped as data transfer / arithmetic / logical / branch /
  machine control with hex codes, length and meaning. The filter box narrows
  the table (`mvi`, `jump`, `rotate`). Opcode data lives in the core block as
  `LOG_GROUPS` so the harness can check it headlessly.
- **`GUI` chip** opens the debugger behind one click instead of taking over the
  screen: CPU (registers, flags, T-states, run/step/step-over/halt/reset,
  click-to-breakpoint disassembly), MEMORY (hex dump, click a byte to edit),
  ASSEMBLE (two-pass source, load or list), TRACE, SELF-TEST. Closes with the
  × button, `Esc`, or a click on the backdrop. The panel is unchanged when the
  sheet is closed.

### Defects found while adding it

1. `MOV M,M` is not a valid instruction: the cell would encode `76h`, which the
   disassembler correctly reports as `HLT`. The matrix now leaves that cell
   blank and the note explains why. Caught by the new logbook test, which
   disassembles every code in the table and compares mnemonic and length.
2. The page clipped the top of the panel on short windows: `body` centred its
   flex content vertically while the panel was taller than the viewport. Now
   `min-height:100%` with top alignment.
3. The brand row wrapped at phone width, pushing the `LOGBOOK`/`GUI` chips onto
   a second line. The subtitle is hidden below 520 px instead.

### Verification

| Command | Result |
|---|---|
| `node /tmp/opencode/check-logbook.js` | ALL 5 LOGBOOK CHECKS PASSED (137 literal codes + 64 MOV cells compared against the decoder) |
| `node /tmp/opencode/check-ui-boot.js` | ALL 25 UI CHECKS PASSED |
| `node /tmp/opencode/run-selftest.js` | ALL 39 CHECKS PASSED |
| `node /tmp/opencode/run-monitor-test.js` | ALL 14 MONITOR CHECKS PASSED |
| `node /tmp/opencode/check-scope.js` | both script blocks parse |
| Firefox screenshots | logbook open, logbook filtered to `mvi`, GUI CPU/MEMORY/TRACE tabs, 430 px and 1000 px board |

The GUI self-test check also asserts that running it from the button leaves
PC, SP, A and memory byte-for-byte as it found them.

## 2026-12-16 — EXAMPLES sheet with raw hex to key in

| Date | Step | File | Purpose | Added | Removed |
|---|---|---|---|---|---|
| 2026-12-16 | 6 | `dyna85.html` | `EXAMPLES` chip: nine worked programs, each assembled at load time so the panel prints the exact bytes, plus the stated result and how to run it | ~+300 | ~-0 |
| 2026-12-16 | 7 | `Journal.md` | This entry | ~+18 | ~-0 |

### The examples

Each card shows the source listing with addresses and bytes, a single **TYPE AT
2000H** line of raw hex, a **DATA AT 2100H** line when the program needs
preloaded bytes, the expected result, and the key sequence to see it.

| # | Program | Result |
|---|---|---|
| 1 | Add two numbers (`ADD`) | A = 08H |
| 2 | Subtract two numbers (`SUB`) | A = 08H |
| 3 | Swap two bytes in memory | 2100H/2101H exchanged |
| 4 | Move 4 bytes to another block | 2200H = 11 22 33 44 |
| 5 | Largest of two numbers | 2102H = 47H |
| 6 | Sum of four bytes | A = 0AH, 2104H = 0AH |
| 7 | Multiply 7 x 6 by repeated addition | A = 2AH (42 decimal) |
| 8 | Decimal add with `DAA` | A = 18H |
| 9 | Count 00H-FFH on the display | panel counts to FF |

The source lives in the core block as `EXAMPLES`, so the hex cannot drift from
the mnemonics: the sheet assembles `source` when it opens, and the self-test
runs the same program and compares the result with `check`.

### Defects found (all in my examples, not the CPU)

1. **`MUL` claimed `A = 42H`** but 7 x 6 is `2AH`; I had mixed decimal and hex.
   The program was right, the promise was wrong. The card now says
   `A = 2AH (42 decimal)`.
2. **`COUNT` destroyed `A`** — its delay loop used `MOV A,E`/`ORA D` without
   saving the accumulator, so the text "halts with A = FFH" was false (`A = 00`).
   The delay now wraps itself in `PUSH PSW` / `POP PSW`, which is also the
   correct pattern to teach.
3. **The assembler pane's `LOAD SAMPLE` could never finish.** Its delay of
   0200H needed 526,082 instructions while `RUN` aborts at 400,000, so a student
   pressing RUN on the sample got `NO HLT AFTER 400000 STEPS`. Delay shortened
   to 0040H: 67,330 steps. A regression check runs the sample from the source
   box at boot and asserts it halts inside the limit.

4. With three chips in the brand row the subtitle wrapped onto two lines at
   every desktop width. The chips now sit on their own right-aligned row above
   the display; the subtitle is hidden rule removed since there is room again.

### Verification

| Command | Result |
|---|---|
| `node /tmp/opencode/check-examples.js` | ALL 21 EXAMPLE CHECKS PASSED |
| `node /tmp/opencode/run-selftest.js` | ALL 48 CHECKS PASSED (39 + 9 example runs) |
| `node /tmp/opencode/check-ui-boot.js` | ALL 31 UI CHECKS PASSED |
| `node /tmp/opencode/check-logbook.js` | ALL 5 LOGBOOK CHECKS PASSED |
| `node /tmp/opencode/run-monitor-test.js` | ALL 14 MONITOR CHECKS PASSED |
| Firefox screenshot | EXAMPLES sheet with all nine cards, board at 430 px with three chips |

`check-examples.js` assembles each program, loads it, runs it on the CPU, and
asserts the registers, memory bytes and ports against the printed result; it
also asserts every example halts inside the 400,000-instruction run limit and
lies inside user RAM.
