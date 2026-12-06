#!/usr/bin/env python3
"""Break hold paths (report_checks -path_delay min -format full_clock_expanded
-digits 3) into: data path delay, launch and capture clock latency,
uncertainty, CRPR, library hold time. Prints a summary per endpoint class."""
import collections, re, sys

def parse(path):
    out = []
    for blk in open(path).read().split("Startpoint: ")[1:]:
        st = blk.split()[0]
        en = re.search(r"Endpoint: (\S+) \((.*?)\)", blk)
        lines = blk.split("\n")
        rows = []
        for l in lines:
            m = re.match(r"\s*(-?\d+\.\d+)\s+(-?\d+\.\d+)\s+(?:[\^v]\s+)?(.*)", l)
            if m:
                rows.append((float(m.group(1)), float(m.group(2)), m.group(3)))
        try:
            ia = next(i for i, r in enumerate(rows) if "data arrival time" in l) 
        except StopIteration:
            pass
        # split launch / capture at the second "clock clk (rise edge)"
        edges = [i for i, r in enumerate(rows) if r[2].startswith("clock clk")]
        if len(edges) < 2:
            continue
        launch, capture = rows[edges[0]:edges[1]], rows[edges[1]:]
        clkpin = next((i for i, r in enumerate(launch) if re.search(r"/(CLK|A_CLK|B_CLK)\b", r[2])), None)
        if clkpin is None:  # input port
            lat_l = 0.0
            arr = float(re.search(r"(-?\d+\.\d+)\s+data arrival time", blk).group(1))
            data = arr
            kind_s = "port"
        else:
            lat_l = launch[clkpin][1]
            arr = float(re.search(r"(-?\d+\.\d+)\s+data arrival time", blk).group(1))
            data = arr - lat_l
            kind_s = "sram" if "RM_IHP" in launch[clkpin][2] else "flop"
        cpin = next((r for r in capture if re.search(r"/(CLK|A_CLK|B_CLK)\b", r[2])), None)
        lat_c = cpin[1] if cpin else 0.0
        def val(key):
            r = next((r for r in capture if key in r[2]), None)
            return r[0] if r else 0.0
        unc, crpr = val("clock uncertainty"), val("reconvergence")
        lib = val("library hold") or val("library removal")
        slack = float(re.search(r"(-?\d+\.\d+)\s+slack", blk).group(1))
        epin = en.group(1)
        kind_e = "sram" if re.search(r"u_sram\.sram\d/", epin) else ("async" if "removal" in en.group(2) else "flop")
        nbuf = sum(1 for r in launch[clkpin or 0:] if re.match(r"(wire|place|rebuffer|split|fanout|max_|load_slew)\d", r[2]))
        out.append(dict(st=st, en=epin, ks=kind_s, ke=kind_e, slack=slack, data=data, ll=lat_l, lc=lat_c,
                        unc=unc, crpr=crpr, lib=lib, skew=lat_c - lat_l))
    return out

def summary(P, margin=0.3):
    g = collections.defaultdict(list)
    for p in P:
        g[(p["ks"], p["ke"])].append(p)
    print(f"{'start->end':14s} {'n':>5s} {'<0':>5s} {'slack':>6s} {'data':>6s} {'skew':>6s} {'unc':>5s} {'crpr':>6s} {'lib':>6s}  need(sum to +{margin})")
    tot = 0
    for k, v in sorted(g.items(), key=lambda x: -len(x[1])):
        n = len(v); avg = lambda f: sum(p[f] for p in v) / n
        need = sum(max(0, margin - p["slack"]) for p in v); tot += need
        print(f"{k[0]+'->'+k[1]:14s} {n:5d} {sum(p['slack'] < 0 for p in v):5d} {avg('slack'):6.3f} {avg('data'):6.3f} {avg('skew'):6.3f} {avg('unc'):5.2f} {avg('crpr'):6.3f} {avg('lib'):6.3f}  {need:7.1f} ns")
    print(f"total endpoints {len(P)}, under 0: {sum(p['slack'] < 0 for p in P)}, delay needed to reach +{margin}: {tot:.1f} ns")
    for thr in (0.1, 0.2):
        print(f"  needing delay at margin {thr}: {sum(p['slack'] < thr for p in P)} endpoints, {sum(max(0, thr - p['slack']) for p in P):.1f} ns")
    print(f"  without the 0.25 uncertainty, at margin 0: {sum(p['slack'] + p['unc'] < 0 for p in P)} endpoints, {sum(max(0, -(p['slack'] + p['unc'])) for p in P):.1f} ns")

if __name__ == "__main__":
    for f in sys.argv[1:]:
        print("==", f)
        summary(parse(f))
