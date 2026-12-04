"""Procedurele productrenders voor Di Maschi: gevlochten leren armbanden en natuursteen
op een donkere studiovloer. Geen foto's: alles wordt hier berekend."""
import numpy as np
from PIL import Image, ImageFilter
import sys, os

BG = np.array([18, 17, 16], np.float32) / 255.0
rng = np.random.default_rng(7)


def norm(v):
    n = np.sqrt((v ** 2).sum(-1, keepdims=True)) + 1e-8
    return v / n


L_KEY = norm(np.array([-0.55, -0.75, 0.65], np.float32))
L_RIM = norm(np.array([0.8, -0.1, 0.35], np.float32))
L_FILL = norm(np.array([0.2, 0.9, 0.5], np.float32))
V = np.array([0, 0, 1], np.float32)


def env(R):
    """Studio-omgeving voor reflecties: grote softbox linksboven, smalle strip rechts, donkere rest."""
    x, y, z = R[..., 0], R[..., 1], R[..., 2]
    box = np.exp(-(((x + 0.22) / 0.42) ** 2 + ((y + 0.32) / 0.36) ** 2)) * 1.25
    strip = np.exp(-(((x - 0.75) / 0.08) ** 2)) * np.exp(-((y / 0.9) ** 2)) * 0.9
    floor = np.clip(y, 0, 1) ** 2 * 0.08
    base = 0.05 + 0.06 * np.clip(-y, 0, 1)
    return (box + strip + floor + base)[..., None]


def shade(n, albedo, ks, p, ao=1.0, envk=0.0, tint=None):
    ndl1 = np.clip((n * L_KEY).sum(-1, keepdims=True), 0, 1)
    ndl2 = np.clip((n * L_RIM).sum(-1, keepdims=True), 0, 1)
    ndl3 = np.clip((n * L_FILL).sum(-1, keepdims=True), 0, 1)
    diff = 0.07 + 1.05 * ndl1 + 0.35 * ndl2 + 0.12 * ndl3
    H1 = norm(L_KEY + V)
    H2 = norm(L_RIM + V)
    s = ks * (np.clip((n * H1).sum(-1, keepdims=True), 0, 1) ** p
              + 0.5 * np.clip((n * H2).sum(-1, keepdims=True), 0, 1) ** p)
    col = albedo * diff * ao + s * (ao ** 0.5)
    if envk:
        R = 2 * n * n[..., 2:3] - V  # reflectie van de kijkrichting
        e = env(R)
        t = tint if tint is not None else np.ones(3, np.float32)
        col = col + envk * e * t * (ao ** 0.5)
    return col


def smooth(a, s):
    from scipy.ndimage import gaussian_filter
    return gaussian_filter(a.astype(np.float32), s, mode='nearest')


