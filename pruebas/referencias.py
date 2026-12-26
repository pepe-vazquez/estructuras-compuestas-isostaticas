"""Valores de referencia de todos los ejercicios.

Este programa NO usa nada de la aplicación. Los datos están copiados a mano de
los enunciados y se resuelven con otro procedimiento: el método de la rigidez
(desplazamientos), mientras que la aplicación plantea solo equilibrio. En una
estructura isostática los esfuerzos no dependen de la rigidez, así que ambos
tienen que dar lo mismo.

Uso:  python3 pruebas/referencias.py   ->  escribe pruebas/referencias.json
"""
import json, math, os
import numpy as np


class Marco:
    def __init__(self):
        self.n, self.gdl, self.K, self.el, self.F, self.fijos, self.lig, self.mom = {}, 0, [], [], [], [], [], []

    def nudo(self, k, x, y):
        self.n[k] = dict(p=np.array([x, y], float), u=self.gdl, v=self.gdl + 1, giros={})
        self.gdl += 2

    def giro(self, k, g):
        d = self.n[k]['giros']
        if g not in d:
            d[g] = self.gdl
            self.gdl += 1
        return d[g]

    def viga(self, a, b, ga='r', gb='r', qy=0.0, EA=1e5, EI=1e5, qx=0.0):
        """Barra a flexión. ga y gb: nombre del grupo soldado en cada extremo.
        qx, qy: carga por metro de barra (positiva hacia la derecha y hacia arriba)."""
        self.el.append(('viga', a, b, self.giro(a, ga), self.giro(b, gb), (qx, qy), EA, EI))

    def biela(self, a, b, EA=1e5):
        self.el.append(('biela', a, b, None, None, (0, 0), EA, 0))

    def carga(self, k, fx, fy):
        self.F.append((k, fx, fy))

    def apoyo(self, k, x=True, y=True):
        if x: self.fijos.append((k, 'x'))
        if y: self.fijos.append((k, 'y'))

    def plano(self, k, dx, dy):
        """Apoyo que solo sujeta en la dirección (dx, dy)."""
        L = math.hypot(dx, dy); self.lig.append(('R_' + k, {self.n[k]['u']: dx/L, self.n[k]['v']: dy/L}))

    def sin_giro(self, k, g='r'):
        self.lig.append(('M_' + k, {self.giro(k, g): 1.0}))

    def igual(self, nombre, a, b, e):
        """Los nudos a y b, en el mismo sitio, se mueven igual en la dirección e. Da la fuerza sobre a."""
        c = 'u' if e == 'x' else 'v'; self.lig.append((nombre, {self.n[a][c]: 1.0, self.n[b][c]: -1.0}))

    def momento(self, k, M, g='r'):
        self.mom.append((self.giro(k, g), M))

    def resolver(self):
        N = self.gdl
        K, f = np.zeros((N, N)), np.zeros(N)
        datos = []
        for (cl, a, b, ga, gb, (qx, qy), EA, EI) in self.el:
            A, B = self.n[a], self.n[b]
            d = B['p'] - A['p']; L = float(np.hypot(*d)); c, s = d / L
            if cl == 'biela':
                T = np.array([[-c, -s, c, s]]); idx = [A['u'], A['v'], B['u'], B['v']]
                k = EA / L * T.T @ T; K[np.ix_(idx, idx)] += k
                datos.append((idx, L, c, s, T, None, None)); continue
            idx = [A['u'], A['v'], ga, B['u'], B['v'], gb]
            R = np.zeros((6, 6)); r = np.array([[c, s, 0], [-s, c, 0], [0, 0, 1]]); R[:3, :3] = r; R[3:, 3:] = r
            a_, b_ = EA / L, EI / L**3
            kl = np.array([[a_, 0, 0, -a_, 0, 0], [0, 12*b_, 6*b_*L, 0, -12*b_, 6*b_*L], [0, 6*b_*L, 4*b_*L*L, 0, -6*b_*L, 2*b_*L*L],
                           [-a_, 0, 0, a_, 0, 0], [0, -12*b_, -6*b_*L, 0, 12*b_, -6*b_*L], [0, 6*b_*L, 2*b_*L*L, 0, -6*b_*L, 4*b_*L*L]])
            qt, qn = qx * c + qy * s, qy * c - qx * s
            fl = np.array([qt*L/2, qn*L/2, qn*L*L/12, qt*L/2, qn*L/2, -qn*L*L/12])
            K[np.ix_(idx, idx)] += R.T @ kl @ R; f[idx] += R.T @ fl
            datos.append((idx, L, c, s, R, kl, (fl, qt, qn)))
        for k, fx, fy in self.F:
            f[self.n[k]['u']] += fx; f[self.n[k]['v']] += fy
        for i, M in self.mom: f[i] += M
        fij = [self.n[k]['u' if e == 'x' else 'v'] for k, e in self.fijos]
        lib = [i for i in range(N) if i not in fij]
        # ligaduras inclinadas o entre nudos, con multiplicadores: su valor es la reacción
        n, h = len(lib), len(self.lig); A = np.zeros((n + h, n + h)); w = np.zeros(n + h); e = 1e5
        A[:n, :n] = K[np.ix_(lib, lib)]; w[:n] = f[lib]
        for j, (_, c) in enumerate(self.lig):
            for i, v in c.items(): A[n + j, lib.index(i)] = A[lib.index(i), n + j] = v * e
        assert np.linalg.cond(A) < 1e12, 'mecanismo'
        x = np.linalg.solve(A, w); u = np.zeros(N); u[lib] = x[:n]
        r = K @ u - f
        self.reac = {k + e: float(r[i]) for (k, e), i in zip(self.fijos, fij)}
        self.reac.update({q: float(-x[n + j] * 1e5) for j, (q, _) in enumerate(self.lig)})
        self.esf = {}
        for (cl, a, b, *_), (idx, L, c, s, T, kl, q) in zip(self.el, datos):
            if cl == 'biela':
                e = [x for x in self.el if x[1] == a and x[2] == b][0]
                n = float((e[6] / L * T @ u[idx])[0]); self.esf[a + b] = lambda x, n=n: (n, 0.0, 0.0)
                self.esf[a + b].L = L; continue
            fl, qt, qn = q; p = kl @ (T @ u[idx]) - fl   # acciones de los nudos sobre el origen de la barra
            # Convenio de clase: en la sección que limita la parte del origen, N a tracción,
            # V positivo hacia la normal (arriba) y Mf antihorario.
            def ley(x, p=p, qt=qt, qn=qn):
                return (float(-p[0] - qt*x), float(-p[1] - qn*x), float(-p[2] + p[1]*x + qn*x*x/2))
            ley.L = L; self.esf[a + b] = ley
        return self


