export const AIMAINFRAME = {
  hostname: "aimainframe",
  platform: "Cisco HX240c M4 (bare-metal Ubuntu preferred)",
  port: 4317,
  bind: "0.0.0.0",
  roles: [
    {
      title: "Desk slice",
      body: "Next.js ALS research desk on port 4317. Keep ~4 cores and ~16 GB RAM for the UI and API.",
    },
    {
      title: "Worker slice",
      body: "RNA-seq, single-cell, and survival jobs. Export OMP_NUM_THREADS / R_MAX_VSIZE via scripts/als-job.sh.",
    },
    {
      title: "GPU seat",
      body: "NVIDIA card in riser 2 slot 5 for embeddings and classifiers when present.",
    },
  ],
  storage: [
    { name: "Cache SSD", mount: "/scratch", note: "Fast scratch for intermediates" },
    { name: "24-bay SAS", mount: "/data", note: "Mirrored project data" },
    { name: "Dell EMC", mount: "NFS cold", note: "Archive if the array boots" },
  ],
  network: [
    "VIC 2×10G → PowerConnect 5524P data plane",
    "PowerConnect 6248s for desks / storage VLAN",
    "NETGEAR GS724T for CIMC / out-of-band only",
  ],
};
