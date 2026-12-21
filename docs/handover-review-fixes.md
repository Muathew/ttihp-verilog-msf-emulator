# Taking over the branch `review-fixes`

For Muath, written on the evening of 21 Dec 2026, before the two runs below had finished.
Delete this file when the branch is merged or dropped.

## What the branch is for

A review on 21 Dec found that `main` had the IR-drop report switched off, documents that still said
v4's checks had not been run, and cited CI runs that GitHub no longer has. This branch fixes those.
No RTL changed.

| Commit | What it does |
|---|---|
| `28856ce` | takes a private network address out of `.vscode/settings.json` |
| `431594c` | **the layout change:** the IR-drop report is on again, and our copy of the SRAM LEF no longer blocks Metal4 over 16 columns where the macro has no metal ([why, and why it is safe](../macro/README.md)). `gds_checks.yaml` takes the PDK version from the layout. The GDS workflow's `viewer` job runs on `main` only |
| `8531548` | documents that did not need a run's numbers |
| `4240eee` | `gl_sdf.yaml` can be started while its GDS run is still going |

Why the report matters: the competition's FAQ asks entrants to check "that LVS matches and that the
IR-drop report says all VPWR/VGND shapes are connected".

## The two runs

Both finish on GitHub by themselves.

| Run | Expected end (UTC, 22 Dec) | What it is |
|---|---|---|
| [GDS 50908042888](https://github.com/Muathew/ttihp-verilog-msf-emulator/actions/runs/50908042888) | about 00:10 | the layout, precheck, gate-level tests, sign-off, netlist = RTL, on `431594c` |
| [SDF 50920169207](https://github.com/Muathew/ttihp-verilog-msf-emulator/actions/runs/50920169207) | about 01:00 | waits for the GDS run, then runs the gate-level tests with that layout's delays: slow, fast, slow with random SRAM |

Their files are deleted about 4 Jan, before the 18 Jan deadline, so download what you want to keep.
`viewer` shows as skipped on this branch. That is meant.

## If both pass

1. **Check the IR-drop report itself.** `gh run download 50908042888 -n GDS_logs -D gds_logs`, then
   look in `gds_logs/runs/wokwi/*irdropreport/` for `VPWR` and `VGND`. The step must be there,
   with no `PSM-0038` (unconnected), `PSM-0043` (shorted) or `PSM-0069` in it. The `PSM-0038`
   warnings in the earlier `generatepdn` step are normal: the SRAM stripes are drawn after it.
2. **Read the numbers.** The `checks / signoff` job prints slack in every corner. The rest is in
   `gds_logs/runs/wokwi/final/metrics.csv`. For comparison, the last run on `main` (50721837225):

   | Run | Commit | Std cells | Util. | Setup slack at 20 ns, slow / typical | Hold slack, fast | Setup / hold violations | Max-slew / max-cap warnings | Route DRC, antenna, LVS | Signed off |
   |---|---|---|---|---|---|---|---|---|---|
   | CI 50721837225 | d79fc54 | 28 549 | 63.0 % | +3.16 / +4.56 ns | 0.22 ns | 0 / 0 | 0 / 1 | 0, 0, 0 | yes |

   Hold at the fast corner should stay at 0.2 ns or more (plan-v4 B9).
3. **Put them in the documents.** Search for the old runs `44698976647` and `44821883241`:
   * `docs/verification.md` §7: add a v4 table with a row in the format above, and make the headline
     20 ns (it still says 30 ns); update the SDF paragraph, and the v4 layout row in §9.
   * `site/results.json`: run, tiles, cells, utilisation, clock, slack and the board results.
     `test/test_site.py` fails if it disagrees with that table row.
   * `site/index.html` line 241 has "(33 MHz)" typed in.
   * `README.md`: the evidence table. Also 80 programs, 331 tests in CI, and 67 of 67 C tests on v4
     (your runs of 19 and 20 Dec).
   * `info.yaml` (the `clock_hz` comment), `docs/info.md` (the clock row), `docs/plan-v4.md` rows 7
     and 14, `docs/physical-optimisation.md` §6, `docs/history.md`.
   * `datasheet/latex` and `datasheet/web`, including erratum SW4. The flow is now LibreLane
     3.1.0rc1 with PDK `e73adb40`. The PDF needs building on your machine: Sam's has no `plex-sans`.
4. **Merge** when you and Sam agree. Then run `pages` on `main`, which is what changes the live site:
   `gh workflow run pages.yaml --ref main -f gds_run=50908042888`.

## If something fails

| What fails | What it means | What to do |
|---|---|---|
| `gds`, at `OpenROAD.IRDropReport` | the LEF change was not enough | read that step's log in `GDS_logs`. `main` is unaffected: its layout passes with the report off. The documents' commit `8531548` is still good by itself |
| `gds`, at another step | the layout changed more than expected | compare with 50721837225, whose RTL is the same |
| `checks / signoff` | timing or hold missed | the job says which corner |
| `precheck` | the shuttle would refuse this layout | do not merge `431594c` |
| `checks / equiv` | may be the new way it finds the PDK's cell library | read the "Cell library" step first |
| SDF only | wrong behaviour with delays, or the setup of the run | the logs are the run's `gl_sdf_*` files |

Sam agreed to one GDS run on this branch, and this is it. Agree a second one with Sam first.

## Not in this branch

* A board run at 48 MHz. The PS gave 44.4444 MHz; a clock wizard (MMCM) from a 100 MHz PL clock,
  times 12 and divided by 25, gives exactly 48. Not tried.
* A v4 tag, and new protocols drawn at random for the tagged chip (plan-v4 §9).
* The missing evidence of 15 to 20 Nov: what happened to the 11 runs GitHub no longer has is not known. See
  [`verification.md`](verification.md#ci-runs-that-can-no-longer-be-opened).