def muestras(m, tramos, n=8):
    out = {}
    for t in tramos:
        L = m.esf[t].L
        out[t] = [[L*i/n, *m.esf[t](L*i/n)] for i in range(n + 1)]
    return out


def ej1984():
    m = Marco()
    for k, x, y in [('A', 0, 0), ('C', 4, 0), ('B', 8, 0), ('D', 0, 4), ('F', 8, 4), ('E', 4, 8)]: m.nudo(k, x, y)
    m.viga('A', 'C'); m.viga('C', 'B', qy=-20)
    m.biela('C', 'E'); m.biela('D', 'E'); m.biela('E', 'F')
    m.carga('B', 0, -30); m.apoyo('A'); m.apoyo('D'); m.apoyo('F'); m.resolver()
    r, e = m.reac, m.esf
    inc = {'Ax': r['Ax'], 'Ay': r['Ay'], 'Dx': r['Dx'], 'Dy': r['Dy'], 'Fx': r['Fx'], 'Fy': r['Fy'],
           'T': e['CE'](0)[0], 'N_DE': e['DE'](0)[0], 'N_EF': e['EF'](0)[0]}
    return dict(incognitas=inc, cargas={'q': 20*4, 'P': 30}, esfuerzos=muestras(m, ['AC', 'CB']))


def ej2023():
    m = Marco()
    for k, x, y in [('A', 0, -7), ('B', 3, -5), ('C', 6, -5), ('D', 9, -3), ('I', 0, 0), ('H', 3, 0), ('G', 6, 0),
                    ('E', 9, 0), ('F', 12, 0), ('J', 3, 3), ('K', 9, 3)]: m.nudo(k, x, y)
    m.viga('A', 'B'); m.viga('B', 'C', qy=-2)
    m.viga('C', 'D', qy=-2 * 3 / math.sqrt(13))          # 2 kN/m en proyección: 6 kN repartidos en 3,61 m
    for a, b in ['DE', 'IH', 'HG', 'GE', 'EF', 'JK', 'IJ', 'HJ', 'JG', 'GK', 'EK', 'KF']: m.biela(a, b)
    m.carga('B', 0, -10); m.apoyo('A'); m.apoyo('I'); m.apoyo('F', x=False); m.resolver()
    r, e = m.reac, m.esf
    inc = {'Ax': r['Ax'], 'Ay': r['Ay'], 'Ix': r['Ix'], 'Iy': r['Iy'], 'Fy': r['Fy'], 'N_DE': e['DE'](0)[0]}
    return dict(incognitas=inc, cargas={'q_BC': 2*3, 'q_CD': 2*3, 'P': 10}, esfuerzos=muestras(m, ['AB', 'BC', 'CD']))


def ej1996():
    m = Marco()
    for k, x, y in [('A', 0, 0), ('C', 3, 4), ('D', 7, 4), ('E', 9.5, 4), ('F', 10, 4), ('B', 7, 0), ('G', 7, 6), ('J', 2, 7.5),
                    ('K', 4.5, 7.5), ('L', 7, 7.5), ('M', 9.5, 7.5), ('H', 4.5, 6.75), ('I', 8.25, 6.75)]: m.nudo(k, x, y)
    for a, b in ['AC', 'CD', 'DE', 'EF']: m.viga(a, b, qy=-2)
    m.viga('B', 'D'); m.viga('D', 'G')
    for a, b in ['JK', 'KL', 'LM', 'JH', 'KH', 'HL', 'HG', 'LG', 'IL', 'IM', 'GI', 'EM']: m.biela(a, b)
    m.carga('J', 0, -10); m.apoyo('A'); m.apoyo('B', x=False); m.resolver()
    r, e = m.reac, m.esf; dg = e['DG'](0)
    inc = {'Ax': r['Ax'], 'Ay': r['Ay'], 'By': r['By'], 'T': e['EM'](0)[0], 'Gx': dg[1], 'Gy': -dg[0],
           **{'N_' + b: e[b](0)[0] for b in ['KL', 'HL', 'HG', 'KH', 'IL', 'LG']}}
    return dict(incognitas=inc, cargas={'q_AC': 2*5, 'q_CF': 2*7, 'P': 10},
                esfuerzos=muestras(m, ['AC', 'CD', 'DE', 'EF', 'BD', 'DG']))


