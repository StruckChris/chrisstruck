"""Optional NumPy replay of the two noisy restoring-force tests in the manuscript."""
import csv
from pathlib import Path
import numpy as np


def trajectory(q0, step=1/64, n=2048):
    state = np.array([q0, 0.0])
    q = [q0]
    def dynamics(y):
        return np.array([y[1], -np.sin(y[0]) - (.4**2)*y[0]])
    for _ in range(n):
        k1 = dynamics(state)
        k2 = dynamics(state + step*k1/2)
        k3 = dynamics(state + step*k2/2)
        k4 = dynamics(state + step*k3)
        state += step*(k1+2*k2+2*k3+k4)/6
        q.append(state[0])
    return np.array(q)


def main():
    path = Path(__file__).resolve().parent / "data" / "restoring.csv"
    with path.open(encoding="ascii", newline="") as f:
        ref = {r["q0"]:r for r in csv.DictReader(f) if float(r["b"]) == .4
               and float(r["noise"]) == .001 and float(r["step"]) == 1/64
               and r["columns"] == "both"}
    grid = np.linspace(-1,1,129)
    bump = (1-grid**2)**6
    curvature = -12*(1-grid**2)**5 + 120*grid**2*(1-grid**2)**4
    # Unit half-width; both bump and first derivative vanish at the endpoints.
    weights = np.ones(129)/64
    weights[[0,-1]] *= .5
    for i,(name,q0) in enumerate((("small",.1),("finite",1.6))):
        q = trajectory(q0)+.001*q0*np.random.default_rng(62010+i).normal(size=2049)
        rows = []
        for k in range(31):
            s=q[k*64:k*64+129]
            rows.append([weights@(bump*np.sin(s)), weights@(bump*s), -weights@(curvature*s)])
        rows=np.asarray(rows)
        coef=np.linalg.lstsq(rows[:15,:2],rows[:15,2],rcond=None)[0]
        held=rows[17:]
        err=np.linalg.norm(held[:,:2]@coef-held[:,2])/np.linalg.norm(held[:,2])
        np.testing.assert_allclose([*coef,err],
            [float(ref[name][key]) for key in ("alpha","beta","held_balance")],
            atol=2e-9,rtol=1e-8)
        print(f"Start {q0:.1f}: alpha={coef[0]:.6f}, beta={coef[1]:.6f}, sum={sum(coef):.6f}")


if __name__=="__main__":
    main()
