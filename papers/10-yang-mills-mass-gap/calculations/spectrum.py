"""Evaluate the spectral bounds and the tension ruler with rational arithmetic."""
from fractions import Fraction as F
from math import isqrt
from pathlib import Path
import csv
import io
import json

HERE = Path(__file__).resolve().parent
from vacuum_bounds import constants, majorant, decimal_grid
COUPLINGS = "20 19 18 17 16 15.5 15 14.5 14 13.5 13.4 13.2 13.11 13.1 12 10 8 6 4 2 1.6".split()


def ceilroot(x, grid=10**12):
    n = isqrt(x.numerator * grid**2 // x.denominator)
    n += F(n*n, grid**2) < x
    return F(n, grid)


def ceilgrid(x, grid):
    return F(-(-x * grid // 1), grid)


def witness(c, u, control=False):
    m = majorant(c, u)
    B, ell, defect = c["B"], m["ell"], m["d"]
    if ell >= 1 or m["discriminant"] <= 0:
        return None
    if control:
        r = F(3221, 10**6)
    else:
        scale = 10**12
        lo, hi = 0, int((1-ell)*scale/(2*B))
        def slack(i):
            x = F(i, scale)
            return (1-ell)*x-B*x*x-defect
        assert slack(hi) > 0
        while hi-lo > 1:
            mid = (lo+hi)//2
            if slack(mid) > 0:
                hi = mid
            else:
                lo = mid
        r = F(hi, scale)
    assert (1-ell)*r-B*r*r > defect and ell+2*B*r < 1
    t = m["t"]
    ep = 2*(c["A_global"]*t+c["Q_global"]*t*t+c["T_global"]*r)
    assert 0 < ep < 1
    return r, ep, ep-32*t


def shell(s, ep, eta):
    # Use the original, sufficient rank test; outside it only the floor is used.
    e, next_e = 4*s, 6*s
    if 10*ep >= 1:
        return e*(1-ep), None
    y = e*ep
    for _ in range(40):
        M = next_e/(next_e-e-y)
        assert 0 < ep*M < 1
        new = min(y, ceilgrid(e*(eta+ep**2*M/(1-ep*M)), 10**6))
        if new == y:
            break
        y = new
    return e-y, e+y


def local_trial(u):
    c = F(4,3)/u**2
    b = 18*c*c
    p = (b+ceilroot(b*b+12*c*c))/2
    assert p*p >= c*c*(3+18*p)
    var = 1-2*p-(F(8,3)*p)**2
    return p, (u*(3+2*p)/(2*var) if var > 0 else None)


def row(c, u, control=False):
    s = 3*u/8
    w = witness(c, u, control)
    p, trial = local_trial(u)
    elo, ehi = None, trial
    tlo, thi = None, s
    if w:
        _, ep, eta = w
        elo, band_hi = shell(s, ep, eta)
        tlo = (1-ep)*s
        if band_hi is not None:
            ehi = band_hi if control else min(band_hi, trial or band_hi)
    return dict(u=u, r=w[0] if w else None, eps=w[1] if w else None,
                rms_cap=p, trial=trial, elo=elo, ehi=ehi, tlo=tlo, thi=thi)


def formatted(x, up=False, root=False):
    return "" if x is None else decimal_grid(x, 6, up=up, root=root)


def result_row(arm, a, base):
    E, H, S, T = (a[k] for k in ("elo","ehi","tlo","thi"))
    E0, H0, S0, T0 = (base[k] for k in ("elo","ehi","tlo","thi"))
    data = dict(arm=arm, u=str(float(a["u"])), vacuum_radius=str(a["r"] or ""),
                relative_drift=str(a["eps"] or ""), rms_gradient_cap=str(a["rms_cap"]),
                energy_low=formatted(E), energy_high=formatted(H,True),
                local_trial_high=formatted(a["trial"],True),
                tension_low=formatted(S), tension_high=formatted(T, True),
                ruler_low=formatted(S, root=True), ruler_high=formatted(T,True,True),
                ratio_low=formatted(E**2/T if E else None,root=True),
                ratio_high=formatted(H**2/S if H and S else None,True,True))
    # Compare independent endpoint enclosures to the frozen F63 anchor.
    data.update(energy_factor_low=formatted(E/H0 if E else None),
                energy_factor_high=formatted(H/E0 if H else None,True),
                ruler_factor_low=formatted(S/T0 if S else None,root=True),
                ruler_factor_high=formatted(T/S0,True,True),
                ratio_drop_vs_control=("control" if a["u"] == 20 else
                                       "yes" if H and S and H*H*T0 < E0*E0*S else "unresolved"))
    return data


def csv_text(rows):
    out = io.StringIO()
    writer = csv.DictWriter(out, fieldnames=rows[0], lineterminator="\n")
    writer.writeheader()
    writer.writerows(rows)
    return out.getvalue()


def outputs():
    c = constants()
    base = row(c, F(20), True)
    previous = json.loads((HERE / "data" / "shell_reference.json").read_text())
    assert [base["elo"],base["ehi"]] == list(map(F, previous["new_band"]))
    assert base["eps"] == F(1911763,29250000)
    rows = [result_row("63-control",base,base)]
    for arm in ("audited","alternate"):
        params = dict(c)
        if arm == "alternate":
            params["K"] = c["K_alternative_check"]
        for u in map(F, COUPLINGS):
            a = row(params,u)
            rows.append(result_row(arm,a,base))
            if a["elo"] and a["ehi"]:
                assert a["elo"] <= a["ehi"]
            if a["tlo"]:
                assert 0 < a["tlo"] <= a["thi"]
    assert any(r["u"]=="15.0" and r["arm"]=="audited" and
               r["ratio_drop_vs_control"]=="yes" for r in rows)
    assert all(r["relative_drift"] == "" for r in rows if F(r["u"]) <= 13)
    # Transcribed central values, Athenodorou & Teper Table 1 (not new simulations).
    pub = []
    for line in ("2.2986 .36778 1.224","2.3714 .29023 1.025","2.427 .24013 .8469",
                 "2.509 .18011 .6563","2.60 .13283 .5001","2.70 .09737 .3652"):
        beta, ruler, mass = line.split()
        pub.append(dict(beta=beta,a_sqrt_sigma=ruler,a_scalar_energy=mass,
                        scalar_over_ruler=f"{float(F(mass)/F(ruler)):.5f}"))
    return {"couplings.csv":csv_text(rows),"published_comparison.csv":csv_text(pub)}
