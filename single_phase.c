#include <math.h>
#include "circuits.h"

static int validSupply(double V, double f) {
    return isfinite(V) && V > 0 && isfinite(f) && f > 0;
}

ACResult calculateAC(double V, double f) {
    ACResult a = {0};
    if (!validSupply(V, f)) {
        return a;
    }

    a.Vm = sqrt(2)*V;
    a.Vpp = 2*a.Vm;
    a.T = 1/f;
    a.omega = 2*PI*f;
    a.Vavg = a.Vpp/PI;  /* Positive half-cycle. Full-cycle average is zero. */
    if (!isfinite(a.Vpp) || !isfinite(a.T) || !isfinite(a.omega) || a.Vavg == 0) {
        return a;
    }
    a.formFactor = V/a.Vavg;
    a.peakFactor = a.Vm/V;
    a.valid = 1;
    return a;
}

CircuitResult calculateCircuit(double V, double f, double R, double L, double C) {
    CircuitResult r = {0};
    double omega, d;

    if (!validSupply(V, f) || !isfinite(R) || !isfinite(L) || !isfinite(C)
        || R < 0 || L < 0 || C < 0) {
        return r;
    }

    omega = 2*PI*f;
    r.XL = omega*L;
    if (!isfinite(omega) || !isfinite(r.XL)) {
        return r;
    }
    if (C > 0) {
        d = omega*C;
        if (d == 0 || !isfinite(d)) {
            return r;
        }
        r.XC = 1/d;
        if (!isfinite(r.XC)) {
            return r;
        }
    }

    r.X = r.XL-r.XC;
    /* Ignore cancellation within 1 part in 10^12 of the larger reactance. */
    if (fabs(r.X) <= 1e-12*fmax(r.XL, r.XC)) {
        r.X = 0;
    }
    r.Z = hypot(R, r.X);  /* sqrt(R*R + X*X) without squaring tiny values */
    if (r.Z == 0 || !isfinite(r.Z)) {
        return r;
    }

    r.I = V/r.Z;
    r.phi = atan2(r.X, R);
    r.pf = cos(r.phi);
    if (R == 0) {
        r.pf = 0;  /* Exact for a purely reactive load */
    }
    r.S = V*r.I;
    if (!isfinite(r.I) || !isfinite(r.S) || r.I == 0) {
        return r;
    }
    r.P = r.S*r.pf;
    r.Q = r.S*sin(r.phi);
    r.valid = 1;
    return r;
}

ResonanceResult calculateResonance(double V, double f, double R, double L, double C) {
    ResonanceResult a = {0};
    double omega, d, d0, period;

    if (!validSupply(V, f) || !isfinite(R) || !isfinite(L) || !isfinite(C)
        || R < 0 || L <= 0 || C <= 0) {
        return a;
    }

    period = 2*PI*(sqrt(L)*sqrt(C));
    if (period == 0 || !isfinite(period)) {
        return a;
    }
    a.f0 = 1/period;
    a.omega0 = 2*PI*a.f0;
    omega = 2*PI*f;
    d = omega*C;
    d0 = a.omega0*C;
    if (d == 0 || d0 == 0 || !isfinite(d) || !isfinite(d0)) {
        return a;
    }
    a.XL0 = a.omega0*L;
    a.XC0 = 1/d0;
    a.Z0 = R;
    a.XL = omega*L;
    a.XC = 1/d;
    if (!isfinite(a.XL0) || !isfinite(a.XC0) || !isfinite(a.XL) || !isfinite(a.XC)) {
        return a;
    }

    if (R > 0) {
        a.I0 = V/R;
        if (!isfinite(a.I0) || a.I0 == 0) {
            return a;
        }
        a.PF0 = 1;
        a.currentDefined = 1;
    }

    /* Within 0.1% of f0 the position stays zero. */
    if (f < a.f0*0.999) {
        a.position = -1;
    } else if (f > a.f0*1.001) {
        a.position = 1;
    }
    a.valid = 1;
    return a;
}
