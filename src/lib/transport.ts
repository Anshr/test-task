export function transport(
  dist: number,
  pile: number,
  burn: number,
  cap: number,
): number {
  if (
    !Number.isFinite(dist) ||
    !Number.isFinite(pile) ||
    !Number.isFinite(burn) ||
    !Number.isFinite(cap)
  )
    return 0;
  if (dist < 0 || pile <= 0 || burn < 0 || cap <= 0) return 0;

  if (dist === 0 || burn === 0) return pile;

  let load = pile;
  let remaining = dist;

  while (load > cap && remaining > 0) {
    const trips = Math.ceil(load / cap);
    const fuelPerKm = burn * (2 * trips - 1);
    const advance = (load - (trips - 1) * cap) / fuelPerKm;

    if (advance >= remaining) {
      load -= fuelPerKm * remaining;
      remaining = 0;
    } else {
      load = (trips - 1) * cap;
      remaining -= advance;
    }
  }

  if (remaining > 0) {
    load = Math.min(load, cap) - burn * remaining;
  }

  return Math.max(0, load);
}
