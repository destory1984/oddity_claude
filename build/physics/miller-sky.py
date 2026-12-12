# python -I build/physics/miller-sky.py [1-a]   (default 1-a = 1.3e-14; needs numpy and mpmath)
# Result (2026-12-13): about 45% of the sky is the hole's shadow; most incoming light is barely
# blueshifted, but one tiny spot is blueshifted up to about 270,000 times and brings almost all the heat.
# The zoom settles at <g^4> = 2.3e10 to 2.5e10, T_p = 1,065 to 1,085 K (about 800 C); the last zoom
# boxes are smaller than the spot and undercount, so read the middle rows.
# Opatrny, Richterek, Bakala 2016 (arXiv:1601.02897) give about 890 C for the same planet.
#
# Miller's planet: a prograde circular equatorial orbit around a near-extremal Kerr hole (M=1)
# with time dilation u^t = 60000. Map the orbiter's sky: for each local direction, find whether
# the photon came from infinity and its blueshift g = u^t (1 - Omega*lambda). Then the planet's
# equilibrium temperature (whole-sphere re-emission): T_p^4 = T_cmb^4 * (1/4pi) * int g^4 dOmega.
import numpy as np, mpmath as mp, sys
mp.mp.dps = 60
UT = mp.mpf(60000)
eps_a = mp.mpf(sys.argv[1]) if len(sys.argv) > 1 else mp.mpf('1.3e-14')   # 1 - a
a = 1 - eps_a
def ut(r):
    return (r**1.5 + a) / (r**0.75 * mp.sqrt(r**1.5 - 3*mp.sqrt(r) + 2*a))
Z1 = 1 + (1-a**2)**(mp.mpf(1)/3) * ((1+a)**(mp.mpf(1)/3) + (1-a)**(mp.mpf(1)/3))
Z2 = mp.sqrt(3*a**2 + Z1**2); risco = 3 + Z2 - mp.sqrt((3-Z1)*(3+5-Z1+2*Z2) if False else (3-Z1)*(3+Z1+2*Z2))
print('isco', mp.nstr(risco-1, 6), 'ut(isco)', mp.nstr(ut(risco), 8))
if ut(risco) < UT: print('this a cannot reach 60000'); sys.exit()
lo, hi = risco*(1+mp.mpf('1e-20')), risco + 1
for _ in range(300):
    mid = (lo+hi)/2
    lo, hi = (mid, hi) if ut(mid) > UT else (lo, mid)
r = lo
rh = 1 + mp.sqrt(1 - a**2)
D = r*r - 2*r + a*a; A = (r*r + a*a)**2 - a*a*D; S = r*r
enu = mp.sqrt(S*D/A); epsi = mp.sqrt(A/S); om = 2*a*r/A
Om = 1/(r**1.5 + a); v = (Om - om)*epsi/enu; gam = 1/mp.sqrt(1 - v*v)
print('r-1', mp.nstr(r-1, 6), 'rh-1', mp.nstr(rh-1, 6), 'v', mp.nstr(v, 6), 'Omega', mp.nstr(Om, 8))
# float copies (shifted where it matters)
f = lambda x: float(x)
x_obs = f(r-1); x_h = f(rh-1); af = f(a); ea = f(eps_a)
def sky(nr, nth, nph):
    s = (nph + f(v)) / (1 + f(v)*nph)
    lam = s / (f(enu/epsi) + s*f(om))
    EZ = (1 - f(om)*lam) / f(enu)
    g = EZ / (f(gam)*(1 + f(v)*nph))
    q = f(S) * (g*nth)**2
    # R(x) with r = 1 + x, E = 1:  (r^2 + a^2 - a lam)^2 - Delta (q + (lam - a)^2),  Delta = x^2 - (1 - a^2)
    e2 = ea*(2 - ea)                     # 1 - a^2
    # r^2 + a^2 - a lam = (1+x)^2 + a^2 - a lam = x^2 + 2x + c0,  c0 = 1 + a^2 - a lam
    c0 = 1 + af*af - af*lam
    K = q + (lam - af)**2
    # (x^2 + 2x + c0)^2 - (x^2 - e2) K
    c4 = np.ones_like(lam); c3 = 4*np.ones_like(lam); c2 = 4 + 2*c0 - K; c1 = 4*c0; cc = c0*c0 + e2*K
    C = np.zeros((lam.size, 4, 4)); C[:, 0, :] = -np.stack([c3, c2, c1, cc], 1); C[:, 1, 0] = C[:, 2, 1] = C[:, 3, 2] = 1
    rt = np.linalg.eigvals(C)
    real = np.where(np.abs(rt.imag) < 1e-9*np.maximum(1, np.abs(rt.real)), rt.real, -np.inf)
    above = (real > x_obs).any(1)
    below = ((real > x_h) & (real < x_obs)).any(1)
    free = ~above & ((nr < 0) | below)
    return np.where(free, g, 0.0)