class Canvas:
    def __init__(self, W, H, ss=1.5, pool=None, bg=None):
        self.W, self.H, self.ss = W, H, ss
        self.bg = BG if bg is None else np.array(bg, np.float32) / 255.0
        self.w, self.h = int(W * ss), int(H * ss)
        y, x = np.mgrid[0:self.h, 0:self.w].astype(np.float32)
        self.x, self.y = x, y
        col = np.broadcast_to(self.bg, (self.h, self.w, 3)).copy()
        if pool:  # zachte lichtvlek op de vloer, randen exact de paginakleur
            px, py, sx, sy, k = pool
            g = np.exp(-(((x - px * ss) / (sx * ss)) ** 2 + ((y - py * ss) / (sy * ss)) ** 2))
            col *= (1 + k * g)[..., None]
            col += (np.array([0.012, 0.008, 0.004], np.float32) * g[..., None] * k)
        self.col = col
        self.shadow = np.zeros((self.h, self.w), np.float32)
        self.layers = []

    def add(self, rgb, alpha, shadow_mask=None):
        self.layers.append((rgb, alpha))
        if shadow_mask is not None:
            self.shadow = np.maximum(self.shadow, shadow_mask)

    def finish(self, path, shadow_blur=22, shadow_off=(10, 34), shadow_k=0.78, grain=0.006):
        ss = self.ss
        if self.shadow.max() > 0:
            sh = np.roll(self.shadow, (int(shadow_off[1] * ss), int(shadow_off[0] * ss)), (0, 1))
            sh = smooth(sh, shadow_blur * ss)
            contact = smooth(np.roll(self.shadow, (int(6 * ss), 0), (0, 1)), 5 * ss)
            self.col *= (1 - shadow_k * np.clip(sh, 0, 1) - 0.5 * np.clip(contact, 0, 1))[..., None]
        for rgb, a in self.layers:
            a = a[..., None]
            self.col = self.col * (1 - a) + rgb * a
        c = self.col + rng.normal(0, grain, self.col.shape).astype(np.float32)
        # zachte filmische curve
        def tm(v):
            v = np.clip(v, 0, None)
            v = v / (1 + 0.18 * v)
            return np.clip(v * 1.08, 0, 1) ** (1 / 1.05)
        c = np.clip(tm(c) * (self.bg / tm(self.bg)), 0, 1)  # de vloer blijft exact de paginakleur
        im = Image.fromarray((c * 255 + 0.5).astype(np.uint8), 'RGB')
        im = im.resize((self.W, self.H), Image.LANCZOS)
        im.save(path, quality=86, method=6)
        print('wrote', path, im.size)


# ---------------- gevlochten leer ----------------
LEATHER = {
    'cognac': np.array([0.56, 0.25, 0.085], np.float32),
    'zwart': np.array([0.055, 0.05, 0.048], np.float32),
    'blauw': np.array([0.075, 0.12, 0.26], np.float32),
}


def ellipse_frame(cv, cx, cy, R, c, x, y):
    phi = np.arctan2((y - cy) / c, x - cx)
    for _ in range(3):
        Cx, Cy = cx + R * np.cos(phi), cy + R * c * np.sin(phi)
        Tx, Ty = -R * np.sin(phi), R * c * np.cos(phi)
        tl = np.sqrt(Tx ** 2 + Ty ** 2)
        Dx, Dy = x - Cx, y - Cy
        phi = phi + (Dx * Tx + Dy * Ty) / (tl * tl)
    Cx, Cy = cx + R * np.cos(phi), cy + R * c * np.sin(phi)
    Tx, Ty = -R * np.sin(phi), R * c * np.cos(phi)
    tl = np.sqrt(Tx ** 2 + Ty ** 2)
    tx, ty = Tx / tl, Ty / tl
    nx, ny = ty, -tx  # naar buiten
    Dx, Dy = x - Cx, y - Cy
    ds = Dx * nx + Dy * ny
    return phi, ds, (tx, ty), (nx, ny)


