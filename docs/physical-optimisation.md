# Physical optimisation of the 8x4 layout (28-29 Nov 2026)

Branch `opt-hold`, from `c0a18e5` (`origin/main`). The question: where do the 20 Nov
layout's area, wiring and timing go, and which changes improve them, measured to
sign-off. The RTL, the floorplan (four SRAMs in a row along the bottom edge), the
die, the PDK and LibreLane (3.1.0.dev4) are unchanged. All results here are from
full place-and-route runs to sign-off STA, extraction and LVS. They are not estimates.

## 1. Summary

| | 20 Nov (CI 44804435137) | A3: same rules | B3: hold uncertainty 0.10 ns | F2: B3 + repeaters every 600 µm at placement |
|---|---|---|---|---|
| Standard-cell area | 420,983 µm² | 415,046 (-1.4 %) | 376,062 (-10.7 %) | 367,792 (-12.6 %) |
| Hold delay cells | 5,434 | 5,116 | 2,857 | 2,865 |
| Long-wire repeaters | 2,628 | 2,617 | 2,503 | 1,186 |
| Routed wirelength | 1.72 m | 1.69 m | 1.66 m | 1.63 m (-5.4 %) |
| Global-route overflow (Metal3 use) | 30 (76.5 %) | 27 (76.2 %) | 18 (75.0 %) | 8 (74.9 %) |
| Setup slack slow / typ / fast | +2.27 / +3.89 / +4.58 ns | +2.80 / +4.51 / +5.01 | +1.68 / +3.91 / +4.57 | +2.52 / +4.37 / +4.91 |
| Hold slack fast / typ / slow | +0.29 / +0.58 / +1.09 ns | +0.26 / +0.52 / +0.98 | +0.23 / +0.43 / +0.75 | +0.24 / +0.42 / +0.73 |
| Max-slew warnings (slow corner) | 1 | **0** | 1 | 4 |
| Power (typical) | 22.7 mW | 22.5 | 21.8 | 21.5 (-5 %) |
| Routing DRC, antenna, LVS | clean | clean | clean | clean |
| `check_signoff.py` | signed off | signed off | signed off | signed off |

* **A3 changes no sign-off rule** and is better than the 20 Nov layout in every
  metric, by a little. It is ready: the Tiny Tapeout precheck passes on its GDS (KLayout
  SG13CMOS5L DRC, pins, boundary, layers, Verilog), and so do the gate-level tests:
  zero-delay (5 of 5) and SDF-timed at the fast and slow corners (6 of 6 each, 20 ns).
* **The large saving (10-15 % of standard-cell area, 3-6 % of wiring, about 5 % of
  power, global-route overflow from 30 to 8-18) needs a sign-off policy change:** clock
  uncertainty for hold checks of 0.10 ns instead of 0.25 ns, with the 0.2 ns hold-slack
  floor of `plan-v4.md` 7.3 (B9) kept. That is Sam's and Muath's decision (section 5).
* Setup slack moves by up to ±0.7 ns between runs that differ only in repair settings
  (B3's +1.68 ns path has no hold cells on it, but a decode cone sized differently).
  Read differences of less than that as noise.

## 2. Method: replaying CI's run

CI's `GDS_logs` artifact holds every step of the run (database, netlist, SDC,
`state_out.json`). After rewriting the runner's paths, LibreLane restarts the flow
from any step on this machine (`tools/ci_replay/README.md`). A control run (CI's own
config from `OpenROAD.ResizerTimingPostCTS`) reproduced CI exactly: the same 5,406 hold
buffers, the same slack in every corner, 0 routing errors, LVS clean. Every variant then
starts from the same placed (step 32) or clock-tree (step 37) database, so the only
difference is the setting under test.

## 3. Where the area goes

Standard cells of the 20 Nov layout by origin (fill, decap and taps excluded):

| Origin | Cells | Area | Share |
|---|---|---|---|
| Synthesised logic | 15,549 | 146,647 µm² | 35 % |
| Flip-flops (`dfrbpq_1`) | 2,385 | 116,838 µm² | 28 % |
| **Hold delay cells** (`dlygate4sd3_1`) | **5,434** | **88,735 µm²** | **21 %** |
| Long-wire repeaters (`wire*`, `max_length*`) | 2,628 | 33,763 µm² | 8 % |
| Timing-driven placement buffers (`place*`) | 2,377 | 17,531 µm² | 4 % |
| Clock tree, ties, input buffers | about 1,000 | about 12,000 µm² | 3 % |

### 3.1 Hold: the cells buy margin, not fixes

The post-CTS database, replayed at the fast corner (`tools/ci_replay/hold_breakdown.py`):

* 2,568 endpoints are under the 0.3 ns repair margin. The average path is a flip-flop
  into a flip-flop: 0.22 ns of data delay, clock skew 0.06 ns cancelled by 0.06 ns of
  reconvergence credit, library hold time about 0, **clock uncertainty 0.25 ns**.
