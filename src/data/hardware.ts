export const HARDWARE_PLAN = {
  cpuPlan:
    "All physical cores to als-worker; reserve 4 cores for the desk process.",
  ramPlan:
    "~700 GB class node: ~500–550 GB worker, 16 GB desk, 64 GB OS/ZFS, 32 GB GPU headroom.",
  gpuPlan:
    "Seat the NVIDIA card in riser 2 slot 5 for embeddings / classifiers when available.",
};
