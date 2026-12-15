#include "../circuits.h"

#define EXPORT(name) __attribute__((export_name(#name)))
// Each module instance holds its own last results. Read synchronously after success.
static ACResult ac;
static CircuitResult load;
static ThreePhaseResult three;
static ResonanceResult res;

EXPORT(runAC) int runAC(double v, double f) {
    ac = calculateAC(v, f);
    return ac.valid;
}

EXPORT(runSingle) int runSingle(double v, double f, double r, double l, double c) {
    load = calculateCircuit(v, f, r, l, c);
    return load.valid;
}

EXPORT(runThree) int runThree(double v, double f, double r, double l, double c, int connection) {
    three = calculateThreePhase(v, f, r, l, c, connection);
    load = three.phase;
    return three.valid && load.valid;
}

EXPORT(runResonance) int runResonance(double v, double f, double r, double l, double c) {
    res = calculateResonance(v, f, r, l, c);
    return res.valid;
}

#define FIELD(result, name) EXPORT(name) double get_##name(void) { return result.name; }
FIELD(ac, Vm)
FIELD(ac, Vpp)
FIELD(ac, T)
FIELD(ac, omega)
FIELD(ac, Vavg)
FIELD(ac, formFactor)
FIELD(ac, peakFactor)

FIELD(load, XL)
FIELD(load, XC)
FIELD(load, X)
FIELD(load, Z)
FIELD(load, I)
FIELD(load, phi)
FIELD(load, pf)
FIELD(load, P)
FIELD(load, Q)
FIELD(load, S)

FIELD(three, Vline)
FIELD(three, Vphase)
FIELD(three, Iline)
FIELD(three, Ptotal)
FIELD(three, Qtotal)
FIELD(three, Stotal)

FIELD(res, f0)
FIELD(res, omega0)
FIELD(res, XL0)
FIELD(res, XC0)
FIELD(res, Z0)
FIELD(res, I0)
FIELD(res, PF0)
FIELD(res, currentDefined)
FIELD(res, position)
EXPORT(operatingXL) double operatingXL(void) { return res.XL; }
EXPORT(operatingXC) double operatingXC(void) { return res.XC; }
