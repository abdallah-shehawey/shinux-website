---
title: 'MISRA C: Coding Rules for Safety-Critical C'
description: >-
  MISRA C makes a language full of undefined behavior predictable enough for
  safety-critical software. The rules worth knowing, with what to avoid and
  what to write instead.
order: 5
tags:
  - systems
draft: false
author: abdallah-shehawey
---
MISRA C (from the Motor Industry Software Reliability Association) is a set of coding guidelines aimed at one goal: making C — a language full of undefined and implementation-defined behavior — predictable and analyzable enough to trust in safety-critical software. It's the de facto standard in automotive (AUTOSAR), medical devices, aerospace, and industrial controllers. MISRA C:2012 is still the most common edition in industry; MISRA C:2023 and MISRA C:2025 are the newer ones.

Rules fall into three severities: **Mandatory** (must never be violated), **Required** (should not be violated), and **Advisory** (recommended). In practice, no real project follows every rule 100% — deviations get documented in a **MISRA Deviation Report**, and that's completely normal.

The rules below are the ones that come up constantly in practice.

## No Implicit Type Conversion

```c
// avoid — silently becomes 44
uint8_t x = 300;

// prefer a type that can hold the value
uint16_t x = 300U;

// when narrowing is really intended, make it visible
uint8_t low = (uint8_t)(x & 0xFFU);
```

An explicit cast makes truncation a deliberate decision instead of a silent accident, and documents intent. It doesn't make a value fit, so the first fix is always the right type.

## Use Fixed-width Integer Types

```c
// avoid — size is compiler-dependent
int x;

// prefer — deterministic size
uint32_t x;
```

Embedded code in particular can't afford `int` meaning something different on a different toolchain.

## Every Variable is Initialized

```c
// avoid
int x;
if (x > 5) { ... }

// prefer
int x = 0;
```

Reading an uninitialized variable is undefined behavior, not "probably zero."

## No Reliance on Undefined Behavior

```c
int x = 10 / 0;    // division by zero
*p = 5;             // NULL pointer dereference
x = i++ + i++;      // multiple unsequenced side effects on i
```

The compiler is free to generate literally anything for these — including code that "works" until an optimization flag changes.

## One Side Effect Per Expression

```c
// avoid
a = i++ + i++;

// prefer
i++;
a = i;
i++;
a += i;
```

## Always Brace Compound Statements

```c
// avoid — z++ isn't actually part of the if
if (x > 0)
    y++;
    z++;

// prefer
if (x > 0)
{
    y++;
}
```

## Every `if` Gets an `else`; Every `switch` Gets a `default`

The rule itself covers `if … else if` chains, which must end with an `else`. Many teams apply it to every `if`:

```c
if (status == OK)
{
    handle_ok();
}
else
{
    /* explicitly handled, even if a no-op */
}
```

```c
switch (state)
{
    case INIT: break;
    case RUN:  break;
    default:   break;   // guards against unexpected values
}
```

## No `goto`

Breaks structured control flow and makes code harder to reason about; allowed only with strong, documented justification.

## No Dynamic Memory Allocation

```c
// avoid
malloc(); free();

// prefer
static uint8_t buffer[128];
```

`malloc`/`free` introduce fragmentation and non-deterministic timing — both unacceptable in hard real-time or safety-critical code. Static allocation is fully predictable.

## No Recursion

```c
// avoid
void func(void) { func(); }
```

Recursion depth isn't statically boundable in the general case, which means unpredictable stack usage — a real risk on a microcontroller with a few KB of stack.

## One Return Statement Per Function

```c
// avoid
if (x) return 1;
return 0;

// prefer
int ret = 0;
if (x)
{
    ret = 1;
}
return ret;
```

A single exit point makes cleanup and reasoning about a function's control flow much simpler.

## Function Prototypes are Mandatory

Every function must be declared (usually in a header) before it's used — no implicit declarations.

## No Magic Numbers

```c
// avoid
if (speed > 120) { ... }

// prefer
#define MAX_SPEED 120U
if (speed > MAX_SPEED) { ... }
```

## Explicit Boolean Expressions

```c
// avoid
if (x) { ... }

// prefer
if (x != 0U) { ... }
```

Makes the comparison's intent explicit instead of relying on implicit truthiness conversion.

## Prefer `const` Wherever Possible

```c
const uint32_t MAX_SIZE = 64U;
```

Protects data from accidental modification and gives the compiler more room to optimize.

## Correct Use of `volatile`

Required for anything the compiler can't assume is stable across reads — hardware registers and variables shared with an ISR:

```c
volatile uint32_t * const GPIO_ODR = (uint32_t *)0x40020014;
```

## Restricted Pointer Arithmetic

```c
// avoid
ptr = ptr + 5;

// prefer
ptr = &array[5];
```

Indexing through the array expresses the same operation with bounds clearly tied to a named array, rather than raw pointer math.

## Header Files Declare, They Don't Define

```c
#ifndef GPIO_H
#define GPIO_H

void GPIO_Init(void);

#endif
```

No function definitions in headers, and always guard against multiple inclusion.

## No Macro Side Effects

```c
// avoid — SQR(a+b) expands to a+b*a+b, not (a+b)*(a+b)
#define SQR(x) x*x

// better, but x is still evaluated twice, so SQR(i++) is undefined behavior
#define SQR(x) ((x) * (x))

// prefer a function
static inline uint32_t sqr(uint32_t x) { return x * x; }
```

## Use the Standard Library Carefully

Some standard functions are restricted or forbidden in safety-critical code — `printf` for timing unpredictability, `strcpy`/`strcat` for buffer-overflow risk. Prefer safer alternatives or custom, bounds-checked equivalents.

## Never Silently Mix Signed and Unsigned Types

```c
// avoid
uint32_t a;
int32_t b;
if (a > b) { ... }

// prefer — a negative b would turn into a huge unsigned number, so test it first
if ((b < 0) || (a > (uint32_t)b)) { ... }
```

## Limit Variable Scope

```c
void func(void)
{
    uint32_t i = 0U;   // scoped to this function only
}
```

## Use Enums Carefully

Don't assume a particular underlying size for an enum, and don't mix enum values with plain integers.

---

MISRA-C isn't about writing more code for its own sake — it's about making C code predictable, reviewable, safe, and maintainable. Internalizing these rules is a real prerequisite for professional embedded work, automotive-industry interviews, and safety-critical firmware design generally.