def ej2025():
    # Cable: incógnitas = fuerza vertical en cada tramo (hacia arriba sobre la parte izquierda) y Hc.
    # Filas: equilibrio de B, C y D; bajada de A a D = 4 m; subida de D a E = 4 m.
    M = np.array([[1, -1, 0, 0, 0], [0, 1, -1, 0, 0], [0, 0, 1, -1, 0], [2, 5, 2, 0, -4], [0, 0, 0, -4, -4]], float)
    V = np.linalg.solve(M, [4, 8, 10, 0, 0]); Hc = V[4]; V = V[:4]
    LF = math.sqrt(17) / 2
    m = Marco()
    for k, x, y in [('I', 13, 0), ('E', 13, 4.5), ('F', 15, 5), ('G', 17, 5.5), ('H', 17, 2)]: m.nudo(k, x, y)
    m.viga('I', 'E'); m.viga('E', 'F'); m.viga('F', 'G', qy=-20); m.biela('G', 'H')
    m.carga('E', -Hc, V[3]); m.apoyo('I'); m.apoyo('H'); m.resolver()
    r, e = m.reac, m.esf
    yB = 4.5 - 2*V[0]/Hc; yC = yB - 5*V[1]/Hc
    inc = {'V_A': V[0], 'V_E': -V[3], 'H_c': Hc, 'Ix': r['Ix'], 'Iy': r['Iy'], 'Hy': r['Hy']}
    cable = {t: [math.hypot(Hc, v), math.degrees(math.atan2(abs(v), Hc))] for t, v in zip(['AB', 'BC', 'CD', 'DE'], V)}
    return dict(incognitas={k: float(v) for k, v in inc.items()}, cargas={'q': 20*LF, 'P_1': 4, 'P_2': 8, 'P_3': 10},
                cable=cable, forma={'B': [2, yB], 'C': [7, yC], 'D': [9, 0.5]}, Hx=r['Hx'],
                esfuerzos=muestras(m, ['IE', 'EF', 'FG', 'GH']))


# --- fase 2: barras, bielas, celosías, carritos y tirantes ---
def marco(nudos):
    m = Marco()
    for k, (x, y) in nudos.items(): m.nudo(k, x, y)
    return m


def punta(e, a, b, extremo):
    """Fuerza que la barra ab hace sobre el nudo de su extremo ('a' o 'b'), en ejes x, y."""
    def f(m):
        ley = m.esf[a + b]; d = m.n[b]['p'] - m.n[a]['p']; c, s = d / np.hypot(*d)
        N, V, _ = ley(0) if extremo == 'a' else ley(ley.L)
        # En el origen, la barra tira del nudo con N según t y con V según la normal, y al revés en el otro extremo
        k = 1 if extremo == 'a' else -1
        return (k * (N*c - V*s), k * (N*s + V*c))
    return f(e)


def otras(m, x, a, b, extremo):
    """Unión que solo hace falta por otros caminos: fuerza sobre la barra ab en el nudo x."""
    f = punta(m, a, b, extremo); return {x + 'x': -float(f[0]), x + 'y': -float(f[1])}


def ej1984carrito():
    m = marco({'A': (0, 0), 'B': (3, 0), 'B2': (3, 0), 'C': (7, 0), 'D': (7, 3)})
    m.viga('A', 'B'); m.viga('B', 'C'); m.viga('B2', 'D', qx=2*3/5, qy=-2*4/5)
    m.igual('By', 'B2', 'B', 'y'); m.plano('A', 1, 1); m.apoyo('C'); m.apoyo('D'); m.resolver()
    r = m.reac; m.esf['BD'] = m.esf['B2D']
    return dict(incognitas={k: r[k] for k in ['By', 'Dx', 'Dy', 'R_A', 'Cx', 'Cy']}, cargas={'q': 2*5}, esfuerzos=muestras(m, ['BD', 'AB', 'BC']))


def ej1985():
    m = marco({'A': (0, 0), 'B': (6, 0), 'E': (9, 0), 'D': (0, 4), 'C': (3, 4), 'B2': (6, 0)})
    m.viga('A', 'B'); m.viga('B', 'E'); m.viga('D', 'C'); m.viga('C', 'B2', qx=-2*4/5, qy=-2*3/5)
    m.igual('By', 'B2', 'B', 'y'); m.apoyo('A'); m.apoyo('D'); m.plano('E', -1, math.sqrt(3)); m.resolver()
    r = m.reac; m.esf['CB'] = m.esf['CB2']
    return dict(incognitas={k: r[k] for k in ['Dx', 'By', 'Dy', 'R_E', 'Ax', 'Ay']}, cargas={'q': 2*5}, esfuerzos=muestras(m, ['DC', 'CB', 'AB', 'BE']))