def leather_ring(cv, cx, cy, R, c, a, colour='cognac', period=None, ornaments=True, phi_slider=-np.pi / 2):
    ss = cv.ss
    cx, cy, R, a = cx * ss, cy * ss, R * ss, a * ss
    pad = a * 2.2
    x0, x1 = int(max(0, cx - R - pad)), int(min(cv.w, cx + R + pad))
    y0, y1 = int(max(0, cy - R * c - pad)), int(min(cv.h, cy + R * c + pad))
    if x1 <= x0 or y1 <= y0:
        return
    x, y = cv.x[y0:y1, x0:x1], cv.y[y0:y1, x0:x1]
    phi, ds, (tx, ty), (nx, ny) = ellipse_frame(cv, cx, cy, R, c, x, y)
    inside = np.abs(ds) < a
    h = np.sqrt(np.clip(a * a - ds * ds, 0, None))
    # vlecht: twee rijen schuine strengen, verspringend
    Ravg = R * (1 + c) / 2
    v = phi * Ravg
    period = (period or 0.5) * a
    dome_max = np.zeros_like(h)
    ln, wd = a * 1.25, period * 0.62
    for side in (-1, 1):
        shift = (0.5 * period) if side > 0 else 0.0
        for k in (-1, 0, 1):
            q = np.mod(v + shift, period) - period / 2 + k * period
            w = ds - side * a * 0.46
            t = np.deg2rad(48) * side
            xr = q * np.cos(t) + w * np.sin(t)
            yr = -q * np.sin(t) + w * np.cos(t)
            e = (xr / (ln / 2)) ** 2 + (yr / (wd / 2)) ** 2
            dome_max = np.maximum(dome_max, np.sqrt(np.clip(1 - e, 0, 1)))
    braid = dome_max * a * 0.22
    # fijne nerf
    Hf = h * 0.85 + braid
    Hf = np.where(inside, Hf, 0)
    gy, gx = np.gradient(Hf)
    n = norm(np.stack([-gx, -gy, np.ones_like(gx) * 1.0], -1))
    alb = LEATHER[colour]
    grain = (rng.random(h.shape).astype(np.float32) - 0.5)
    grain = smooth(grain, 1.2 * ss) * 0.9
    var = 0.82 + 0.3 * dome_max + grain[..., None] if False else (0.8 + 0.32 * dome_max + grain)[..., None]
    albedo = alb * var
    ao = (0.35 + 0.65 * dome_max ** 0.6)[..., None] * (0.55 + 0.45 * np.clip(h / a, 0, 1) ** 0.5)[..., None]
    ks = 0.2 if colour != 'zwart' else 0.28
    col = shade(n, albedo, ks * dome_max[..., None] ** 2 + 0.02, 30, ao, envk=0.06 if colour == 'zwart' else 0.03,
                tint=np.array([1, 0.92, 0.85], np.float32))
    alpha = np.clip((a - np.abs(ds)) / (1.2 * ss), 0, 1)
    rgb = np.zeros((cv.h, cv.w, 3), np.float32)
    A = np.zeros((cv.h, cv.w), np.float32)
    rgb[y0:y1, x0:x1] = col
    A[y0:y1, x0:x1] = alpha
    cv.add(rgb, A, A.copy())
    if ornaments:
        for sgn in (-1, 1):
            steel_box(cv, cx, cy, R, c, phi_slider + sgn * a * 2.1 / R,
                      L=a * 0.5, Wd=a * 2.15, depth=a * 0.5, ss_pre=True, rad=a * 0.2, kind='cap')
        steel_box(cv, cx, cy, R, c, phi_slider, L=a * 1.75, Wd=a * 2.5, depth=a * 0.75, ss_pre=True,
                  rad=a * 0.28, kind='slider')
        steel_box(cv, cx, cy, R, c, phi_slider + np.pi, L=a * 2.3, Wd=a * 2.3, depth=a * 0.7, ss_pre=True,
                  rad=a * 0.45, kind='clasp')


STEEL = np.array([0.62, 0.62, 0.64], np.float32)


