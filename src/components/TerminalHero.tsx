"use client";

import { useEffect, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type TerminalStep = {
  command: string;
  output: string;
  render?: () => ReactNode;
};

const TYPE_SPEED_MS = 45;
const ERASE_SPEED_MS = 25;
const PAUSE_BEFORE_OUTPUT_MS = 350;
const PAUSE_BEFORE_ERASE_MS = 300;
const PAUSE_BEFORE_NEXT_MS = 500;

// Long outputs need more reading time than short ones.
function holdMsFor(step: TerminalStep) {
  return 1300 + step.output.length * 12;
}

function terminalSteps(authorName: string): TerminalStep[] {
  return [
    {
      command: "whoami",
      output: `${authorName} — Embedded Software Engineer & PCB Designer\nLinux enthusiast · Open-source tinkerer · Always building something`,
    },
    {
      command: "uname -a",
      output: "shinux · Embedded/Linux · x86_64\nKernel: curiosity-driven · Uptime: still learning",
    },
    {
      command: "cat /proc/shehawey/status",
      output: "Role: Embedded SW Engineer & PCB Designer @ NiroTronix · State: R (running)\nFocus: Firmware · PCB Design · Embedded Linux",
      render: () => (
        <span>
          Role: Embedded SW Engineer &amp; PCB Designer @ NiroTronix · State: <span className="text-accent">R (running)</span>{"\n"}
          Focus: Firmware · PCB Design · Embedded Linux
        </span>
      ),
    },
    {
      command: "systemctl status shehawey",
      output: "● shehawey.service — Embedded Software Engineer & PCB Designer\nActive: active (running) · Building · Learning · Debugging",
      render: () => (
        <span>
          <span className="text-accent">●</span> shehawey.service — Embedded Software Engineer &amp; PCB Designer{"\n"}
          Active: <span className="text-accent">active (running)</span> · Building · Learning · Debugging
        </span>
      ),
    },
    {
      command: "cat skills.txt",
      output: "C/C++ · Embedded C · STM32 · AVR · PIC · ESP32\nFreeRTOS · Embedded Linux · KiCad PCB · CAN · LIN · UART · SPI · I2C",
    },
    {
      command: "echo $TOOLCHAIN",
      output: "GCC · GDB · Git · STM32CubeIDE · MPLAB X · KiCad\nLinux · QEMU · Docker · Proteus · MATLAB",
    },
  ];
}

export default function TerminalHero({ authorName }: { authorName: string }) {
  const steps = terminalSteps(authorName);

  // Opens on the first step already answered, not on an empty prompt. That is
  // what the server sends, so the first paint has something to read in it.
  const [stepIndex, setStepIndex] = useState(0);
  const [command, setCommand] = useState(steps[0].command);
  const [showOutput, setShowOutput] = useState(true);

  useEffect(() => {
    // It never stops moving on its own, so for anyone who asked their system
    // for less motion the answered first step simply stays.
    if (prefersReducedMotion()) return;

    const script = terminalSteps(authorName);
    let cancelled = false;
    const wait = (ms: number) =>
      new Promise<void>((resolve) => setTimeout(resolve, ms));

    async function run() {
      let i = 0;
      while (!cancelled) {
        const step = script[i];
        await wait(holdMsFor(step));
        if (cancelled) return;
        setShowOutput(false);

        await wait(PAUSE_BEFORE_ERASE_MS);
        for (let c = step.command.length - 1; c >= 0; c--) {
          if (cancelled) return;
          setCommand(step.command.slice(0, c));
          await wait(ERASE_SPEED_MS);
        }
        await wait(PAUSE_BEFORE_NEXT_MS);
        if (cancelled) return;

        i = (i + 1) % script.length;
        setStepIndex(i);
        const next = script[i].command;
        for (let c = 1; c <= next.length; c++) {
          if (cancelled) return;
          setCommand(next.slice(0, c));
          await wait(TYPE_SPEED_MS);
        }
        await wait(PAUSE_BEFORE_OUTPUT_MS);
        if (cancelled) return;
        setShowOutput(true);
      }
    }

    run();
    return () => {
      cancelled = true;
    };
  }, [authorName]);

  const text = (step: TerminalStep) => (step.render ? step.render() : step.output);

  return (
    // Hidden from screen readers: read aloud it is half-typed commands, and the
    // whoami card right below says the same thing in sentences.
    <div
      aria-hidden="true"
      className="w-full max-w-2xl overflow-hidden rounded-xl border border-border bg-card font-mono text-xs sm:text-sm shadow-lg"
    >
      <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        <span className="ms-2 text-xs text-muted">bash</span>
      </div>
      <div className="px-3 py-3 sm:px-4 sm:py-4">
        <p className="min-h-[1.25rem] text-start" dir="ltr">
          <span className="text-muted">$</span>{" "}
          <span className="text-accent">{command}</span>
          <span className="animate-pulse text-accent motion-reduce:animate-none">█</span>
        </p>
        {/* Grid overlay: all outputs share one cell so the tallest reserves
            the height — the box never jumps while the animation types. */}
        <div className="mt-2 grid">
          {steps.map((step) => (
            <div
              key={step.command}
              className="col-start-1 row-start-1 invisible pointer-events-none select-none text-start whitespace-pre-wrap"
              dir="ltr"
            >
              {text(step)}
            </div>
          ))}
          <div
            className="col-start-1 row-start-1 text-muted text-start whitespace-pre-wrap"
            dir="ltr"
          >
            {showOutput && text(steps[stepIndex])}
          </div>
        </div>
      </div>
    </div>
  );
}