def ej1988():
    m = marco({'A': (0, 0), 'B': (4, 3), 'C': (6, 3), 'D': (8, 3), 'C2': (6, 3), 'F': (6, 6), 'G': (8, 6), 'D2': (8, 3), 'E': (8, 0)})
    m.viga('A', 'B', qy=-6); m.viga('B', 'C'); m.viga('C', 'D'); m.viga('C2', 'F'); m.viga('F', 'G', gb='pieza', qy=-6)
    m.viga('G', 'D2', ga='pilar'); m.viga('D2', 'E'); m.carga('G', -16, 0)
    m.igual('Cy', 'C2', 'C', 'y'); m.igual('Dx', 'D', 'D2', 'x'); m.apoyo('A'); m.apoyo('E'); m.sin_giro('E'); m.resolver()
    r = m.reac; g = punta(m, 'G', 'D2', 'a')   # lo que el pilar hace sobre la pieza, con la carga de G en la pieza
    m.esf.update({'CF': m.esf['C2F'], 'GD': m.esf['GD2'], 'DE': m.esf['D2E']})
    return dict(incognitas={'Gx': g[0], 'Gy': g[1], **{k: r[k] for k in ['Cy', 'Dx', 'Ax', 'Ay', 'Ex', 'Ey', 'M_E']}}, cargas={'q1': 6*5, 'q2': 6*2, 'P': 16},
                esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'CF', 'FG', 'GD', 'DE']))


