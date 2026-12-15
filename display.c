#include <stdio.h>
#include <math.h>
#include "circuits.h"

static const char *pfNature(double phi) {
    if (phi > 0) {
        return "lagging";
    }
    if (phi < 0) {
        return "leading";
    }
    return "unity";
}

void displayAC(double V, double f, ACResult a) {
    printf("\nAC fundamentals\n");
    printf("RMS voltage             %.7g V\n", V);
    printf("Peak voltage            %.7g V\n", a.Vm);
    printf("Peak-to-peak voltage    %.7g V\n", a.Vpp);
    printf("Frequency               %.7g Hz\n", f);
    double ms = 1000*a.T;
    printf("Period                  %.7g s", a.T);
    if (isfinite(ms)) {
        printf(" (%.7g ms)\n", ms);
    } else {
        printf(" (milliseconds out of range)\n");
    }
    printf("Angular frequency       %.7g rad/s\n", a.omega);
    printf("Positive half-cycle average  %.7g V\n", a.Vavg);
    printf("Full-cycle average           0 V\n");
    printf("Form factor             %.7g\nPeak factor             %.7g\n", a.formFactor, a.peakFactor);
}

static void powers(double P, double Q, double S) {
    printf("Active P = %.7g W   Reactive Q = %.7g VAR   Apparent S = %.7g VA\n", P, Q, S);
}

void powerTriangle(double P, double Q, double S, double phi) {
    printf("\nPower triangle (not drawn to scale)\n");
    if (Q == 0) {
        printf("  O----------> P = S\n");
    } else if (P == 0) {
        if (Q > 0) {
            printf("  ^ Q (+)\n  | S\n  O\n");
        } else {
            printf("  O\n  | S\n  v Q (-)\n");
        }
    } else if (Q > 0) {
        printf("       /^\n      / |\n   S /  | Q (+)\n    /   |\n   O----+\n     P\n");
    } else {
        printf("     P\n   O----+\n    \\   |\n   S \\  | Q (-)\n      \\ |\n       \\v\n");
    }
    powers(P, Q, S);
    printf("Phase angle = %.7g degrees   PF nature = %s\n", phi*180/PI, pfNature(phi));
}

static void impedance(CircuitResult r) {
    printf("XL = %.7g ohms   XC = %.7g ohms\n", r.XL, r.XC);
    printf("Net X = %.7g ohms   Impedance Z = %.7g ohms\n", r.X, r.Z);
    printf("Power factor = %.7g (%s)\n", r.pf, pfNature(r.phi));
}

void displaySinglePhase(double V, double f, CircuitResult r) {
    printf("\nSingle phase | %.7g V RMS | %.7g Hz\n", V, f);
    impedance(r);
    double Im = sqrt(2)*r.I;
    printf("RMS current = %.7g A   Peak current = ", r.I);
    if (isfinite(Im)) {
        printf("%.7g A\n", Im);
    } else {
        printf("out of range\n");
    }
    if (r.X > 0) {
        printf("Circuit nature = inductive\n");
    } else if (r.X < 0) {
        printf("Circuit nature = capacitive\n");
    } else {
        printf("Circuit nature = resistive\n");
    }
    powerTriangle(r.P, r.Q, r.S, r.phi);
}

void displayThreePhase(int connection, double f, ThreePhaseResult t) {
    printf("\nBalanced three phase | %s | %.7g Hz\n", connection == STAR ? "Star (Y)" : "Delta", f);
    printf("Line RMS voltage = %.7g V   Line RMS current = %.7g A\n", t.Vline, t.Iline);
    printf("\nPer phase\n");
    printf("Phase RMS voltage = %.7g V   Phase RMS current = %.7g A\n", t.Vphase, t.phase.I);
    impedance(t.phase);
    powers(t.phase.P, t.phase.Q, t.phase.S);
    printf("\nThree-phase totals\n");
    powerTriangle(t.Ptotal, t.Qtotal, t.Stotal, t.phase.phi);
}

void displayResonance(double f, ResonanceResult a) {
    printf("\nSeries resonance\nOperating frequency = %.8g Hz\n", f);
    printf("Operating XL = %.7g ohms   XC = %.7g ohms\n", a.XL, a.XC);
    if (a.position < 0) {
        printf("Below resonance\n");
    } else if (a.position > 0) {
        printf("Above resonance\n");
    } else {
        printf("Near resonance\n");
    }
    printf("Near means within 0.1%% of f0. Operating PF may differ from unity.\n");
    printf("\nAt resonance only\nResonant frequency f0 = %.8g Hz\n", a.f0);
    printf("XL0 = %.7g ohms   XC0 = %.7g ohms   Z0 = %.7g ohms\n", a.XL0, a.XC0, a.Z0);
    if (a.currentDefined) {
        printf("I0 = %.7g A   PF0 = %.7g\n", a.I0, a.PF0);
    } else {
        printf("Ideal zero impedance gives no finite steady-state current at resonance.\n");
        printf("Power factor is undefined at resonance.\n");
    }
}