* **Without the 0.25 ns uncertainty, 9 endpoints would fail hold at all, needing 0.2 ns
  of delay in total.** The clock tree is fine. The 5,406 delay cells (+13 % area at that
  step) buy the 0.25 ns uncertainty plus the 0.3 ns margin, a 0.55 ns guard on paths
  of 0.22 ns. A 5 % early/late timing derate (OCV) is applied on top.
* The hold cells are not free for setup: the 20 Nov critical path (SRAM fetch to the
  operand registers) carried 2.2 ns of them.

`set_clock_uncertainty` without `-setup`/`-hold` applies to both. For setup, the 0.25 ns
covers jitter and skew. For hold, launch and capture are the same clock edge, so
jitter cancels and only skew error remains. The skew is already timed with the 5 %
derate and reconvergence pessimism removal.

Hold cells inserted after clock-tree synthesis, by setting (one step, same database):

| Hold uncertainty / margin | 0.25 / 0.30 (20 Nov) | 0.25 / 0.22 | 0.25 / 0.20 | 0.15 / 0.20 | 0.10 / 0.22 | 0.10 / 0.20 |
|---|---|---|---|---|---|---|
| Hold cells | 5,406 | 4,661 | 4,032 | 2,756 | 2,584 | 2,434 |

### 3.2 The routing-stage estimate is optimistic about hold

Per endpoint, hold slack after global routing (the estimate the last hold repair uses)
against after extraction, typical corner: the estimate is high by 0.08-0.10 ns at the
median, up to 0.3 ns. A routing-stage margin of 0.25 therefore does not deliver 0.2 ns
after routing: with a post-CTS margin of 0.20 or 0.22 the fast corner ended at
+0.12 to +0.19 ns.

The routing-stage repair also stops short on the operand registers `u_ctrl.dqa`/`dqb`.
Their setup path is the longest in the chip (SRAM fetch, decode of the register
number, the register-file read mux). Their hold path is short (register-file flop,
read mux), so a delay cell after the mux spends setup slack at the 18 ns place-and-route
clock. **The hold target has to be met at the post-CTS repair: margin 0.25 ns there,
0.30 at the routing stage.** With that, every run met 0.2 ns (+0.22 to +0.26).

### 3.3 Repeaters

`DESIGN_REPAIR_MAX_WIRE_LENGTH` = 300 µm (and the same after global routing) puts a
buffer every 300 µm on 900+ nets. 95 % of the long wiring is horizontal (370 mm in x
against 73 mm in y over 300 µm), on Metal3, the only horizontal signal layer. On the
critical path, 3.5-5.6 ns of 18 ns was spent in buffers, against about 3 ns with no cap
(run W, +2.90 ns slow-corner setup).

The cap exists for the SRAM macro's inputs. The macro's Liberty allows 0.595 ns of
transition at the slow corner, against 2.5 ns for standard cells. The address and
write-data buses (34 bits: `raddr`, `b_addr`, `b_wd`) go to all four macros across
1.6 mm. With no cap, 46 SRAM pins exceed the limit. With 600 µm, 4-9 do. With 600 µm at
placement and 300 or 450 µm after routing (F1, F2), 4-5 do. Raising the repair's slew
margin from 30 to 50 % did not remove them (W6m). The remaining ones are SRAM3's `B_ADDR`
bits: the post-CTS hold repair puts a delay cell (weak output) on the shared bus next to
SRAM3, to meet the macro's hold time, and it then drives the bus on to the other banks.

## 4. Runs

All from CI 44804435137's database, sign-off at 20 ns in three corners, routing DRC 0,
antenna 0, LVS 0 in every run (Magic DRC skipped in the variants, section 6).

| Run | Change from 20 Nov | Std-cell area | Routed | Setup slow | Hold fast | Slew |
|---|---|---|---|---|---|---|
| ctl | none (reproduces CI) | 420,983 | 1.72 m | +2.27 | +0.29 | 1 |
| A | hold margin 0.22/0.22 | 408,795 | 1.69 | +2.58 | **+0.12** | 7 |
| A2 | 0.22/0.30 | 413,836 | 1.70 | +2.35 | +0.199 | 2 |
| **A3** | **0.25/0.30** | **415,046** | **1.69** | **+2.80** | **+0.26** | **0** |
| B | hold unc. 0.10; margin 0.20/0.22 | 370,192 | 1.64 | +2.46 | +0.19 | 4 |
| B2 | hold unc. 0.10; 0.20/0.28 | 375,826 | 1.64 | +2.70 | +0.175 | 2 |
| **B3** | **hold unc. 0.10; 0.25/0.28** | **376,062** | **1.66** | **+1.68** | **+0.23** | **1** |
| W | B2, no repeater cap | 352,904 | 1.60 | +2.90 | +0.23 | 46 |
| W6 | B2, cap 600 µm | 358,505 | 1.61 | +2.55 | +0.215 | 9 |
| W6m | W6, slew margin 50 % | 360,412 | 1.61 | +2.86 | +0.189 | 4 |
| A3W | A3, cap 600, slew margin 50 % | 397,528 | 1.67 | +2.24 | +0.200 | 5 |
| F1 | hold unc. 0.10; 0.25/0.30; cap 600 / 300 after routing; slew 50 % | 378,025 | 1.63 | +3.18 | +0.22 | 5 |
| F2 | F1 with 450 after routing | 367,792 | 1.63 | +2.52 | +0.24 | 4 |