def ej1984puente():
    m = marco({'A': (0, 40), 'B': (40, 40), 'C': (60, 40), 'C2': (60, 40), 'D': (80, 40), 'E': (100, 40), 'F': (140, 40), 'G': (40, 0), 'H': (100, 0)})
    m.viga('A', 'B'); m.viga('B', 'C'); m.viga('G', 'B'); m.viga('C2', 'D', gb='tramo', qy=-10); m.viga('D', 'E', ga='voladizo'); m.viga('E', 'F'); m.viga('E', 'H')
    m.carga('A', 0, -50); m.carga('F', 0, -50); m.igual('Cy', 'C2', 'C', 'y')
    for k in 'GH': m.apoyo(k); m.sin_giro(k)
    m.resolver(); r = m.reac; d = punta(m, 'D', 'E', 'a'); m.esf['CD'] = m.esf['C2D']
    return dict(incognitas={'Dx': d[0], 'Dy': d[1], **{k: r[k] for k in ['Cy', 'Gx', 'Gy', 'M_G', 'Hx', 'Hy', 'M_H']}}, cargas={'q': 200, 'P': 100},
                esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE', 'EF', 'GB', 'EH']))


def ej2000():
    m = marco({'A': (0, 8), 'B': (3, 8), 'C': (9, 8), 'D': (9 + 5/3, 8 - 4/3), 'E': (14, 4), 'F': (0, 4)})
    m.viga('A', 'B'); m.viga('B', 'C', qy=-3); m.viga('C', 'D'); m.viga('D', 'E'); m.biela('F', 'B')
    m.carga('A', 0, -5); m.momento('D', 4); m.apoyo('F'); m.plano('E', -5, 4); m.sin_giro('E'); m.resolver()
    r = m.reac
    return dict(incognitas={'R_F': -m.esf['FB'](0)[0], 'R_E': r['R_E'], 'M_E': r['M_E']}, cargas={'q': 18, 'P': 5, 'M': 4}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE']))


def ej2002a():
    m = marco({'A': (0, 0), 'B': (1, 3), 'C': (2, 6), 'D': (3, 3), 'E': (4, 0), 'F': (0, 3), 'G': (4, 3)})
    m.viga('A', 'B', gb='abc', qx=5); m.viga('B', 'C', ga='abc', gb='abc', qx=5); m.viga('C', 'D', ga='cde', gb='cde'); m.viga('D', 'E', ga='cde')
    m.viga('F', 'B', gb='h', qy=-30); m.viga('B', 'D', ga='h', gb='h', qy=-30); m.viga('D', 'G', ga='h', qy=-30)
    m.apoyo('A'); m.apoyo('E', x=False); m.resolver(); r = m.reac
    # fuerza sobre la barra horizontal en B y D: la contraria a la suma de lo que ella hace en el nudo
    b = [-(p + q) for p, q in zip(punta(m, 'F', 'B', 'b'), punta(m, 'B', 'D', 'a'))]; d = [-(p + q) for p, q in zip(punta(m, 'B', 'D', 'b'), punta(m, 'D', 'G', 'a'))]
    c = punta(m, 'C', 'D', 'a')
    return dict(incognitas={'Ax': r['Ax'], 'Ay': r['Ay'], 'Ey': r['Ey'], 'Bx': b[0], 'By': b[1], 'Dx': d[0], 'Dy': d[1], 'Cx': c[0], 'Cy': c[1]},
                cargas={'q1': 5*math.sqrt(40), 'q2': 120}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE']))


def ej2002quebrada():
    e = 4 + 1.5/math.tan(math.radians(60))
    m = marco({'A': (0, 0), 'B': (0, 3), 'C': (2, 3), 'D': (4, 3), 'E': (e, 4.5), 'F': (e - 1.5, 4.5), 'G': (e + 1.5, 4.5)})
    m.viga('A', 'B'); m.viga('B', 'C', gb='abc'); m.viga('C', 'D', ga='cd'); m.viga('D', 'E', qx=-2); m.viga('F', 'E'); m.viga('E', 'G')
    m.carga('B', 0, -3); m.carga('F', 0, -2); m.apoyo('A', y=False); m.apoyo('G'); m.sin_giro('G'); m.resolver(); r = m.reac; c = punta(m, 'C', 'D', 'a')
    return dict(incognitas={'Ax': r['Ax'], 'Cx': c[0], 'Cy': c[1], 'Gx': r['Gx'], 'Gy': r['Gy'], 'M_G': r['M_G']}, cargas={'P': 5, 'q': 2*1.5/math.sin(math.radians(60))},
                esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE', 'FE', 'EG']))


def ej2006():
    m = marco({'A': (0, 2), 'B': (0, 6), 'C': (3, 6), 'D': (3, 8), 'E': (3, 4), 'F': (6, 4), 'G': (6, 6), 'H': (6, 2), 'I': (9, 6), 'J': (9, 0)})
    m.viga('A', 'B'); m.viga('B', 'C'); m.viga('D', 'C'); m.viga('C', 'E'); m.viga('E', 'F', qy=-10); m.viga('H', 'F'); m.viga('F', 'G', gb='izq')
    m.viga('G', 'I', ga='der', qy=-5); m.viga('I', 'J'); m.carga('D', 100, 0); m.carga('H', 100, 0); m.apoyo('A'); m.apoyo('J'); m.resolver()
    return dict(incognitas={k: m.reac[k] for k in ['Jx', 'Jy', 'Ax', 'Ay']}, cargas={'P': 200, 'q': 45}, otras=otras(m, 'G', 'G', 'I', 'a'), esfuerzos=muestras(m, ['AB', 'BC', 'DC', 'CE', 'EF', 'HF', 'FG', 'GI', 'IJ']))


def ej2007rotula():
    m = marco({'A': (0, 6), 'B': (2, 6), 'C': (4, 6), 'D': (9, 6), 'E': (12, 6), 'F': (0, 0)})
    m.viga('A', 'B'); m.viga('B', 'C'); m.viga('C', 'D', gb='izq', qy=-2); m.viga('D', 'E', ga='der', qy=-2); m.viga('F', 'C')
    m.carga('B', 0, -10); m.apoyo('A'); m.apoyo('F', y=False); m.apoyo('E', x=False); m.resolver()
    return dict(incognitas={k: m.reac[k] for k in ['Ey', 'Fx', 'Ax', 'Ay']}, cargas={'P': 10, 'q': 2*8}, otras=otras(m, 'D', 'D', 'E', 'a'), esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE', 'FC']))


def ej2007celosia():
    m = marco({'A': (3, 0), 'B': (0, 0), 'C': (6, 8), 'D': (10, 8), 'E': (10, 5), 'F': (14, 5), 'G': (14, 2), 'H': (18, 2), 'I': (18, -1)})
    m.viga('A', 'B'); m.viga('B', 'C', qy=-2)
    for b in 'CD DE CE EF DF FG EG GH FH HI GI'.split(): m.biela(*b)
    h = 10/math.sqrt(2); m.carga('F', -h, -h); m.apoyo('A'); m.apoyo('I'); m.resolver()
    return dict(incognitas={**{k: m.reac[k] for k in ['Ax', 'Ay', 'Ix', 'Iy']}, **{'N_' + b: m.esf[b](0)[0] for b in ['EG', 'DF', 'EF']}}, cargas={'q': 20, 'P': 10}, otras=otras(m, 'C', 'B', 'C', 'b'), esfuerzos=muestras(m, ['AB', 'BC']))


def ej2020():
    m = marco({'A': (0, 0), 'B': (0, 2.5), 'C': (0, 5), 'D': (3, 5), 'E': (3, 7), 'F': (5.5, 8.5), 'G': (5.5, 7), 'H': (8, 7), 'I': (8, 5), 'J': (12, 5), 'K': (12, 0)})
    for a, b in ['AB', 'BC', 'CD', 'HI', 'JK']: m.viga(a, b)
    m.viga('I', 'J', qy=-2)
    for b in ['DE', 'EF', 'EG', 'FG', 'FH', 'GH']: m.biela(*b)
    m.carga('B', 4, 0); m.carga('F', 0, -10)
    for k in 'AK': m.apoyo(k); m.sin_giro(k)
    m.resolver(); r = m.reac; h = punta(m, 'H', 'I', 'a')
    return dict(incognitas={'Hx': h[0], 'Hy': h[1], **{k: r[k] for k in ['Ax', 'Ay', 'M_A', 'Kx', 'Ky', 'M_K']}, **{'N_' + b: m.esf[b](0)[0] for b in ['DE', 'EF', 'EG', 'FG', 'GH']}},
                cargas={'P': 14, 'q': 8}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'HI', 'IJ', 'JK']))


def ejsoporte():
    # Soporte a 60° desde I; H a 5 m y G a 7,5 m. HF es perpendicular al soporte. Paneles de 2,50 m con barras a 30°.
    c, s = 0.5, math.sqrt(3)/2; I = np.array([3.75, 0]); H = I + 5*np.array([c, s]); G = I + 7.5*np.array([c, s]); f = 1.25/s; F = H + f*np.array([-s, c])
    t = 2.5*math.tan(math.radians(30)); E = G + np.array([-2.5, t]); D = F + np.array([-2.5, t]); C = E + np.array([-2.5, t]); B = D + np.array([-2.5, t]); A = B - np.array([0, 2*t])
    m = marco(dict(A=A, B=B, C=C, D=D, E=E, F=F, G=G, H=H, I=I)); m.viga('I', 'H'); m.viga('H', 'G'); m.viga('F', 'H')
    for b in 'AB AD BC BD CD CE DE EF DF EG'.split(): m.biela(*b)
    m.carga('A', 0, -4); m.carga('B', 5, 0); m.apoyo('I'); m.sin_giro('I'); m.resolver()
    return dict(incognitas={**{k: m.reac[k] for k in ['Ix', 'Iy', 'M_I']}, **{'N_' + b: m.esf[b](0)[0] for b in ['EG', 'DF', 'EF', 'AD', 'AB']}}, cargas={'P': 9}, esfuerzos=muestras(m, ['IH', 'HG', 'FH']))


def ej1988arco():
    m = marco({'A': (0, 0), 'B': (3, 0), 'C': (6, 0), 'D': (0, 3), 'E': (3, 3), 'F': (6, 3), 'G': (0, 7), 'H': (3, 7)})
    m.viga('D', 'G'); m.viga('G', 'H', gb='izq', qy=-4); m.viga('H', 'F', ga='der', qx=-3)
    b = 'AB BC AD BE CF DE EF BD CE'.split()
    for x in b: m.biela(*x)
    m.apoyo('A'); m.apoyo('B', x=False); m.resolver(); r = m.reac; d = punta(m, 'D', 'G', 'a'); f = punta(m, 'H', 'F', 'b'); h = punta(m, 'H', 'F', 'a')
    # Dx, Dy y Hx, Hy, sobre DGH; Fx, Fy, sobre HF
    return dict(incognitas={'Ax': r['Ax'], 'Ay': r['Ay'], 'By': r['By'], 'Dx': -d[0], 'Dy': -d[1], 'Fx': -f[0], 'Fy': -f[1], 'Hx': h[0], 'Hy': h[1], **{'N_' + x: m.esf[x](0)[0] for x in b}},
                cargas={'q': 12 + 15}, esfuerzos=muestras(m, ['DG', 'GH', 'HF']))


def ej2022():
    m = marco({'A': (0, 0), 'B': (3, 4), 'C': (7, 4), 'D': (7, 2), 'E': (7, 0), 'F': (9, 4), 'G': (9, 2), 'H': (11, 2)})
    m.viga('A', 'B', qy=-2); m.viga('B', 'C', qy=-1); m.viga('C', 'D'); m.viga('D', 'E'); b = 'CF CG DG FG FH GH'.split()
    for x in b: m.biela(*x)
    m.carga('F', 0, -10); m.carga('H', 0, -20); m.apoyo('A', x=False); m.apoyo('E'); m.resolver()
    return dict(incognitas={**{k: m.reac[k] for k in ['Ex', 'Ay', 'Ey']}, **{'N_' + x: m.esf[x](0)[0] for x in b}}, cargas={'q': 14, 'P': 30}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'DE']))


def ej2024():
    m = marco({'A': (0, 7), 'B': (2, 7), 'C': (8, 7), 'D': (10, 7), 'E': (3, 0), 'F': (8, 0), 'G': (8, 9)})
    m.viga('A', 'B', qy=-5); m.viga('B', 'C'); m.viga('C', 'D'); m.viga('G', 'C'); m.viga('C', 'F'); m.biela('E', 'B')
    m.carga('G', -2, 0); m.apoyo('E'); m.apoyo('F'); m.resolver()
    return dict(incognitas={'R_E': -m.esf['EB'](0)[0], 'Fx': m.reac['Fx'], 'Fy': m.reac['Fy']}, cargas={'q': 10, 'P': 2}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'CF', 'GC', 'EB']))


