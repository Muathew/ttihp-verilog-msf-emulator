#!/usr/bin/env python3
"""Hold slack per endpoint pin at the routing-stage estimate vs after extraction.
usage: hold_corr.py <run dir>
STAMidPNR reports the default (typical) corner only, so both sides are typical."""
import glob, re, sys
def endpoints(f, corner=None):
    d = {}
    for p in open(f).read().split("Startpoint:")[1:]:
        c = re.search(r"Corner:\s*(\S+)", p)
        if corner and c and c.group(1) != corner: continue
        sl = float(re.findall(r"(-?\d+\.\d+)\s+slack", p)[0])
        pins = re.findall(r"\s[\^v]\s+(\S+)", p.split("data arrival time")[0])
        pin = pins[-1] if pins else "?"
        st = p.split()[0]
        if pin not in d or sl < d[pin][0]: d[pin] = (sl, st)
    return d
run = sys.argv[1]
g = endpoints(glob.glob(f"{run}/*-openroad-stamidpnr-3/min.rpt")[0])
s = endpoints(glob.glob(f"{run}/*-openroad-stapostpnr/nom_typ_1p20V_25C/min.rpt")[0])
both = sorted((s[k][0], g[k][0], k, s[k][1]) for k in s if k in g)
print(f"{len(g)} GRT-stage endpoints, {len(s)} post-route, {len(both)} common")
for x in both[:12]: print(f"  post-route {x[0]:.3f}  GRT stage {x[1]:.3f}  drop {x[1]-x[0]:+.3f}  {x[3]} -> {x[2]}")
d = sorted(b[1] - b[0] for b in both)
print(f"  drop (GRT estimate - extracted): median {d[len(d)//2]:+.3f}, 90% {d[int(.9*len(d))]:+.3f}, max {d[-1]:+.3f}")