def steel_box(cv, cx, cy, R, c, phi0, L, Wd, depth, ss_pre=False, rad=6, kind='slider'):
    Cx, Cy = cx + R * np.cos(phi0), cy + R * c * np.sin(phi0)
    Tx, Ty = -R * np.sin(phi0), R * c * np.cos(phi0)
    tl = np.hypot(Tx, Ty)
    tx, ty = Tx / tl, Ty / tl
    nx, ny = ty, -tx
    ext = max(L, Wd) * 0.75 + 4
    x0, x1 = int(max(0, Cx - ext)), int(min(cv.w, Cx + ext))
    y0, y1 = int(max(0, Cy - ext)), int(min(cv.h, Cy + ext))
    if x1 <= x0 or y1 <= y0:
        return
    x, y = cv.x[y0:y1, x0:x1], cv.y[y0:y1, x0:x1]
    u = (x - Cx) * tx + (y - Cy) * ty
    w = (x - Cx) * nx + (y - Cy) * ny
    qx, qy = np.abs(u) - L / 2 + rad, np.abs(w) - Wd / 2 + rad
    sd = np.hypot(np.maximum(qx, 0), np.maximum(qy, 0)) + np.minimum(np.maximum(qx, qy), 0) - rad
    bevel = min(L, Wd) * 0.28
    t = np.clip(-sd / bevel, 0, 1)
    Hh = depth * np.sqrt(1 - (1 - t) ** 2)
    if kind == 'slider':  # verdiept vlak met fijne gravure
        inner = (np.abs(u) < L * 0.32) & (np.abs(w) < Wd * 0.3)
        Hh = Hh - inner * depth * 0.12
        band = (np.abs(w) < Wd * 0.04) & (np.abs(u) < L * 0.26)
        Hh = Hh - band * depth * 0.04
    if kind == 'clasp':  # naad in het midden
        Hh = Hh - (np.abs(u) < L * 0.025) * depth * 0.25
    if kind == 'cap':
        Hh = Hh * (0.9 + 0.1 * np.cos(np.clip(w / (Wd / 2), -1, 1) * np.pi / 2))
    gy, gx = np.gradient(Hh)
    n = norm(np.stack([-gx, -gy, np.ones_like(gx) * 0.9], -1))
    brushed = smooth((rng.random(u.shape).astype(np.float32) - 0.5), 0.8) * 0.06
    alb = STEEL * (0.95 + brushed[..., None])
    col = shade(n, alb * 0.42, 1.3, 70, 1.0, envk=1.25, tint=np.array([0.98, 0.98, 1.0], np.float32))
    alpha = np.clip(-sd / (1.2 * cv.ss), 0, 1)
    rgb = np.zeros((cv.h, cv.w, 3), np.float32)
    A = np.zeros((cv.h, cv.w), np.float32)
    rgb[y0:y1, x0:x1] = col
    A[y0:y1, x0:x1] = alpha
    cv.add(rgb, A, A.copy())


# ---------------- natuursteen ----------------
_TEX = None
def tiger_tex():
    global _TEX
    if _TEX is None:
        from scipy.ndimage import gaussian_filter
        t = np.random.default_rng(11).random((768, 768)).astype(np.float32)
        a = gaussian_filter(t, (1.2, 26), mode='wrap')
        b = gaussian_filter(t, (6, 60), mode='wrap')
        a = (a - a.mean()) / a.std(); b = (b - b.mean()) / b.std()
        _TEX = a * 0.8 + b * 0.6
    return _TEX


