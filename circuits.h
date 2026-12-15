#ifndef CIRCUITS_H
#define CIRCUITS_H

#define PI 3.14159265358979323846
#define STAR 1
#define DELTA 2

typedef struct {
    double Vm, Vpp, T, omega;
    double Vavg, formFactor, peakFactor;
    int valid;
} ACResult;

typedef struct {
    double XL, XC, X, Z;
    double I, phi, pf;  /* phi in radians, positive for lagging current */
    double P, Q, S;
    int valid;
} CircuitResult;

typedef struct {
    double f0, omega0, XL0, XC0, Z0, I0, PF0;
    double XL, XC;  /* At the operating frequency */
    int position;   /* -1 below, 0 near, 1 above resonance */
    int currentDefined;  /* Applies to both I0 and PF0 */
    int valid;
} ResonanceResult;

typedef struct {
    double Vline, Vphase, Iline;
    CircuitResult phase;  /* phase.I is the phase current */
    double Ptotal, Qtotal, Stotal;
    int valid;
} ThreePhaseResult;

/* Use RMS voltages and SI units. Check valid before reading results. */
ACResult calculateAC(double V, double f);
CircuitResult calculateCircuit(double V, double f, double R, double L, double C);
ResonanceResult calculateResonance(double V, double f, double R, double L, double C);
ThreePhaseResult calculateThreePhase(double Vline, double f, double R,
                                     double L, double C, int connection);

void displayAC(double V, double f, ACResult a);
void displaySinglePhase(double V, double f, CircuitResult r);
void displayThreePhase(int connection, double f, ThreePhaseResult t);
void displayResonance(double f, ResonanceResult a);
void powerTriangle(double P, double Q, double S, double phi);
void plotSinglePhase(double V, double I, double f, double phi);
void plotThreePhase(double Vphase, double f);

#endif