# directions: polar axis = n_phi (direction of motion); mu = n_phi, psi angle in the (r, theta) plane
def grid(m0, m1, p0, p1, n):
    mu = np.linspace(m0, m1, n+1); mu = (mu[1:] + mu[:-1])/2; dmu = (m1-m0)/n
    ps = np.linspace(p0, p1, n+1); ps = (ps[1:] + ps[:-1])/2; dps = (p1-p0)/n
    M, P = np.meshgrid(mu, ps, indexing='ij'); sn = np.sqrt(1 - M**2)
    g = sky((sn*np.cos(P)).ravel(), (sn*np.sin(P)).ravel(), M.ravel()).reshape(M.shape)
    return M, P, g, dmu*dps
M, P, g, dO = grid(-1, 1, 0, 2*np.pi, 700)
lit = g > 0
print('sky fraction from infinity', lit.sum()*dO/(4*np.pi), 'g max', g.max())
print('cells lit', lit.sum(), 'mu range', M[lit].min(), M[lit].max(), 'psi range', P[lit].min(), P[lit].max())
I = (g**4).sum()*dO/(4*np.pi)
print('coarse <g^4>', I, 'T_p', 2.725*I**0.25, 'K')
# refine on the lit box
m0, m1 = M[lit].min(), M[lit].max(); p0, p1 = P[lit].min(), P[lit].max(); pad = 2/700*2; pp = 2*np.pi/700*2
M2, P2, g2, dO2 = grid(max(-1, m0-pad), min(1, m1+pad), p0-pp, p1+pp, 1400)
I2 = (g2**4).sum()*dO2/(4*np.pi)
print('fine <g^4>', I2, 'T_p', 2.725*I2**0.25, 'K', '=', 2.725*I2**0.25 - 273.15, 'C', 'fine lit frac', (g2>0).sum()*dO2/(4*np.pi))
w = g2**4; k = w > 0
print('g at 50% of the heat', np.percentile(g2[k], 50), 'max g', g2.max())
# zoom on the bright spot until <g^4> settles: integrate the whole sky coarse outside the box, fine inside
def total(box, n):
    m0, m1, p0, p1 = box
    Mo, Po, go, dOo = grid(-1, 1, 0, 2*np.pi, 600)
    out = ~((Mo >= m0) & (Mo <= m1) & (Po >= p0) & (Po <= p1))
    Mi, Pi, gi, dOi = grid(m0, m1, p0, p1, n)
    return ((go**4)*out).sum()*dOo/(4*np.pi) + (gi**4).sum()*dOi/(4*np.pi), Mi, Pi, gi
i = np.unravel_index(np.argmax(g2), g2.shape); mc, pc = M2[i], P2[i]
hw_m, hw_p = 0.02, 0.05
for it in range(7):
    box = (max(-1, mc-hw_m), min(1, mc+hw_m), pc-hw_p, pc+hw_p)
    I, Mi, Pi, gi = total(box, 900)
    j = np.unravel_index(np.argmax(gi), gi.shape); mc, pc = Mi[j], Pi[j]
    w = (gi**4); k = w > 0.01*w.max()
    print(f'box {hw_m:.1e} x {hw_p:.1e}: <g^4> {I:.4g}  T_p {2.725*I**0.25:.1f} K  g max {gi.max():.1f}  at mu {mc:.6f} psi {pc:.6f}  hot cells {k.sum()}')
    hw_m /= 4; hw_p /= 4
