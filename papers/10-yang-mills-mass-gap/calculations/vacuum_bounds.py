"""Cubic vacuum majorants and exact norm-coefficient checks used in the paper."""
from collections import Counter, defaultdict
from fractions import Fraction as F
from itertools import combinations, permutations, product
from math import isqrt


def square_matrix():
    """Decompose the traced color tensor as disjoint rank-one rectangles."""
    rowcols = defaultdict(set)
    for a, b, c, d in product(range(2), repeat=4):
        rowcols[a,b,d,a].add((b,c,c,d))
    blocks = defaultdict(set)
    for row, cols in rowcols.items():
        blocks[frozenset(cols)].add(row)
    used = set()
    marginals = [Counter() for _ in range(8)]
    for cols, rows in blocks.items():
        assert len(rows) == len(cols) == 2 and used.isdisjoint(cols)
        used.update(cols)
        # |M| and |M*| have all-ones 2x2 blocks on columns and rows.
        for side, indices in enumerate((cols, rows)):
            for x, y in product(indices, repeat=2):
                for e in range(4):
                    if x[:e]+x[e+1:] == y[:e]+y[e+1:]:
                        marginals[4*side+e][x[e], y[e]] += 1
    assert all(m == {(0,0): 4, (1,1): 4} for m in marginals)
    return 2*len(blocks)


def star():
    """Three fundamentals: apply swap operators to each of eight basis vectors."""
    bits = list(product(range(2), repeat=3))
    def exchange(v, a, b):
        order = list(range(3))
        order[a], order[b] = b, a
        return [v[bits.index(tuple(x[i] for i in order))] for x in bits]
    for x in bits:
        v = [F(y == x) for y in bits]
        ans = [F(0)]*8
        for i, j in combinations(range(3), 2):
            k = 3-i-j
            sv = exchange(v,i,j)
            w = [(a-b)/12 - (a+b)/52 for a,b in zip(v, sv)]
            # -J_k.(J_i+J_j) = (I - swap_ki - swap_kj)/2.
            ans = [a+2*(b-c-d) for a,b,c,d in
                   zip(ans, w, exchange(w,k,i), exchange(w,k,j))]
        for a, y, v_y in zip(ans, bits, v):
            sym = F(sum(tuple(x[i] for i in p) == y
                        for p in permutations(range(3))), 6)
            assert a == F(3,13)*(2*sym-v_y)


def constants():
    mass = square_matrix()
    assert mass == 8
    star()
    # The spin-zero and spin-one branches share the product's mass budget.
    w0, joint = 32, mass**2
    pair_charge = joint*F(1,4) + w0*F(1,2)
    q = 4*27 + (72+12)*pair_charge
    B = 2*3*F(2,3)**2
    ident, sing, trip = F(27,8), F(1,6), F(1,26)
    def baseline(singlet_cap, triplet_cap):
        # count * outer factor * outer square mass * max union size *
        # four incident faces * sum of per-edge absolute multiplier caps
        return 2*mass*4*(7*ident*4 + 12*(9*sing*singlet_cap*F(9,2)
                                          + 10*trip*triplet_cap*F(11,2)))
    K0 = baseline(w0, joint)
    identical_old = 2*mass*7*ident*4
    star_old = 6*2*mass*10*trip*joint
    K = K0 - identical_old + 4*(8+64*F(1,2)) + 4*(10*mass**3*F(3,13)-star_old)
    # Alternate audit only: polar marginals I/2 on each of two known factors.
    # The common spin-singlet/triplet dimensions are 1 and 3 out of 4.
    K_alt = baseline(joint//4, 3*joint//4)
    assert K_alt < K
    A_global = 4*mass*F(1,2)
    A_tag = A_global + 4*3*mass*F(1,2)
    a1 = F(4,3)
    L0, L1 = 6, 6+a1
    c0, c1 = 7*L0*sing, 8*L1*trip
    assert c0 > c1
    Q_tag = 5*4*a1*ident + 12*(w0*(c0-c1) + joint*c1)
    Q_global = 4*a1*ident + 12*(L0*w0*sing + L1*joint*trip)
    h = dict(B=B, A_norm=4*3*mass, Q_norm=q, K_baseline=K0, K=K,
             K_alternative_check=K_alt, A_tag=A_tag, Q_tag=Q_tag,
             A_global=A_global, Q_global=Q_global, T_global=B/2)
    assert (B,q,K0,K,A_tag,Q_tag,A_global,Q_global) == (
        F(8,3),2796,F(3586848,13),F(3507832,13),64,F(47378,13),16,F(8042,13))
    return h


def majorant(c, u, a_tag=None):
    t = F(2,3)/u**2
    q = c["Q_norm"]*t*t
    d = c["K"]*t**3 + c["B"]*q*q
    ell = 2*((c["A_tag"] if a_tag is None else a_tag)*t+c["Q_tag"]*t*t)
    return dict(t=t, q=q, d=d, ell=ell, discriminant=(1-ell)**2-4*c["B"]*d)


def decimal_grid(x, places, up=False, root=False):
    """Directed decimal rounding; no floating-point square root or formatting."""
    scale = 10**places
    if root:
        y = x*scale**2
        n = isqrt(y.numerator//y.denominator)
        exact = n*n == y
    else:
        y = x*scale
        n = y.numerator//y.denominator
        exact = n == y
    n += int(up and not exact)
    sign = "-" if n < 0 else ""
    whole, part = divmod(abs(n), scale)
    return f"{sign}{whole}.{part:0{places}d}"