def bead(cv, bx, by, rb, stone, seed=0):
    x0, x1 = int(max(0, bx - rb - 3)), int(min(cv.w, bx + rb + 3))
    y0, y1 = int(max(0, by - rb - 3)), int(min(cv.h, by + rb + 3))
    if x1 <= x0 or y1 <= y0:
        return None
    x, y = cv.x[y0:y1, x0:x1], cv.y[y0:y1, x0:x1]
    dx, dy = (x - bx) / rb, (y - by) / rb
    r2 = dx * dx + dy * dy
    nz = np.sqrt(np.clip(1 - r2, 0, 1))
    n = np.stack([dx, dy, nz], -1)
    r = np.random.default_rng(seed)
    if stone == 'onyx':
        alb = np.array([0.012, 0.012, 0.014], np.float32) * np.ones_like(n)
        col = shade(n, alb, 1.4, 160, 1.0, envk=0.55)
    elif stone == 'tijgeroog':
        from scipy.ndimage import map_coordinates
        ang = r.uniform(0, np.pi)
        ca, sa = np.cos(ang), np.sin(ang)
        # bol: projecteer op het oppervlak voor wat welving in de banden
        uu = (dx * ca + dy * sa) * (1 + 0.25 * (1 - nz))
        vv = (-dx * sa + dy * ca)
        T = tiger_tex()
        oy, ox = r.uniform(0, 700), r.uniform(0, 700)
        f = map_coordinates(T, [oy + uu * 110, ox + vv * 110], order=1, mode='wrap')
        bands = np.clip(0.5 + 0.38 * f, 0, 1)
        dark = np.array([0.16, 0.07, 0.02], np.float32)
        mid = np.array([0.46, 0.25, 0.07], np.float32)
        gold = np.array([0.80, 0.52, 0.17], np.float32)
        bb = bands[..., None]
        alb = np.where(bb < 0.5, dark + (mid - dark) * (bb / 0.5), mid + (gold - mid) * ((bb - 0.5) / 0.5))
        perp = vv
        sheen = (np.exp(-((perp + 0.15) / 0.32) ** 2) * (0.4 + 0.8 * bands))[..., None] * np.array([1.0, 0.72, 0.34], np.float32) * 0.42
        col = shade(n, alb, 0.85, 120, 1.0, envk=0.22) + sheen * nz[..., None]
    elif stone == 'lava':
        tex = smooth(r.random(dx.shape).astype(np.float32), max(0.7, rb * 0.05))
        pores = (tex < np.quantile(tex, 0.22)).astype(np.float32)
        pores = smooth(pores, 0.8)
        alb = (np.array([0.10, 0.095, 0.09], np.float32) * (0.75 + 0.5 * tex[..., None])) * (1 - 0.7 * pores[..., None])
        bump = smooth(r.random(dx.shape).astype(np.float32) - .5, 1.0)
        n = norm(n + np.stack([bump, np.roll(bump, 3, 0), np.zeros_like(bump)], -1) * 0.5)
        col = shade(n, alb, 0.06, 12, 1.0 - 0.4 * pores[..., None])
    else:  # staal
        alb = STEEL * 0.42 * np.ones_like(n)
        col = shade(n, alb, 1.3, 90, 1.0, envk=1.25)
    rim = (0.65 + 0.35 * nz)[..., None]
    col = col * rim
    alpha = np.clip((1 - np.sqrt(r2)) * rb / (1.1 * cv.ss), 0, 1)
    return (y0, y1, x0, x1, col, alpha)


def stone_ring(cv, cx, cy, R, c, rb, stone):
    ss = cv.ss
    cx, cy, R, rb = cx * ss, cy * ss, R * ss, rb * ss
    n = int(2 * np.pi * R / (rb * 2.06))
    sizes, kinds = [], []
    for i in range(n):
        if i == 0: kinds.append('steel'); sizes.append(rb * 0.95)
        elif i in (1, n - 1): kinds.append('steel'); sizes.append(rb * 0.5)
        else: kinds.append(stone); sizes.append(rb)
    total = sum(2 * s_ for s_ in sizes)
    k = 2 * np.pi * R / total
    items, acc = [], 0.0
    for i in range(n):
        centre = acc + sizes[i]; acc += 2 * sizes[i]
        ph = -np.pi / 2 + (centre * k) / R
        bx, by = cx + R * np.cos(ph), cy + R * c * np.sin(ph)
        items.append((by, bx, sizes[i] * k ** 0.0 * (1 + 0.07 * np.sin(ph)), kinds[i], i))
    items.sort()
    rgb = np.zeros((cv.h, cv.w, 3), np.float32)
    A = np.zeros((cv.h, cv.w), np.float32)
    for by, bx, size, kind, i in items:
        res = bead(cv, bx, by, size, kind, seed=i * 13 + 5)
        if res is None:
            continue
        y0, y1, x0, x1, col, al = res
        a = al[..., None]
        rgb[y0:y1, x0:x1] = rgb[y0:y1, x0:x1] * (1 - a) + col * a
        A[y0:y1, x0:x1] = np.maximum(A[y0:y1, x0:x1], al)
    cv.add(rgb, A, A.copy())


def single_bead(cv, cx, cy, rb, stone, seed=3):
    ss = cv.ss
    res = bead(cv, cx * ss, cy * ss, rb * ss, stone, seed)
    y0, y1, x0, x1, col, al = res
    rgb = np.zeros((cv.h, cv.w, 3), np.float32)
    A = np.zeros((cv.h, cv.w), np.float32)
    rgb[y0:y1, x0:x1] = col
    A[y0:y1, x0:x1] = al
    cv.add(rgb, A, A.copy())
