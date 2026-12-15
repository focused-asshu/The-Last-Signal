#include <stdio.h>
#include "../circuits.h"

// Raw native reference values for comparison with the browser's public API.
int main(void) {
    ACResult ac = calculateAC(230, 50);
    CircuitResult r = calculateCircuit(100, 50, 20, 0, 0);
    CircuitResult rl = calculateCircuit(100, 50, 30, .127323954, 0);
    CircuitResult rc = calculateCircuit(100, 50, 30, 0, .000079577472);
    ThreePhaseResult y = calculateThreePhase(400, 50, 20, 0, 0, STAR);
    ThreePhaseResult d = calculateThreePhase(400, 50, 20, 0, 0, DELTA);
    ResonanceResult res = calculateResonance(100, 50, 10, .1, .0001);
    ResonanceResult ideal = calculateResonance(100, 50, 0, .1, .0001);
    if (!(ac.valid && r.valid && rl.valid && rc.valid && y.valid && d.valid &&
          res.valid && ideal.valid && !ideal.currentDefined)) return 1;
    printf("[%.17g,%.17g,%.17g,%.17g,%.17g,%.17g,%.17g,%.17g,%.17g,"
           "%.17g,%.17g,%.17g,%.17g,%.17g,%.17g,null,null]",
           ac.Vm, ac.T, r.I, r.P, rl.Z, rl.I, rl.pf, rl.P, rl.Q,
           rc.I, rc.pf, rc.Q, y.Ptotal, d.Ptotal, res.f0);
}
