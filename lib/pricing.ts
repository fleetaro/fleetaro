/**
 * Fleetaro pricing engine
 * price = base_fare + (per_km * distance_km) + (per_kg * weight_kg for cargo)
 */

export type VehicleType = 'bike' | 'keke' | 'car' | 'bus' | 'van' | 'truck';

export interface RateConfig {
  base_fare: number;
  per_km: number;
  per_kg?: number;
}

export const RATES: Record<VehicleType, RateConfig> = {
  bike: { base_fare: 150, per_km: 80, per_kg: 20 },
  keke: { base_fare: 200, per_km: 100, per_kg: 30 },
  car: { base_fare: 300, per_km: 120, per_kg: 40 },
  bus: { base_fare: 500, per_km: 150, per_kg: 50 },
  van: { base_fare: 400, per_km: 130, per_kg: 45 },
  truck: { base_fare: 800, per_km: 200, per_kg: 50 },
};

export const COMMISSION = {
  ride: 0.15,
  cargo: 0.08,
};

export interface PriceInput {
  type: 'ride' | 'cargo';
  vehicleType: VehicleType;
  distanceKm: number;
  weightKg?: number;
}

export interface PriceResult {
  baseFare: number;
  distanceCharge: number;
  weightCharge: number;
  subtotal: number;
  commission: number;
  driverEarnings: number;
  total: number;
  currency: 'NGN';
}

export function calculatePrice(input: PriceInput): PriceResult {
  const rates = RATES[input.vehicleType];
  if (!rates) throw new Error(`Unknown vehicle type: ${input.vehicleType}`);
  const baseFare = rates.base_fare;
  const distanceCharge = Math.round(rates.per_km * Math.max(0, input.distanceKm));
  const weightCharge =
    input.type === 'cargo' && input.weightKg && rates.per_kg
      ? Math.round(rates.per_kg * Math.max(0, input.weightKg))
      : 0;
  const subtotal = baseFare + distanceCharge + weightCharge;
  const commissionRate = input.type === 'ride' ? COMMISSION.ride : COMMISSION.cargo;
  const commission = Math.round(subtotal * commissionRate);
  const driverEarnings = subtotal - commission;
  return {
    baseFare,
    distanceCharge,
    weightCharge,
    subtotal,
    commission,
    driverEarnings,
    total: subtotal,
    currency: 'NGN',
  };
}

export function haversineDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 100) / 100;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

export async function getDistanceKm(
  pickupLat: number,
  pickupLng: number,
  dropLat: number,
  dropLng: number
): Promise<number> {
  try {
    const url = `https://router.project-osrm.org/route/v1/driving/${pickupLng},${pickupLat};${dropLng},${dropLat}?overview=false`;
    const res = await fetch(url, { next: { revalidate: 0 } });
    if (!res.ok) throw new Error('OSRM failed');
    const data = await res.json();
    if (data.code === 'Ok' && data.routes?.[0]?.distance) {
      return Math.round((data.routes[0].distance / 1000) * 100) / 100;
    }
    throw new Error('No route');
  } catch {
    return haversineDistance(pickupLat, pickupLng, dropLat, dropLng);
  }
}

export function estimateEtaMinutes(distanceKm: number): number {
  const avgSpeedKmh = 25;
  return Math.max(5, Math.round((distanceKm / avgSpeedKmh) * 60));
}
