"""Optional manuscript figures, using Matplotlib; analysis requires only stdlib."""
import argparse
import csv
from pathlib import Path
import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt

DATA = Path(__file__).resolve().parent / "data"
INK, TEAL, ORANGE = "#24343b", "#176b70", "#a64a26"


def records(name):
    with (DATA / name).open(newline="", encoding="ascii") as f:
        return list(csv.DictReader(f))


def frame(dim=(7, 2.65)):
    fig, ax = plt.subplots(figsize=dim, layout="constrained")
    ax.spines[["top", "right"]].set_visible(False)
    ax.tick_params(labelsize=9, colors=INK)
    return fig, ax


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", type=Path, required=True)
    out = parser.parse_args().out
    out.mkdir(parents=True, exist_ok=True)
    rows = records("couplings.csv")
    ctrl = rows[0]
    states = [r for r in records("energy_exchange.csv")
              if r["degree"] == "5" and r["state"] == "free_coherent"]
    fig, ax = frame((7.2, 2.75))
    for key, label, color, marker in [("left_excess","Left face",TEAL,"o"),
                                      ("right_excess","Right face",ORANGE,"s"),
                                      ("total_excess","Total",INK,"D")]:
        ax.plot([float(r["time"]) for r in states], [float(r[key]) for r in states],
                marker=marker, ls="none", label=label, color=color, ms=7)
    ax.axhline(float(states[0]["total_excess"]),lw=.8,color=INK,alpha=.5)
    ax.set(xlabel="Time in patch units",ylabel="Energy above vacuum\n(lattice units)",ylim=(0,6.45))
    ax.legend(frameon=False,fontsize=9,ncol=3,loc="upper center")
    fig.savefig(out/"exchange.pdf"); plt.close(fig)
    fig, axes = plt.subplots(1,3,figsize=(7.5,2.2),layout="constrained")
    def face(x):
        return {tuple(sorted(edge)) for edge in
                [((x,0),(x+1,0)),((x+1,0),(x+1,1)),((x+1,1),(x,1)),((x,1),(x,0))]}
    for ax,j,title in zip(axes,(0,1,2),("Same face","One shared edge","No shared edge")):
        first,second=face(0),face(j)
        for a,b in first | second:
            both=(a,b) in first & second
            ax.plot([a[0],b[0]],[a[1],b[1]], color="#999999" if both else TEAL,
                    ls=":" if both else "-",lw=2 if both else 3)
        ax.set(xlim=(-.3,3.3),ylim=(-.3,1.4),aspect="equal",title=title)
        ax.text(1.5,-.21,f"{len(first ^ second)} odd edges remain",ha="center",va="top",fontsize=10)
        ax.axis("off")
    fig.savefig(out/"selection.pdf"); plt.close(fig)
    fig, ax = frame((7, 2.1))
    factor = .1973269804
    drift = 1911763 / 29250000
    for y, (lo, hi), color in [(1,(30*(1-drift),30*(1+drift)),INK),
                               (0,(float(ctrl["energy_low"]),float(ctrl["energy_high"])),TEAL)]:
        ax.plot([lo*factor,hi*factor],[y,y], "|-", lw=3, ms=13, c=color)
    ax.set(yticks=[0,1], yticklabels=["After selection rule","Before selection rule"],
           ylim=(-.52,1.52), xlabel=r"Mass equivalent at $a=1$ fm (GeV/$c^2$)")
    fig.savefig(out/"mass.pdf"); plt.close(fig)
    fig, ax = frame((7.3, 3.0))
    group = [r for r in rows if r["arm"]=="audited" and float(r["u"]) in (18,16,15,14.5,14)]
    for x,r in enumerate(group):
        for offset, k, col, lab in [(-.12,"energy",TEAL,"Neutral excitation"),(.12,"ruler",ORANGE,"Square root of tension")]:
            lo,hi=(100*float(r[k+"_factor_"+j]) for j in ("low","high"))
            ax.plot([x+offset]*2,[lo,hi], "_-", lw=2.7, ms=9, c=col,label=lab if x==0 else None)
    ax.set(xticks=range(len(group)),xticklabels=[r["u"] for r in group],
           xlabel=r"Squared Hamiltonian coupling $u$",ylabel="Fraction retained (%)")
    ax.legend(frameon=False,ncol=2,fontsize=9); ax.grid(axis="y",alpha=.2)
    fig.savefig(out/"couplings.pdf"); plt.close(fig)
    fig,ax=frame((6.4,2.85))
    r=records("published_comparison.csv")
    ax.scatter([float(i["a_sqrt_sigma"])**2 for i in r],[float(i["scalar_over_ruler"]) for i in r],
               s=34,c=TEAL,label="Published finite-spacing central ratios")
    ax.errorbar(0,3.781,yerr=.023,fmt="D",color=ORANGE,capsize=3,label="Published extrapolation")
    ax.set(xlabel=r"Wilson spacing variable $a^2\sigma$",ylabel=r"Scalar energy / $\sqrt{\sigma}$")
    ax.legend(frameon=False,fontsize=8);ax.grid(axis="y",alpha=.2)
    fig.savefig(out/"published.pdf"); plt.close(fig)


if __name__ == "__main__":
    main()