# --- fase 3: cables cargados y poleas ---
def poligono(xs, cargas, ya, yb, i, yi):
    """Cable con cargas verticales. xs: abscisas de todos los puntos; cargas: las de los puntos intermedios;
    ya, yb: alturas de los extremos; el punto i queda a la altura yi. Se resuelven a la vez las alturas
    y las componentes, con u = 1/H como incógnita auxiliar: la pendiente de cada tramo es -(Va - suma)/H."""
    n = len(xs) - 1; d = np.diff(xs); S = np.concatenate([[0], np.cumsum(cargas)])
    # alturas: y_k = ya - suma_j d_j (a - S_j u), con a = Va/H y u = 1/H
    fila = lambda k: ([-float(d[:k].sum()), float((d[:k] * S[:k]).sum())], None)
    a, u = np.linalg.solve(np.array([fila(i)[0], fila(n)[0]]), [yi - ya, yb - ya])
    H = 1 / u; Va = a * H; V = Va - S; ys = [ya + float(np.dot(fila(k)[0], [a, u])) for k in range(n + 1)]
    return H, V, ys


def tramos(nombres, H, V):
    return {a + b: [math.hypot(H, v), math.degrees(math.atan2(abs(v), H))] for a, b, v in zip(nombres, nombres[1:], V)}


def parabola(L, fa, fb, q):
    """Fórmulas de libro: H = qL²/(2(√fa+√fb)²) y, en cada extremo, V = √(2qHf)."""
    H = q * L**2 / (2 * (math.sqrt(fa) + math.sqrt(fb))**2); return H, math.sqrt(2 * q * H * fa), math.sqrt(2 * q * H * fb)


def celosia(m, barras):
    for b in barras.split(): m.biela(*b)


def ej2024control():
    m = marco(dict(A=(0, 0), B=(0, 4), C=(1, 4), D=(3, 7), E=(5, 4), F=(7, 7))); m.viga('A', 'B'); m.viga('B', 'C'); m.viga('C', 'D'); celosia(m, 'DE EF')
    m.carga('E', 0, -20); m.apoyo('A'); m.sin_giro('A'); m.apoyo('F'); m.resolver()
    return dict(incognitas={**{k: m.reac[k] for k in ['Ax', 'Ay', 'M_A', 'Fx', 'Fy']}, **{'N_' + b: m.esf[b](0)[0] for b in ['DE', 'EF']}}, cargas={'P': 20}, esfuerzos=muestras(m, ['AB', 'BC', 'CD']))


