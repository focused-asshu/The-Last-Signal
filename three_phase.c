#include <math.h>
#include "circuits.h"

ThreePhaseResult calculateThreePhase(double Vline, double f, double R,
                                     double L, double C, int connection) {
    ThreePhaseResult t = {0};
    double root3 = sqrt(3);

    if (connection != STAR && connection != DELTA) {
        return t;
    }
    t.Vline = Vline;
    if (connection == STAR) {
        t.Vphase = Vline/root3;
    } else {
        t.Vphase = Vline;
    }

    t.phase = calculateCircuit(t.Vphase, f, R, L, C);
    if (!t.phase.valid) {
        return t;
    }
    t.Iline = t.phase.I;
    if (connection == DELTA) {
        t.Iline = root3*t.phase.I;
    }
    t.Stotal = root3*Vline*t.Iline;
    if (!isfinite(t.Stotal)) {
        return t;
    }
    t.Ptotal = t.Stotal*t.phase.pf;
    t.Qtotal = t.Stotal*sin(t.phase.phi);
    t.valid = 1;
    return t;
}
