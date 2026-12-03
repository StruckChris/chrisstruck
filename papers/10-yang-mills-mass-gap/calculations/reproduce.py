"""Reproduce the manuscript's principal calculations. Standard library only."""
import csv
import json
import math
from fractions import Fraction as F
from pathlib import Path
from statistics import fmean
from spectrum import outputs

DATA = Path(__file__).resolve().parent / "data"


def records(name):
    with (DATA / name).open(newline="", encoding="utf-8") as stream:
        return list(csv.DictReader(stream))


def weights(nodes):
    """Exactly integrate the Lagrange polynomials over the unit panel."""
    result = []
    for i, x in enumerate(nodes):
        poly = [F(1)]
        for j, y in enumerate(nodes):
            if i == j:
                continue
            out = [F(0)] * (len(poly) + 1)
            for k, c in enumerate(poly):
                out[k] -= y*c/(x-y)
                out[k+1] += c/(x-y)
            poly = out
        result.append(sum(c/(k+1) for k,c in enumerate(poly)))
    assert sum(result) == 1
    return result


def patch():
    raw = records("patch_nodes.csv")
    ref = json.loads((DATA/"patch_anchors.json").read_text())["runs"][0]
    direct = json.loads((DATA/"patch_direct.json").read_text())
    count = ref["P"]
    nodes = [F(k,32) for k in (1,3,7,11,16,21,25,29,31)]
    w = weights(nodes)
    assert len(raw) == count * len(nodes)
    total = {k:F(0) for k in ("even","odd")}
    for i,r in enumerate(raw):
        p,k = divmod(i,len(nodes))
        assert F(r["eta"]) == (p+nodes[k])/count
        for name in total:
            total[name] += w[k]*(F(r[name])-F(r["vacuum"]))/count
    energy = {k:F(ref[k]["anchor"])-v for k,v in total.items()}
    for k in energy:
        assert total[k] == F(ref[k]["integral"])
        lo,hi = map(F,direct["pure_"+k])
        vl,vh = map(F,direct["pure_vacuum"])
        assert max(abs(energy[k]-(lo-vh)),abs(energy[k]-(hi-vl))) < F(1,10**10)
    print("Recovered even / odd / splitting:",
          *(f"{float(x):.12f}" for x in (energy["even"],energy["odd"],energy["odd"]-energy["even"])))


def matter():
    references = {(int(r["p"]),float(r["r_squared"]),r["arm"]):r
                  for r in records("matter_reference.csv")}
    for depth,file in ((4,"matter_coarse.csv"),(8,"matter_fine.csv")):
        rows = records(file)
        assert {(int(r["chain"]),int(r["sample"])) for r in rows} == {
            (c,i) for c in range(12) for i in range(1,9)}
        for r in rows:
            x,y = float(r["orig"]),float(r["flip"])
            m = max(x,y)
            assert abs(m+math.log((math.exp(x-m)+math.exp(y-m))/2)-float(r["log_pair"]))<1e-9
        for radius,dp in ((17,12/17),(33,12/11)):
            def estim(skip):
                sub = [r for r in rows if int(r["chain"])!=skip]
                vals = []
                for q,e in ((0,0),(0,1),(1,0),(1,1)):
                    logs=[q*float(r["log_pair"])-e*float(r["A"]) for r in sub]
                    top=max(logs)
                    ws=[math.exp(l-top) for l in logs]
                    def component(r):
                        return fmean(float(r[f"H{radius}_{i}"])-float(r[f"L{radius}_{i}"])
                                     for i in range(3))/dp
                    vals.append(sum(w*component(r) for w,r in zip(ws,sub))/
                                sum(w*fmean(float(r[f"S{i}"]) for i in range(3)) for w,r in zip(ws,sub)))
                a,b,c,d=vals
                return [*vals,d-c,b-a,(d-c)-(b-a)]
            means=estim(None)
            deletes=[estim(i) for i in range(12)]
            for n,key in enumerate(("pure_off","pure_on","quark_off","quark_on","quark_change","pure_change","mixed")):
                v=means[n]
                trials=[row[n] for row in deletes]
                se=math.sqrt(11/12*sum((z-fmean(trials))**2 for z in trials))
                ref=references[depth,radius/4,key]
                assert abs(v-float(ref["slope"]))<1e-13 and abs(se-float(ref["se"]))<1e-13
                if key=="quark_change":
                    assert v-4*se < 0 < v+4*se
                    print(f"Matter step 1/{depth}, r^2={radius/4:.2f}: {v:+.5g} [{v-4*se:+.5g}, {v+4*se:+.5g}]")


def main():
    for name, content in outputs().items():
        assert content == (DATA/name).read_text(encoding="ascii"), name
    rows=records("couplings.csv")
    base=rows[0]
    hc=F("0.1973269804")
    lo,hi=(F(base[k])*hc for k in ("energy_low","energy_high"))
    assert F("5.746") <= lo < F("5.747") and F("6.092") < hi <= F("6.093")
    print("Lattice control:",base["energy_low"],base["energy_high"])
    print("At 1 fm (GeV/c^2):",f"{float(lo):.8f}",f"{float(hi):.8f}")
    assert next(r for r in rows if r["arm"]=="audited" and r["u"]=="15.0")["ratio_drop_vs_control"]=="yes"
    patch()
    matter()
    print("All analytic-table, signed-quadrature and paired-matter comparisons passed.")


if __name__=="__main__":
    main()
