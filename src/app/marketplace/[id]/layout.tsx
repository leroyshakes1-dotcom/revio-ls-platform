import type { Metadata } from 'next';
import { getVehicles } from '@/lib/data';

export async function generateMetadata({ params }: { params: { id: string } }): Promise<Metadata> {
  const vehicles = await getVehicles();
  const vehicle = vehicles.find((v: any) => v.id === params.id);
  if (!vehicle) return { title: 'Vehicle Not Found | Revio Automotive' };
  
  return {
    title: `${vehicle.year} ${vehicle.make} ${vehicle.model} | Revio Automotive`,
    description: `${vehicle.year} ${vehicle.make} ${vehicle.model} — N$ ${vehicle.price?.toLocaleString()} | Deal Score ${vehicle.dealScore}/100 | ${vehicle.mileage?.toLocaleString()} km`,
    openGraph: {
      title: `${vehicle.year} ${vehicle.make} ${vehicle.model}`,
      description: `Certified pre-owned in Namibia. N$ ${vehicle.price?.toLocaleString()}`,
      images: vehicle.heroImage ? [vehicle.heroImage] : [],
    }
  };
}

export default function VehicleDetailLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
