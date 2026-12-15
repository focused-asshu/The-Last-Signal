#include <stdio.h>
#include <math.h>
#include <string.h>
#include "circuits.h"

#define COLS 61
#define ROWS 21
#define MID (ROWS/2)

/* Axes are added only when printing, so only samples can overlap. */
static void mark(char graph[ROWS][COLS], int col, double y, char symbol) {
    int row = MID - (int)round(MID*y);
    if (row >= 0 && row < ROWS && col >= 0 && col < COLS) {
        if (graph[row][col] == 0) {
            graph[row][col] = symbol;
        } else {
            graph[row][col] = '*';
        }
    }
}

static void printGraph(char graph[ROWS][COLS], double f, double T) {
    printf("Frequency = %.7g Hz   Period = %.7g s\n", f, T);
    printf("Normalised amplitude\n");
    for (int row = 0; row < ROWS; row++) {
        if (row == 0) {
            printf("+1 |");
        } else if (row == MID) {
            printf(" 0 +");
        } else if (row == ROWS-1) {
            printf("-1 |");
        } else {
            printf("   |");
        }
        for (int col = 0; col < COLS; col++) {
            char point = graph[row][col];
            if (point == 0) {
                point = row == MID ? '-' : ' ';
            }
            putchar(point);
        }
        putchar('\n');
    }
    printf("    |                             |                             |\n");
    char middle[24];
    snprintf(middle, sizeof middle, "%.6g", T/2);
    int width = 30 + (int)strlen(middle)/2;
    printf("    0%*s%*.6g  time (s)\n", width, middle, COLS-1-width, T);
    printf("* = overlapping samples\n");
}

void plotSinglePhase(double V, double I, double f, double phi) {
    char graph[ROWS][COLS] = {0};
    double v[COLS], i[COLS];
    double Vm = sqrt(2)*V, Im = sqrt(2)*I;
    double T = 1/f, omega = 2*PI*f;
    if (!isfinite(Vm) || !isfinite(Im) || !isfinite(omega) || !isfinite(T*COLS)) {
        printf("Waveform outside numerical range.\n");
        return;
    }

    for (int col = 0; col < COLS; col++) {
        double t = T*col/(COLS-1);
        v[col] = Vm*sin(omega*t);
        i[col] = Im*sin(omega*t-phi);
        mark(graph, col, v[col]/Vm, 'V');
        mark(graph, col, i[col]/Im, 'I');
    }
    printf("\nSingle-phase waveforms | angle = %.7g degrees\n", phi*180/PI);
    printf("V = voltage (%.7g V RMS, %.7g V peak)\n", V, Vm);
    printf("I = current (%.7g A RMS, %.7g A peak)\n", I, Im);
    printf("Independent scales show phase only. Amplitudes cannot be compared.\n");
    printGraph(graph, f, T);
}

void plotThreePhase(double Vphase, double f) {
    char graph[ROWS][COLS] = {0};
    double vR[COLS], vY[COLS], vB[COLS];
    double Vm = sqrt(2)*Vphase;
    double T = 1/f, omega = 2*PI*f;
    if (!isfinite(Vm) || !isfinite(omega) || !isfinite(T*COLS)) {
        printf("Waveform outside numerical range.\n");
        return;
    }

    for (int col = 0; col < COLS; col++) {
        double t = T*col/(COLS-1);
        vR[col] = Vm*sin(omega*t);
        vY[col] = Vm*sin(omega*t-2*PI/3);
        vB[col] = Vm*sin(omega*t-4*PI/3);
        mark(graph, col, vR[col]/Vm, 'R');
        mark(graph, col, vY[col]/Vm, 'Y');
        mark(graph, col, vB[col]/Vm, 'B');
    }
    printf("\nBalanced phase-voltage waveforms\n");
    printf("R = first   Y = second   B = third   (120 degrees apart)\n");
    printf("Per phase: %.7g V RMS, %.7g V peak\n", Vphase, Vm);
    printGraph(graph, f, T);
}