def ejporticopolea():
    m = marco(dict(A=(0, 0), B=(4 * math.cos(math.radians(30)), 2), C=(4 * math.cos(math.radians(30)) + 1, 2 - 2 * math.sin(math.radians(60))), D=(4 * math.cos(math.radians(30)) + 4.5, 2 - 2 * math.sin(math.radians(60)))))
    m.viga('A', 'B'); m.viga('B', 'C', qy=-30); m.viga('C', 'D'); a = math.atan2(math.sqrt(3), 3); m.carga('D', 4 * math.cos(a), 4 * math.sin(a)); m.apoyo('A'); m.sin_giro('A'); m.resolver()
    # apoyo de la polea: equilibra el tirón del cable y el peso
    return dict(incognitas={**{k: m.reac[k] for k in ['Ax', 'Ay', 'M_A']}, 'Ex': 4 * math.cos(a), 'Ey': 4 + 4 * math.sin(a)}, cargas={'q': 60, 'P': 4}, esfuerzos=muestras(m, ['AB', 'BC', 'CD']))


def ejmastil():
    T, r = 10, math.radians
    # nudo B: los dos tramos forman 30° con la horizontal
    a = np.array([[math.cos(r(30)), 0], [math.sin(r(30)), -1]]); TBC, P = np.linalg.solve(a, [T * math.cos(r(30)), -T * math.sin(r(30))])
    F = (-4.5 * math.sin(r(60)), 4 + 4.5 * math.cos(r(60))); m = marco(dict(E=(0, 0), G=(0, 4), A=(0, 13), F=F)); m.viga('E', 'G'); m.viga('G', 'A'); m.viga('F', 'G')
    d = np.array([0 - F[0], 13 - F[1]]); d = d / np.hypot(*d)
    m.carga('F', *(T * d)); m.carga('A', *(-T * d)); m.carga('A', T * math.cos(r(30)), -T * math.sin(r(30))); m.apoyo('E'); m.sin_giro('E'); m.resolver()
    return dict(incognitas={'T_BC': float(TBC), 'P': float(P), 'Cx': float(TBC * math.cos(r(30))), 'Cy': float(TBC * math.sin(r(30))), **{k: m.reac[k] for k in ['Ex', 'Ey', 'M_E']}}, cargas={}, esfuerzos=muestras(m, ['FG', 'GA', 'EG']))


def ej2005():
    H, V, ys = poligono([8, 11, 14, 17], [11, 11], 1, 1, 1, 0)
    m = marco(dict(A=(0, 1), B=(2, 1), C=(4, 1), D=(8, 1), H=(4, 5))); m.viga('A', 'B'); m.viga('B', 'C'); m.viga('C', 'D'); m.viga('H', 'C')
    m.carga('H', 7.5, 0); m.carga('D', H, -V[0]); m.apoyo('A'); m.apoyo('B', x=False); m.resolver()
    return dict(incognitas={**{k: m.reac[k] for k in ['Ax', 'Ay', 'By']}, 'H_c': float(H), 'V_D': float(V[0]), 'V_G': float(-V[-1])}, cargas={'P': 7.5, 'P_1': 11, 'P_2': 11},
                cable=tramos('DEFG', H, V), forma={'F': [14, ys[2]]}, esfuerzos=muestras(m, ['AB', 'BC', 'CD', 'HC']))


def ej2017():
    H, V, ys = poligono([0, 4, 10, 16, 22], [10, 3, 6], 10, 6, 2, 3.5)
    m = marco(dict(A=(0, 10), F=(0, 5), G=(0, 0), H=(-9.6, 5), I=(-12, 5), J=(-6.8, -1), K=(-4, -7)))
    m.viga('A', 'F'); m.viga('F', 'G'); m.viga('I', 'H', qy=-30); m.viga('H', 'F', qy=-30); m.viga('K', 'J', ga='k'); m.viga('J', 'H', gb='barra')
    m.momento('J', 30); m.carga('A', H, -V[0]); m.apoyo('G'); m.apoyo('K'); m.resolver(); h = punta(m, 'J', 'H', 'b')
    return dict(incognitas={**{k: m.reac[k] for k in ['Gx', 'Gy', 'Kx', 'Ky']}, 'H_c': float(H), 'V_A': float(V[0]), 'V_E': float(-V[-1]), 'Hx': -float(h[0]), 'Hy': -float(h[1])}, cargas={'q': 360, 'M': 30, 'P': 19},
                cable=tramos('ABCDE', H, V), forma={'B': [4, ys[1]], 'D': [16, ys[3]]}, esfuerzos=muestras(m, ['IH', 'HF', 'AF', 'FG']))


