import { NextResponse } from 'next/server';

const CITIES = {
  Bhavnagar: { petrol: 96.18, diesel: 91.92, cng: 76.25, lpg: 810 },
  Ahmedabad: { petrol: 94.49, diesel: 90.17, cng: 75.75, lpg: 810 },
  Surat: { petrol: 94.38, diesel: 90.06, cng: 75.50, lpg: 810 },
  Rajkot: { petrol: 94.26, diesel: 89.95, cng: 76.10, lpg: 810 },
  Vadodara: { petrol: 94.14, diesel: 89.82, cng: 75.60, lpg: 810 },
  Mumbai: { petrol: 103.50, diesel: 90.03, cng: 77.00, lpg: 802.50 },
  Delhi: { petrol: 94.77, diesel: 87.67, cng: 75.09, lpg: 803 },
  Kolkata: { petrol: 105.01, diesel: 91.82, cng: 85.00, lpg: 829 },
  Bengaluru: { petrol: 102.92, diesel: 88.99, cng: 84.50, lpg: 805.50 },
  Jaipur: { petrol: 104.72, diesel: 90.21, cng: 86.20, lpg: 806.50 }
};

export async function GET(req) {
  const city = new URL(req.url).searchParams.get('city') || 'Bhavnagar';
  const rates = CITIES[city] || CITIES.Bhavnagar;
  return NextResponse.json({ city, ...rates, updated: new Date().toLocaleDateString('en-IN') + ' • 06:00 AM IST' });
}
