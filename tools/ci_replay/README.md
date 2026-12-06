# Replaying a CI hardening run locally

Tiny Tapeout's GDS workflow uploads the whole LibreLane run as the `GDS_logs`
artifact: every step's database, netlist, SDC and `state_out.json`. These scripts
restart the flow from any step of such a run on this machine (same LibreLane image
and PDK version as CI), so a change to the place-and-route settings can be measured
against the exact layout CI signed off, without re-running synthesis and placement.

```sh
gh run download <RUN> -n GDS_logs -D /tmp/ci && mv /tmp/ci/runs/wokwi src/runs/ci<date>
```

* **States.** `state_out.json` holds the CI runner's paths. Rewrite them (Python,
  `str.replace`) from `/home/runner/work/<repo>/<repo>/runs/wokwi` to the local run
  directory, write `state_local.json` next to it, then:

  ```sh
  python -m librelane --dockerized --pdk-root ~/ttsetup/pdk/ciel --pdk ihp-sg13cmos5l \
      --run-tag <tag> --with-initial-state src/runs/ci<date>/<NN-step>/state_local.json \
      --from <next step id> src/config_<variant>.json
  ```

  The control run (CI's own config from `OpenROAD.ResizerTimingPostCTS`) reproduced
  CI to the cell: 5,406 hold buffers, 0 routing errors, the same slack in every corner.
  The run directory must be inside the working tree (LibreLane mounts only that).
* **`load.tcl` + `run.sh`**: load any step's database into OpenROAD with the three
  corners, an SDC and the flow's RC model (`LAYERS_RC`), for analysis scripts.
  `localize_env.sh` rewrites a step's `_env.tcl` for it.
* **`hold_breakdown.py`**: splits hold paths (`report_checks -path_delay min
  -format full_clock_expanded -digits 3`) into data delay, clock skew, uncertainty,
  CRPR and library hold time, and sums the delay a hold margin would need.
* **`hold_corr.py`**: per-endpoint hold slack at the routing-stage estimate against
  the extracted result.
* **`compare.py`**: one table of cells, area, routing use, timing in every corner,
  power and checks for several runs.

`render_gds.py` draws a GDS to a PNG without a display:
`klayout -b -r render_gds.py -rd gds=<in.gds> -rd out=<out.png> -rd lyp=<sg13cmos5l.lyp> -rd hide=TopMetal,Metal4,Metal5,Metal3,Metal2`
(the arguments are listed in its header). `docs/img/chip_A3.png` is made this way.
