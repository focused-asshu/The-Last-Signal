#include <stdio.h>
#include <math.h>
#include "circuits.h"

static int closeEnough(double actual, double expected) {
    return isfinite(actual) && fabs(actual-expected) <= 1e-7*fmax(1, fabs(expected));
}

static int report(const char *name, int ok) {
    printf("%s %s\n", ok ? "PASS" : "FAIL", name);
    return !ok;
}

static int checkPower(CircuitResult r, double R) {
    return r.valid && closeEnough(r.S*r.S, r.P*r.P+r.Q*r.Q)
        && closeEnough(r.P, r.I*r.I*R)
        && closeEnough(r.Q, r.I*r.I*(r.XL-r.XC));
}

static int testLoad(const char *name, double R, double L, double C,
                    double XL, double XC, double Z, double I, double degrees,
                    double pf, double P, double Q, double S) {
    CircuitResult r = calculateCircuit(100, 50, R, L, C);
    double angle = r.phi*180/PI;
    int ok = r.valid && closeEnough(r.XL, XL) && closeEnough(r.XC, XC)
        && closeEnough(r.X, XL-XC) && closeEnough(r.Z, Z) && closeEnough(r.I, I)
        && fabs(angle-degrees) < 0.0005 && closeEnough(r.pf, pf)
        && closeEnough(r.P, P) && closeEnough(r.Q, Q) && closeEnough(r.S, S);

    printf("%s XL XC X Z I deg pf P Q S\n", name);
    printf("expected %g %g %g %g %g %g %g %g %g %g\n",
           XL, XC, XL-XC, Z, I, degrees, pf, P, Q, S);
    printf("actual %.9g %.9g %.9g %.9g %.9g %.9g %.9g %.9g %.9g %.9g\n",
           r.XL, r.XC, r.X, r.Z, r.I, angle, r.pf, r.P, r.Q, r.S);
    return report(name, ok) + report("power identities", checkPower(r, R));
}

static int testResonance(double f, double R, int position, double XL, double XC) {
    ResonanceResult a = calculateResonance(100, f, R, 0.1, 0.0001);
    int ok = a.valid && fabs(a.f0-50.329) < 0.0005
        && closeEnough(a.omega0, 316.227766)
        && fabs(a.XL0-31.623) < 0.0005 && fabs(a.XC0-31.623) < 0.0005
        && a.Z0 == R && a.position == position
        && closeEnough(a.XL, XL) && closeEnough(a.XC, XC);
    printf("f=%g f0=%.6f omega0=%.6f XL0=%.6f XC0=%.6f Z0=%g ",
           f, a.f0, a.omega0, a.XL0, a.XC0, a.Z0);
    printf("XL=%.6f XC=%.6f position=%d ", a.XL, a.XC, a.position);
    if (R > 0) {
        ok = ok && a.currentDefined && a.I0 == 10 && a.PF0 == 1;
        printf("I0=%g PF0=%g\n", a.I0, a.PF0);
    } else {
        ok = ok && !a.currentDefined;
        printf("I0 and PF0 defined=%d\n", a.currentDefined);
    }
    return report("resonance", ok);
}

static int testThree(const char *name, int connection, double R, double L, double C,
                     double Vphase, double Iphase, double Iline, double P, double Q, double S) {
    ThreePhaseResult t = calculateThreePhase(400, 50, R, L, C, connection);
    int ok = t.valid && t.Vline == 400 && closeEnough(t.Vphase, Vphase)
        && closeEnough(t.phase.I, Iphase) && closeEnough(t.Iline, Iline)
        && closeEnough(t.Ptotal, P) && closeEnough(t.Qtotal, Q) && closeEnough(t.Stotal, S);
    int powers = checkPower(t.phase, R) && closeEnough(t.Ptotal, 3*t.phase.P)
        && closeEnough(t.Qtotal, 3*t.phase.Q) && closeEnough(t.Stotal, 3*t.phase.S);

    printf("%s Vphase Iphase Iline Ptotal Qtotal Stotal\n", name);
    printf("expected %.9g %.9g %.9g %g %g %g\n", Vphase, Iphase, Iline, P, Q, S);
    printf("actual %.9g %.9g %.9g %.9g %.9g %.9g\n",
           t.Vphase, t.phase.I, t.Iline, t.Ptotal, t.Qtotal, t.Stotal);
    return report(name, ok) + report("phase and total power identities", powers);
}