def ej2000colgada():
    m = marco(dict(F=(7, -7), G=(7, -9), H=(15, -11), I=(15, -7))); m.viga('F', 'G', qy=-2); m.viga('G', 'H', qy=-2); m.viga('H', 'I', qy=-2)
    m.apoyo('F'); m.apoyo('I', x=False); m.resolver(); f, i = m.reac['Fy'], m.reac['Iy']; assert abs(m.reac['Fx']) < 1e-9
    H, V, ys = poligono([0, 7, 15, 25], [f, i], 0, 0, 2, -5); T, b = math.hypot(H, V[-1]), math.radians(60)
    # descenso de A: se busca por tanteo la altura de A que da 35 kN en CD, con C fijo
    t = lambda y: (lambda q: math.hypot(q[0], q[1][-1]))(poligono([0, 7, 15, 25], [f, i], -y, 0, 2, -5)); lo, hi = 0.0, 4.0
    for _ in range(80):
        c = (lo + hi) / 2; lo, hi = (c, hi) if t(c) < 35 else (lo, c)
    return dict(incognitas={'T_BF': f, 'T_CI': i, 'H_c': float(H), 'V_A': float(V[0]), 'V_D': float(-V[-1])}, cargas={'p': 2 * (2 + math.sqrt(68) + 4)}, cable=tramos('ABCD', H, V), forma={'B': [7, ys[1]]},
                polea=[H - T * math.cos(b), -V[-1] + T * math.sin(b)], tension=T * 1000 / (math.pi * 20**2), descenso=lo, esfuerzos=muestras(m, ['FG', 'GH', 'HI']))


def ej2015():
    H, C, D = parabola(35, 2.5, 2.5, 2.5); m = marco(dict(A=(0, 0), B=(6, 0), C=(3, -4))); celosia(m, 'AB BC AC'); m.carga('C', H, -C); m.apoyo('A', x=False); m.apoyo('B'); m.resolver()
    return dict(incognitas={'H_c': H, 'V_C': C, 'V_D': D, **{k: m.reac[k] for k in ['Ay', 'Bx', 'By']}, **{'N_' + b: m.esf[b](0)[0] for b in ['AB', 'BC', 'AC']}}, cargas={'Q': 87.5}, esfuerzos={})


def ej2024celosia():
    H, G, Hv = parabola(15, 0.95, 0.95, 5); h = 2.17; P = {k: (1.25 + 2.5 * i, 0) for i, k in enumerate('AFLMNB')}; P.update({k: (2.5 * i, -h) for i, k in enumerate('CEKPQRD')}); P.update(G=(0, -h - 2.5), H=(15, -h - 2.5))
    m = marco(P); celosia(m, 'AF FL LM MN NB CE EK KP PQ QR RD AC AE EF FK KL LP PM MQ QN NR RB BD CG EG DH RH'); m.carga('G', H, -G); m.carga('H', -H, -Hv); m.apoyo('A'); m.apoyo('B', x=False); m.resolver()
    return dict(incognitas={'H_c': H, 'V_G': G, 'V_H': Hv, **{k: m.reac[k] for k in ['Ax', 'Ay', 'By']}, **{'N_' + b: m.esf[b](0)[0] for b in 'CG EG CE AC AF EF EK'.split()}}, cargas={'Q': 75}, esfuerzos={})


def ejdoscelosias():
    H, F, G = parabola(6, 2, 4, 2); m = marco(dict(A=(0, 0), B=(2, 0), C=(2, 2), D=(4, 2), E=(4, 4), F=(6, 4), G=(12, 6), H=(14, 6), I=(16, 6), K=(18, 6), P=(14, 8), Q=(16, 8), R=(18, 8)))
    celosia(m, 'AB AC BC BD CD CE DE DF EF GH GP HP HQ HI PQ IQ IR IK QR KR'); m.carga('F', H, -F); m.carga('G', -H, -G); m.carga('H', 0, -10)
    m.apoyo('A', x=False); m.apoyo('B'); m.apoyo('R'); m.apoyo('K', y=False); m.resolver()
    return dict(incognitas={'H_c': H, 'V_F': F, 'V_G': G, **{k: m.reac[k] for k in ['Ay', 'Bx', 'By', 'Rx', 'Ry', 'Kx']}, **{'N_' + b: m.esf[b](0)[0] for b in 'GH GP HP PQ HQ HI CE CD BD'.split()}}, cargas={'q': 12, 'P': 10}, x=F / 2, esfuerzos={})


if __name__ == '__main__':
    R = {'1984': ej1984(), '2023': ej2023(), '1996': ej1996(), '2025': ej2025(),
         '1984-carrito': ej1984carrito(), '1985': ej1985(), '1988': ej1988(), '1984-puente': ej1984puente(), '2000': ej2000(), '2002-a': ej2002a(), '2002-quebrada': ej2002quebrada(),
         '2006': ej2006(), '2007-rotula': ej2007rotula(), '2007-celosia': ej2007celosia(), '2020': ej2020(), 'soporte': ejsoporte(), '1988-arco': ej1988arco(), '2022': ej2022(), '2024': ej2024(),
         '2024-control': ej2024control(), 'portico-polea': ejporticopolea(), 'mastil': ejmastil(), '2005': ej2005(), '2017': ej2017(), '2000-colgada': ej2000colgada(), '2015': ej2015(), '2024-celosia': ej2024celosia(), 'dos-celosias': ejdoscelosias()}
    with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), 'referencias.json'), 'w') as f:
        json.dump(R, f, indent=1)
    for k, v in R.items():
        print('\n', k, {a: round(b, 3) + 0.0 for a, b in v['incognitas'].items()}, v['cargas'])
        for t, s in v['esfuerzos'].items(): print('  ', t, *[tuple(round(z, 2) + 0.0 for z in s[i]) for i in (0, -1)])
        if 'cable' in v: print(v['cable'], v['forma'])
