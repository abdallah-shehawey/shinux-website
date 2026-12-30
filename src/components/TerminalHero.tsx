"use client";

import { useEffect, useState, type ReactNode } from "react";
import { prefersReducedMotion } from "@/lib/motion";

type TerminalStep = {
  command: string;
  output: string;
  render?: () => ReactNode;
};

const TYPE_SPEED_MS = 45;
const PAUSE_BEFORE_OUTPUT_MS = 350;

/** How many commands are kept on screen. More than fit: the oldest one is cut by the
 *  top edge, like the history of any terminal that has been open for a while. */
const HISTORY = 5;

// Long outputs need more reading time than short ones.
function holdMsFor(step: TerminalStep) {
  return 1300 + step.output.length * 12;
}

function terminalSteps(authorName: string): TerminalStep[] {
  return [
    {
      command: "whoami",
      output: `${authorName} — Embedded Software Engineer & PCB Designer @ NiroTronix\nLinux enthusiast · Open-source tinkerer · Always building something`,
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
      output: "● shehawey.service — Embedded Software Engineer & PCB Designer @ NiroTronix\nActive: active (running) · Building · Learning · Debugging",
      render: () => (
        <span>
          <span className="text-accent">●</span> shehawey.service — Embedded Software Engineer &amp; PCB Designer @ NiroTronix{"\n"}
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

/**
 * A terminal session that keeps going: a command is typed, its answer is printed, and
 * what was there before scrolls up. The box never changes size, and the last line is
 * always at the bottom of it.
 */
export default function TerminalHero({ authorName }: { authorName: string }) {
  const steps = terminalSteps(authorName);

  // Opens on a full screen, not on an empty prompt: that is what the server sends, so
  // the first paint has something to read in it. `at` counts commands without wrapping
  // around, which keeps each one's key its own while it moves up.
  const [at, setAt] = useState(steps.length + HISTORY - 1);
  // What has been typed of the next command, or null while nothing is.
  const [typed, setTyped] = useState<string | null>(null);

  useEffect(() => {
    // It never stops moving on its own, so for anyone who asked their system
    // for less motion the session simply stays as it opened.
    if (prefersReducedMotion()) return;

    const script = terminalSteps(authorName);
    let cancelled = false;
    const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

    async function run() {
      for (let i = script.length + HISTORY - 1; ; i++) {
        await wait(holdMsFor(script[i % script.length]));
        const next = script[(i + 1) % script.length].command;
        for (let c = 1; c <= next.length; c++) {
          if (cancelled) return;
          setTyped(next.slice(0, c));
          await wait(TYPE_SPEED_MS);
        }
        await wait(PAUSE_BEFORE_OUTPUT_MS);
        if (cancelled) return;
        setAt(i + 1);
        setTyped(null);
      }
    }

    void run();
    return () => {
      cancelled = true;
    };
  }, [authorName]);

  const session = Array.from({ length: HISTORY }, (_, i) => at - HISTORY + 1 + i);

  return (
    // Hidden from screen readers: read aloud it is half-typed commands, and the
    // whoami card right below says the same thing in sentences.
    <div
      aria-hidden="true"
      dir="ltr"
      className="terminal flex h-72 w-full flex-col overflow-hidden rounded-[var(--radius)] bg-card font-mono text-xs sm:text-[0.8125rem] lg:h-full lg:min-h-80"
    >
      <div className="flex items-center gap-1.5 border-b border-border px-3.5 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-[#ff5f56]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#ffbd2e]" />
        <span className="h-2.5 w-2.5 rounded-full bg-[#27c93f]" />
        <span className="ms-2 text-xs text-muted">bash</span>
      </div>
      <div className="terminal-screen relative flex-1 overflow-hidden">
        <div className="absolute inset-x-0 bottom-0 space-y-3 p-4 leading-relaxed">
          {session.map((n) => {
            const step = steps[n % steps.length];
            return (
              <div key={n}>
                <Prompt>{step.command}</Prompt>
                <div className="whitespace-pre-wrap text-muted">
                  {step.render ? step.render() : step.output}
                </div>
              </div>
            );
          })}
          <Prompt>
            {typed}
            <span className="caret">█</span>
          </Prompt>
        </div>
      </div>
    </div>
  );
}

function Prompt({ children }: { children: ReactNode }) {
  return (
    <p>
      <span className="text-muted">$</span> <span className="text-accent">{children}</span>
    </p>
  );
}