static int testInvalid(void) {
    double bad[][5] = {
        {100,0,1,1,1}, {100,-1,1,1,1}, {0,50,1,1,1}, {-1,50,1,1,1},
        {100,50,-1,1,1}, {100,50,1,-1,1}, {100,50,1,1,-1},
        {NAN,50,1,1,1}, {100,INFINITY,1,1,1}, {100,50,NAN,1,1},
        {100,50,1,INFINITY,1}, {100,50,1,1,NAN}, {100,50,0,0,0}
    };
    int failures = 0;
    for (int i = 0; i < 13; i++) {
        double V = bad[i][0], f = bad[i][1], R = bad[i][2], L = bad[i][3], C = bad[i][4];
        int ok = !calculateCircuit(V,f,R,L,C).valid
            && !calculateThreePhase(V,f,R,L,C,STAR).valid
            && !calculateResonance(V,f,R,L,C).valid;
        if (i < 4 || i == 7 || i == 8) {
            ok = ok && !calculateAC(V,f).valid;
        }
        printf("V=%g f=%g R=%g L=%g C=%g ", V,f,R,L,C);
        failures += report("rejected", ok);
    }
    failures += report("invalid connection", !calculateThreePhase(400,50,20,0,0,3).valid);
    failures += report("missing L or C", !calculateResonance(100,50,10,0,1).valid
                       && !calculateResonance(100,50,10,1,0).valid);
    return failures;
}

int main(void) {
    double L = 0.127323954, C = 0.000079577472;
    double f0 = 1/(2*PI*sqrt(0.1*0.0001));
    ACResult a = calculateAC(230, 50);
    int failures = 0;

    printf("Vm Vpp T omega Vavg formFactor peakFactor\n");
    printf("expected 325.269 650.538 0.020 314.159 207.073 1.11072 1.41421\n");
    printf("actual %.6f %.6f %g %.6f %.6f %.7f %.7f\n",
           a.Vm, a.Vpp, a.T, a.omega, a.Vavg, a.formFactor, a.peakFactor);
    failures += report("AC", a.valid && fabs(a.Vm-325.269)<0.0005
        && fabs(a.Vpp-650.538)<0.0005 && closeEnough(a.T,0.020)
        && fabs(a.omega-314.159)<0.0005 && fabs(a.Vavg-207.073)<0.0005
        && fabs(a.formFactor-1.11072)<0.000005 && fabs(a.peakFactor-1.41421)<0.000005);

    failures += testLoad("R",20,0,0, 0,0,20,5,0,1,500,0,500);
    failures += testLoad("L",0,0.063661977,0, 20,0,20,5,90,0,0,500,500);
    failures += testLoad("C",0,0,0.000159154943, 0,20,20,5,-90,0,0,-500,500);
    failures += testLoad("RL",30,L,0, 40,0,50,2,53.130,0.6,120,160,200);
    failures += testLoad("RC",30,0,C, 0,40,50,2,-53.130,0.6,120,-160,200);
    failures += testLoad("RLC",30,0.190985932,0.000159154943, 60,20,50,2,53.130,0.6,120,160,200);

    failures += testResonance(40,10,-1,25.132741,39.788736);
    failures += testResonance(50.329,10,0,31.622643,31.622910);
    failures += testResonance(60,10,1,37.699112,26.525824);
    failures += testResonance(f0,0,0,31.622777,31.622777);
    failures += testThree("star R",STAR,20,0,0, 230.940108,11.5470054,11.5470054,8000,0,8000);
    failures += testThree("delta R",DELTA,20,0,0, 400,20,34.6410162,24000,0,24000);
    failures += testThree("star RL",STAR,30,L,0, 230.940108,4.61880215,4.61880215,1920,2560,3200);
    failures += testThree("delta RC",DELTA,30,0,C, 400,8,13.8564065,5760,-7680,9600);

    failures += testInvalid();
    failures += report("ideal LC rejected", !calculateCircuit(100,f0,0,0.1,0.0001).valid
        && !calculateThreePhase(400,f0,0,0.1,0.0001,DELTA).valid);
    failures += testLoad("small R",1e-15,0,0, 0,0,1e-15,1e17,0,1,1e19,0,1e19);
    printf("Failures = %d\n", failures);
    return failures != 0;
}
