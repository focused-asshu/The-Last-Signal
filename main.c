#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <ctype.h>
#include <errno.h>
#include "circuits.h"

/* Read one number per line. Reject extra text and overlong tokens. */
static int readNumber(const char *prompt, double *value) {
    char word[64], *end;
    int ch, extra;
    while (1) {
        printf("%s", prompt);
        fflush(stdout);
        if (scanf("%63s", word) != 1) {
            return 0;
        }
        extra = 0;
        while ((ch = getchar()) != '\n' && ch != EOF) {
            if (!isspace(ch)) {
                extra = 1;
            }
        }
        errno = 0;
        *value = strtod(word, &end);
        if (!extra && *end == '\0' && errno != ERANGE && isfinite(*value)) {
            return 1;
        }
        printf("Enter one finite number within range.\n");
    }
}

static int choice(int max) {
    double n;
    while (readNumber("Enter your choice: ", &n)) {
        if (n >= 0 && n <= max && n == floor(n)) {
            return (int)n;
        }
        printf("Choose a whole number from 0 to %d.\n", max);
    }
    return 0;
}

static int quantity(const char *prompt, double *x, int allowZero) {
    while (readNumber(prompt, x)) {
        if (*x > 0 || (allowZero && *x == 0)) {
            return 1;
        }
        printf("%s\n", allowZero ? "Enter zero or a positive value." : "Enter a positive value.");
    }
    return 0;
}

static int convertComponents(double *L, double *C) {
    double henries = *L/1000.0;
    double farads = *C/1000000.0;
    if (*L > 0 && henries == 0) {
        printf("Inductance is too small to convert from mH to H.\n");
        return 0;
    }
    if (*C > 0 && farads == 0) {
        printf("Capacitance is too small to convert from uF to F.\n");
        return 0;
    }
    *L = henries;
    *C = farads;
    return 1;
}

static void fundamentals(void) {
    double V, f;
    if (!quantity("RMS voltage (V): ", &V, 0) || !quantity("Frequency (Hz): ", &f, 0)) {
        return;
    }
    ACResult a = calculateAC(V, f);
    if (a.valid) {
        displayAC(V, f, a);
    } else {
        printf("AC values outside calculation range.\n");
    }
}

static int wantPlot(void) {
    printf("\n1. Show waveforms\n0. Back to main menu\n");
    return choice(1);
}

static void singlePhase(void) {
    double V, f, R = 0, L = 0, C = 0;
    printf("\n1. Pure Resistive Circuit\n2. Pure Inductive Circuit\n");
    printf("3. Pure Capacitive Circuit\n4. Series RL Circuit\n");
    printf("5. Series RC Circuit\n6. Series RLC Circuit\n0. Back\n");
    int n = choice(6);
    if (!n || !quantity("RMS voltage (V): ", &V, 0) || !quantity("Frequency (Hz): ", &f, 0)) {
        return;
    }
    if ((n == 1 || n >= 4) && !quantity("Resistance (ohms): ", &R, 0)) {
        return;
    }
    if ((n == 2 || n == 4 || n == 6) && !quantity("Inductance (mH): ", &L, 0)) {
        return;
    }
    if ((n == 3 || n == 5 || n == 6) && !quantity("Capacitance (uF): ", &C, 0)) {
        return;
    }
    if (!convertComponents(&L, &C)) {
        return;
    }
    CircuitResult r = calculateCircuit(V, f, R, L, C);
    if (!r.valid) {
        printf("Invalid circuit. Check impedance and numerical range.\n");
        return;
    }
    displaySinglePhase(V, f, r);
    if (wantPlot()) {
        plotSinglePhase(V, r.I, f, r.phi);
    }
}

static void threePhase(void) {
    double Vline, f, R, L, C;
    printf("\n1. Star (Y)\n2. Delta\n0. Back\n");
    int connection = choice(2);
    if (!connection || !quantity("Line RMS voltage (V): ", &Vline, 0)
        || !quantity("Frequency (Hz): ", &f, 0)) {
        return;
    }
    printf("Enter per-phase values. Use zero for absent components.\n");
    do {
        if (!quantity("Resistance (ohms): ", &R, 1)
            || !quantity("Inductance (mH): ", &L, 1)
            || !quantity("Capacitance (uF): ", &C, 1)) {
            return;
        }
        if (R == 0 && L == 0 && C == 0) {
            printf("At least one component must be positive. Re-enter the load.\n");
        }
    } while (R == 0 && L == 0 && C == 0);

    if (!convertComponents(&L, &C)) {
        return;
    }
    ThreePhaseResult t = calculateThreePhase(Vline, f, R, L, C, connection);
    if (!t.valid || !t.phase.valid) {
        printf("Invalid load. Check for zero impedance or values outside calculation range.\n");
        return;
    }
    displayThreePhase(connection, f, t);
    if (wantPlot()) {
        if (connection == STAR) {
            printf("\nStar line-to-neutral voltages (RN, YN, BN)\n");
        } else {
            printf("\nDelta winding voltages (RY, YB, BR)\n");
        }
        plotThreePhase(t.Vphase, f);
    }
}

static void resonance(void) {
    double V, f, R, L, C;
    if (!quantity("RMS voltage (V): ", &V, 0)
        || !quantity("Operating frequency (Hz): ", &f, 0)
        || !quantity("Resistance (ohms): ", &R, 1)
        || !quantity("Inductance (mH): ", &L, 0)
        || !quantity("Capacitance (uF): ", &C, 0)) {
        return;
    }
    if (!convertComponents(&L, &C)) {
        return;
    }
    ResonanceResult a = calculateResonance(V, f, R, L, C);
    if (a.valid) {
        displayResonance(f, a);
    } else {
        printf("Resonance values outside calculation range.\n");
    }
}

static void waveforms(void) {
    double V, I, f, angle;
    printf("\n1. Single Phase Voltage and Current\n2. Balanced Three Phase Voltages\n0. Back\n");
    int n = choice(2);
    if (n == 1) {
        if (!quantity("RMS voltage (V): ", &V, 0) || !quantity("RMS current (A): ", &I, 0)
            || !quantity("Frequency (Hz): ", &f, 0)) {
            return;
        }
        while (readNumber("Phase angle (degrees, positive for lag): ", &angle)) {
            if (angle >= -90 && angle <= 90) {
                plotSinglePhase(V, I, f, angle*PI/180);
                return;
            }
            printf("Enter an angle from -90 to +90 degrees.\n");
        }
    } else if (n == 2 && quantity("Phase RMS voltage (V): ", &V, 0)
               && quantity("Frequency (Hz): ", &f, 0)) {
        plotThreePhase(V, f);
    }
}

int main(void) {
    while (1) {
        printf("\n==========================================\n");
        printf("           AC CIRCUIT ANALYZER\n       Basic Electronics Technology\n");
        printf("==========================================\n\n");
        printf("1. AC Fundamentals\n2. Single Phase Circuit Analysis\n");
        printf("3. Three Phase Circuit Analysis\n4. Series Resonance\n");
        printf("5. Waveform Visualisation\n0. Exit\n\n");
        switch (choice(5)) {
            case 1: fundamentals(); break;
            case 2: singlePhase(); break;
            case 3: threePhase(); break;
            case 4: resonance(); break;
            case 5: waveforms(); break;
            case 0: printf("\nGoodbye.\n"); return 0;
        }
        if (feof(stdin) || ferror(stdin)) {
            printf("\n");
            return 0;
        }
    }
}
