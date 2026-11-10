import os from "node:os";

export type HardwareProbe = {
  hostname: string;
  expectedHostname: string;
  isAimainframe: boolean;
  cpuCount: number;
  cpuModel: string;
  threads: number;
  memoryBytes: number;
  memoryFreeBytes: number;
  memoryGb: number;
  deskCpus: number;
  workerCpus: number;
  deskMemoryGb: number;
  workerMemoryGb: number;
  gpu: { present: boolean; name: string | null; memoryMb: number | null };
  bind: string;
  port: number;
};

function nodeName() {
  return process.env.ALS_NODE_NAME?.trim() || os.hostname();
}

export function probeHardware(): HardwareProbe {
  const list = os.cpus();
  const threads = list.length || 1;
  const physicalGuess = Math.max(1, Math.ceil(threads / 2));
  const deskCpus = Math.min(4, Math.max(1, threads - 1));
  const workerCpus = Math.max(1, physicalGuess - Math.min(1, deskCpus));
  const memoryBytes = os.totalmem();
  const memoryGb = Math.round(memoryBytes / 1024 ** 3);
  const host = nodeName();
  return {
    hostname: host,
    expectedHostname: "aimainframe",
    isAimainframe: host.toLowerCase().includes("aimainframe"),
    cpuCount: physicalGuess,
    cpuModel: list[0]?.model ?? "unknown",
    threads,
    memoryBytes,
    memoryFreeBytes: os.freemem(),
    memoryGb,
    deskCpus,
    workerCpus,
    deskMemoryGb: Math.min(16, Math.max(2, memoryGb - 2)),
    workerMemoryGb: Math.max(2, memoryGb - 112),
    gpu: { present: false, name: null, memoryMb: null },
    bind: process.env.HOSTNAME || "0.0.0.0",
    port: Number(process.env.PORT || 4317),
  };
}
