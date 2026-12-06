#!/usr/bin/env python3
"""Compare hardening runs: cells, area, routing, timing, power, checks.
usage: compare.py <run dir> [<run dir> ...]   (each a LibreLane run directory)"""
import glob, json, os, re, sys

def last_metrics(run):
    f = os.path.join(run, "final", "metrics.json")
    if os.path.exists(f):
        return json.load(open(f)), "final"
    states = sorted(glob.glob(os.path.join(run, "[0-9]*", "state_out.json")),
                    key=lambda p: int(os.path.basename(os.path.dirname(p)).split("-")[0]))
    return (json.load(open(states[-1]))["metrics"], os.path.basename(os.path.dirname(states[-1]))) if states else ({}, "-")

def grt_usage(run):
    logs = sorted(glob.glob(os.path.join(run, "*-openroad-globalrouting", "*.log")))
    if not logs:
        return {}
    t = open(logs[-1]).read().split("Final congestion report")[-1]
    out = {}
    for layer in ("Metal2", "Metal3", "Metal4"):
        m = re.search(layer + r"\s+\d+\s+\d+\s+([\d.]+)%", t)
        if m: out[layer] = float(m.group(1))
    m = re.search(r"Total\s+\d+\s+\d+\s+[\d.]+%\s+\d+ /\s*\d+ /\s*(\d+)", t)
    if m: out["overflow"] = int(m.group(1))
    return out

def hold_cells(run):
    nl = glob.glob(os.path.join(run, "final", "nl", "*.nl.v"))
    if not nl:
        nls = sorted(glob.glob(os.path.join(run, "[0-9]*", "*.nl.v")),
                     key=lambda p: int(os.path.basename(os.path.dirname(p)).split("-")[0]))
        nl = nls[-1:]
    if not nl:
        return None, None
    t = open(nl[0]).read()
    return (len(re.findall(r"^\s*sg13cmos5l_\w+\s+hold\d+", t, re.M)),
            len(re.findall(r"^\s*sg13cmos5l_\w+\s+(?:wire|max_length)\d+", t, re.M)))

C = ["nom_slow_1p08V_125C", "nom_typ_1p20V_25C", "nom_fast_1p32V_m40C"]
ROWS = [
    ("step", None), ("std cells", "design__instance__count__stdcell"),
    ("std-cell area um2", "design__instance__area__stdcell"),
    ("utilisation", "design__instance__utilization__stdcell"),
    ("hold cells", "_hold"), ("wire buffers", "_wire"),
    ("GRT wirelength um", "global_route__wirelength"), ("routed wirelength um", "route__wirelength"),
    ("GRT Metal2 %", "_Metal2"), ("GRT Metal3 %", "_Metal3"), ("GRT Metal4 %", "_Metal4"), ("GRT overflow", "_overflow"),
    ("DRT violations", "route__drc_errors"),
] + [(f"setup ws {c.split('_')[1]}", f"timing__setup__ws__corner:{c}") for c in C] \
  + [(f"hold ws {c.split('_')[1]}", f"timing__hold__ws__corner:{c}") for c in C] + [
    ("setup TNS", "timing__setup__tns"), ("hold TNS", "timing__hold__tns"),
    ("max slew viol", "design__max_slew_violation__count"), ("max cap viol", "design__max_cap_violation__count"),
    ("max fanout viol", "design__max_fanout_violation__count"),
    ("power mW", "power__total"), ("IR drop worst mV", "ir__drop__worst"),
    ("antenna nets", "antenna__violating__nets"), ("LVS errors", "design__lvs_error__count"),
    ("clock skew setup", "clock__skew__worst_setup"),
]

def fmt(v):
    if v is None: return "-"
    if isinstance(v, float):
        return f"{v:.3f}" if abs(v) < 100 else f"{v:,.0f}"
    if isinstance(v, int): return f"{v:,}"
    return str(v)

runs = sys.argv[1:]
data = []
for r in runs:
    m, step = last_metrics(r)
    m = dict(m); m["step"] = step
    for k, v in grt_usage(r).items(): m["_" + k] = v
    m["_hold"], m["_wire"] = hold_cells(r)
    if "power__total" in m and m["power__total"] is not None: m["power__total"] = m["power__total"] * 1e3
    if m.get("ir__drop__worst") is not None: m["ir__drop__worst"] = float(m["ir__drop__worst"]) * 1e3
    data.append(m)
w = max(14, *(len(os.path.basename(r.rstrip("/"))) for r in runs))
print(f"{'':22s}" + "".join(f"{os.path.basename(r.rstrip('/')):>{w}s}" for r in runs))
for label, key in ROWS:
    print(f"{label:22s}" + "".join(f"{fmt(m.get(key)) if key else m['step'][:w]:>{w}s}" for m in data))
