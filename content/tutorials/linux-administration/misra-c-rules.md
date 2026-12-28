---
title: 'MISRA C Guidelines: Detailed Cheat Sheet'
description: >-
  The MISRA C rules that come up most in embedded and safety-critical code,
  with short examples of what to avoid, what to write instead, and the reason
  behind each one.
order: 902
tags:
  - linux
draft: false
author: abdallah-shehawey
---
> **Target audience:** Embedded Systems & Safety-Critical Software Developers
> **Language:** C (especially Bare‑Metal / MCU development)

---

## What is MISRA C?

**MISRA-C (Motor Industry Software Reliability Association)** is a set of coding guidelines designed to:

- Improve **code safety and reliability**

- Avoid **undefined / unspecified / implementation-defined behavior** in C

- Make code **predictable and analyzable**

- Reduce runtime failures in **embedded and safety‑critical systems**


MISRA-C is widely used in:

- Automotive (AUTOSAR)

- Medical devices

- Aerospace

- Industrial controllers


---

## Common MISRA C Versions

- MISRA-C:2004

- MISRA-C:2012 (most used in industry)

- MISRA-C:2023

- MISRA-C:2025 (latest)


---

## Core MISRA C Rules (Most Famous & Practical)

---

### No Implicit Type Conversion

❌ Not recommended:

```c
uint8_t x = 300;   /* silently becomes 44 */
```

✅ Recommended:

```c
uint16_t x = 300U;                    /* a type that can hold the value */
uint8_t low = (uint8_t)(x & 0xFFU);   /* narrowed on purpose, and visibly */
```

**Reason:**

- Prevent overflow

- Prevent hidden truncation

- Make programmer intent explicit


---

### Use Fixed-width Integer Types

❌ Not recommended:

```c
int x;
```

✅ Recommended:

```c
uint32_t x;
```

**Reason:**

- `int` size is compiler-dependent

- Embedded systems require deterministic size


---

### All Variables Must be Initialized

❌

```c
int x;
if (x > 5)
```

✅

```c
int x = 0;
```

**Reason:**

- Uninitialized variables cause undefined behavior


---

### No Use of Undefined Behavior

Examples of forbidden behavior:

```c
int x = 10 / 0;        // division by zero
*p = 5;                // NULL pointer dereference
x = i++ + i++;         // multiple side effects
```

**Reason:**

- Compiler may generate unpredictable code


---

### Avoid Multiple Side Effects in One Expression

❌

```c
a = i++ + i++;
```

✅

```c
i++;
a = i;
i++;
a += i;
```

---

### Always Use Braces `{}`

❌

```c
if (x > 0)
    y++;
    z++;
```

✅

```c
if (x > 0)
{
    y++;
}
```

**Reason:**

- Prevent logical errors


---

### Every `if` Must Have an `else` (Recommended)

```c
if (status == OK)
{
    handle_ok();
}
else
{
    /* explicitly handled */
}
```

The MISRA rule itself covers `if … else if` chains, which must end with an `else`. Many teams apply it to every `if`.

---

### Every `switch` Must Have a `default`

```c
switch (state)
{
    case INIT:
        break;

    case RUN:
        break;

    default:
        break;
}
```

**Reason:**

- Protect against unexpected values


---

### No `goto` Statement

❌

```c
goto error;
```

**Reason:**

- Breaks control flow readability


(Allowed only with strong justification)

---

### No Dynamic Memory Allocation

❌

```c
malloc();
free();
```

✅

```c
static uint8_t buffer[128];
```

**Reason:**

- Fragmentation

- Non-deterministic timing


---

### No Recursion

❌

```c
void func(void)
{
    func();
}
```

**Reason:**

- Stack overflow risk

- No predictability


---

### One Return Statement Per Function

❌

```c
if (x) return 1;
return 0;
```

✅

```c
int ret = 0;

if (x)
{
    ret = 1;
}

return ret;
```

---

### Function Prototypes are Mandatory

❌

```c
func();
```

✅

```c
void func(void);
```

---

### No Magic Numbers

❌

```c
if (speed > 120)
```

✅

```c
#define MAX_SPEED 120U

if (speed > MAX_SPEED)
```

---

### Explicit Boolean Expressions

❌

```c
if (x)
```

✅

```c
if (x != 0U)
```

**Reason:**

- Improves readability

- Avoids implicit conversions


---

### Use `const` Whenever Possible

```c
const uint32_t MAX_SIZE = 64U;
```

**Reason:**

- Protect data from modification

- Enables compiler optimizations


---

### Proper Use of `volatile`

Used for:

- Hardware registers

- ISR-shared variables


```c
volatile uint32_t * const GPIO_ODR = (uint32_t *)0x40020014;
```

---

### Pointer Arithmetic is Restricted

❌

```c
ptr = ptr + 5;
```

✅

```c
ptr = &array[5];
```

---

### No Implicit Function Declarations

All functions must be declared before use.

---

### Header Files Rules

- Header files contain **declarations only**

- No function definitions

- Use include guards


```c
#ifndef GPIO_H
#define GPIO_H

void GPIO_Init(void);

#endif
```

---

### Avoid Macro Side Effects

❌

```c
#define SQR(x) x*x
```

✅

```c
#define SQR(x) ((x) * (x))
```

The parentheses fix the precedence, but the macro still evaluates `x` twice, so `SQR(i++)` is undefined behavior. A function has no such problem:

```c
static inline uint32_t sqr(uint32_t x)
{
    return x * x;
}
```

---

### Use Standard Library Carefully

Some standard library functions are restricted or forbidden:

- printf (timing issues)

- strcpy / strcat (buffer overflow)


Preferred safer alternatives or custom drivers.

---

### No Mixing Signed and Unsigned Types

❌

```c
uint32_t a;
int32_t b;
if (a > b)
```

✅

```c
/* A negative b would become a huge unsigned number, so test it first */
if ((b < 0) || (a > (uint32_t)b))
```

---

### Limit Scope of Variables

```c
void func(void)
{
    uint32_t i = 0U;   // local, limited scope
}
```

---

### Use Enumerations Carefully

- Do not assume enum size

- Do not mix enums with integers


---

## Rule Classification

|Type|Meaning|
|---|---|
|Mandatory|Must never be violated|
|Required|Should not be violated|
|Advisory|Recommended|

---

## Important Industry Note

✔ No real project follows MISRA 100%
✔ Violations must be documented using:

> **MISRA Deviation Report**

This is completely normal in industry.

---

## Final Summary

MISRA-C is not about making code longer.

It is about making code:

- Predictable

- Reviewable

- Safe

- Maintainable


If you master MISRA-C, you are ready for:

- Professional Embedded projects

- Automotive interviews

- Safety-critical firmware design


---

**Author target:** Embedded Systems Engineers