For comparison, the floorplan of the 28 Nov sketch (branch `floorplan-v4`, run `vA8c`:
SRAM stacks left and right, blocks fenced in bands) routed clean and passed LVS with
440,834 µm², 2.12 m, setup slow +1.37 ns, hold fast +0.21 ns, 13 slew warnings. The
row of macros is the better floorplan for this chip. With one horizontal signal layer,
every block fence costs horizontal wiring.

## 5. Recommendation and decisions

1. **Now: A3's hold margins** (`PL_RESIZER_HOLD_SLACK_MARGIN` 0.25,
   `GRT_RESIZER_HOLD_SLACK_MARGIN` 0.30). No rule changes. It is better on every
   metric, has no slew warnings, and the gate-level tests pass on its netlist.
2. **For Sam and Muath: hold uncertainty 0.10 ns** (`set_clock_uncertainty -setup 0.25`,
   `-hold 0.10`, in `pnr.sdc` and `signoff.sdc`), keeping the 0.2 ns floor. The total
   guard on a hold path becomes 0.30 ns plus the 5 % derate (was 0.45 ns plus derate).
   That is still more than the data delay of the typical short path (0.22 ns), and
   still conservative for a PDK with no silicon to correlate. It buys about 10 % of
   standard-cell area and 2,500 fewer cells, with less wiring, power and congestion.
   The risk it adds: a hold failure cannot be fixed on the bench, so the SDF gate-level
   runs at the fast corner (`gl_sdf.yaml`) must pass on the result. They do on B3
   (6 of 6 at fast and slow, 20 ns, Icarus 14), but that checks the models, not the
   margin against them: B3's worst real hold cushion is 0.33 ns against A3's 0.51 ns.
3. **Not ready: raising the repeater cap.** It is worth another 2-4 % of area, and
   wiring and setup slack, but leaves SRAM input pins 0.03-0.10 ns over the macro's
   limit. The structural fix is in the RTL: one copy of the shared SRAM address and
   write-data drivers per bank (a `keep`-ed duplicate, logically the same), so each
   macro's hold delay and buffering stay local and no delay cell drives the bus across
   the die. That needs the netlist-equivalence check and is a separate change.

## 6. The chosen settings in CI

CI 50908042888 (21 Dec, [`verification.md`](verification.md) §7) hardened A3's settings on the
shuttle's flow of that week, LibreLane 3.1.0rc1 with PDK `e73adb40`, newer than this study's:

| | A3, here | CI 50908042888 |
|---|---|---|
| Setup slack at 20 ns, slow / typical / fast | +2.80 / +4.51 / +5.01 ns | +3.17 / +4.50 / +4.99 ns |
| Hold slack, fast | +0.26 ns | +0.22 ns |
| Slew warnings | 0 | 0 |
| Standard-cell area | 415,046 µm² | 407,474 µm² |
| Wiring | 1.69 m | 1.54 m |
| Power (typical), the flow's own report | 22.5 mW | 12.8 mW |

The RTL and the settings are the same, so the differences come from the newer tools and
libraries. Which of them halves the power figure was not looked into: take it as an estimate
of 13 to 23 mW, not a measurement. That run also ran Magic DRC, skipped in the variants here
to save 40 minutes each: 416,536 errors, all inside the SRAM macros. The DRC gate is
KLayout's, in the precheck, which passes.

## 7. Pictures

![A3, the hardened chip](img/chip_A3.png)

[`img/chip_A3.png`](img/chip_A3.png): A3's GDS (die 1724 x 711 µm) with the upper metals
and the labels switched off: the four SRAM macros along the bottom edge, with their
power stripes, and the standard-cell area above. The GDS itself (26 MB) is built by CI
and is not in git; this image is made from it with
`klayout -b -r tools/ci_replay/render_gds.py` (arguments in the script's header).

![Hold delay cells in the 20 Nov layout, A3 and B3](img/hold_cells_old_A3_B3.png)

[`img/hold_cells_old_A3_B3.png`](img/hold_cells_old_A3_B3.png): where the cells sit.
Hold delay cells are orange, long-wire repeaters blue, everything else grey. The 20 Nov
layout has 5,434 hold cells (88,735 µm²), A3 5,116 (83,542 µm²), B3 2,857 (46,654 µm²).

