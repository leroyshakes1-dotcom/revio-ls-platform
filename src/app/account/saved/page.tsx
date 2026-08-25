"use client";

import React, { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Heart, Trash2, ArrowRight, Car } from "lucide-react";

export default function SavedVehiclesPage() {
    const router = useRouter();
    const [saved, setSaved] = useState<any[]>([]);
    const [vehicles, setVehicles] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function load() {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) { router.push("/login"); return; }
            const { data: sv } = await supabase.from("saved_vehicles").select("*").eq("user_id", user.id);
            if (sv && sv.length > 0) {
                setSaved(sv);
                const ids = sv.map((s: any) => s.vehicle_id);
                let loadedVehs: any[] = [];
                try {
                    const { data: vehs } = await supabase.from("vehicles").select("*").in("id", ids);
                    if (vehs) loadedVehs = vehs;
                } catch {}

                // Merge with mock vehicles or local custom vehicles if missing from remote DB
                const missingIds = ids.filter((id: string) => !loadedVehs.some(v => v.id === id));
                if (missingIds.length > 0) {
                    const { MOCK_VEHICLES } = await import("@/data/vehicles");
                    const mockMatches = MOCK_VEHICLES.filter(m => missingIds.includes(m.id)).map(m => ({
                        ...m,
                        hero_image: m.heroImage,
                        price: m.price
                    }));
                    loadedVehs = [...loadedVehs, ...mockMatches];
                }
                setVehicles(loadedVehs);
            }
            setLoading(false);
        }
        load();
    }, [router]);

    const removeSaved = async (vehicleId: string) => {
        const { data: { user } } = await supabase.auth.getUser();
        if (!user) return;
        await supabase.from("saved_vehicles").delete().eq("user_id", user.id).eq("vehicle_id", vehicleId);
        setVehicles(prev => prev.filter(v => v.id !== vehicleId));
        setSaved(prev => prev.filter(s => s.vehicle_id !== vehicleId));
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center"><div className="w-8 h-8 border-2 border-revio-orange border-t-transparent rounded-full animate-spin" /></div>;

    return (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-2xl font-black text-white flex items-center gap-2"><Heart className="w-6 h-6 text-red-500" /> Saved Vehicles</h1>
                    <p className="text-zinc-400 text-sm">{vehicles.length} saved</p>
                </div>
                <Link href="/account" className="text-sm text-orange-400 hover:underline">← Back to Account</Link>
            </div>

            {vehicles.length === 0 ? (
                <div className="py-16 text-center bg-surface-card border border-surface-border rounded-3xl">
                    <Car className="w-12 h-12 text-zinc-700 mx-auto mb-3" />
                    <p className="text-zinc-500 font-bold">No saved vehicles yet</p>
                    <Link href="/marketplace" className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-revio-orange hover:underline">
                        Browse Marketplace <ArrowRight className="w-4 h-4" />
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {vehicles.map((v) => (
                        <div key={v.id} className="bg-surface-card border border-surface-border rounded-2xl overflow-hidden group">
                            {v.hero_image && <img src={v.hero_image} alt={v.title} className="w-full h-40 object-cover" />}
                            <div className="p-4">
                                <p className="font-bold text-white text-sm">{v.title}</p>
                                <p className="text-xs text-zinc-500 mt-0.5">{v.make} · {v.year} · {v.mileage?.toLocaleString()} km</p>
                                <p className="text-orange-400 font-bold text-sm mt-2">N$ {Number(v.price || 0).toLocaleString()}</p>
                                <div className="flex justify-between mt-3">
                                    <Link href={`/marketplace/${v.id}`} className="text-xs text-blue-400 hover:underline font-medium">View Details →</Link>
                                    <button onClick={() => removeSaved(v.id)} className="text-xs text-red-500 hover:text-red-400 flex items-center gap-1"><Trash2 className="w-3 h-3" /> Remove</button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
