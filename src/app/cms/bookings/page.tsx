"use client";

import React, { useEffect, useState } from "react";
import { cmsBookings } from "@/lib/cms-client";
import { Calendar, Search, Filter, Phone, Mail, Clock, CheckCircle2, XCircle, Car, MapPin, MessageSquare } from "lucide-react";
const fmtDate = (d: string) => new Date(d).toLocaleString('en-NA', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });

export default function BookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("all");

  useEffect(() => {
    fetchBookings();
  }, []);

  async function fetchBookings() {
    setLoading(true);
    try {
      const result = await cmsBookings.list();
      setBookings(Array.isArray(result.data) ? result.data : []);
      if (result.error) console.error("Error loading bookings:", result.error);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  }

  const handleUpdateStatus = async (id: string, status: string) => {
    const result = await cmsBookings.update(id, { status });
    if (result.error) {
      alert("Error updating booking status: " + result.error);
      return;
    }
    setBookings(bookings.map(b => b.id === id ? { ...b, status } : b));
  };

  const handleAddNotes = async (id: string, notes: string) => {
    const result = await cmsBookings.update(id, { admin_notes: notes });
    if (result.error) {
      alert("Error saving notes: " + result.error);
      return;
    }
    setBookings(bookings.map(b => b.id === id ? { ...b, admin_notes: notes } : b));
  };

  const filteredBookings = bookings.filter(b => {
    const matchesSearch = (b.customer_name || '').toLowerCase().includes(search.toLowerCase()) || 
                          (b.phone || '').includes(search) ||
                          (b.email || '').toLowerCase().includes(search.toLowerCase());
    const matchesStatus = filterStatus === "all" || b.status === filterStatus;
    return matchesSearch && matchesStatus;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-revio-orange" /> Bookings Management
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Manage test drives, inspections, and consultations.</p>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            placeholder="Search by customer name, vehicle, email, or phone..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 sm:py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-sm sm:text-xs text-white focus:outline-none focus:border-revio-orange"
          />
        </div>
        <div className="relative w-full sm:w-48">
          <Filter className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 sm:py-2 bg-[#2E3440] border border-[#4C566A] rounded-xl text-sm sm:text-xs text-white focus:outline-none focus:border-revio-orange appearance-none font-medium cursor-pointer"
          >
            <option value="all">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="confirmed">Confirmed</option>
            <option value="completed">Completed</option>
            <option value="declined">Declined</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="p-8 text-center text-zinc-400">Loading bookings...</div>
      ) : filteredBookings.length === 0 ? (
        <div className="p-8 text-center text-zinc-400 bg-[#2E3440] rounded-xl border border-[#4C566A]">
          No bookings found matching your criteria.
        </div>
      ) : (
        <div className="grid gap-4">
          {filteredBookings.map((booking) => (
            <div key={booking.id} className="bg-[#2E3440] border border-[#4C566A] rounded-xl p-4 sm:p-5 flex flex-col md:flex-row gap-4 sm:items-start justify-between">
              <div className="space-y-3 flex-1">
                <div className="flex items-center gap-2">
                  <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider ${
                    booking.status === 'pending' ? 'bg-amber-500/10 text-amber-500 border border-amber-500/20' :
                    booking.status === 'confirmed' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20' :
                    booking.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' :
                    'bg-red-500/10 text-red-400 border border-red-500/20'
                  }`}>
                    {booking.status || 'pending'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-[#3B4252] text-zinc-300 text-[10px] font-bold uppercase border border-[#4C566A]">
                    {booking.type || 'Booking'}
                  </span>
                  <span className="text-[10px] text-zinc-500 font-medium">
                    {booking.created_at ? fmtDate(booking.created_at) : ''}
                  </span>
                </div>

                <div>
                  <h3 className="text-base font-bold text-white">{booking.customer_name || 'Unknown'}</h3>
                  
                  {/* Selected Vehicle Banner */}
                  {(booking.vehicle_title || booking.vehicle_id) && (
                    <div className="mt-1.5 flex items-center gap-1.5 text-xs text-revio-orange font-bold">
                      <Car className="w-3.5 h-3.5 flex-shrink-0" />
                      <span>{booking.vehicle_title || `Vehicle ID: ${booking.vehicle_id}`}</span>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mt-1.5">
                    {booking.phone && (
                      <div className="flex items-center gap-2">
                        <a href={`tel:${booking.phone}`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white">
                          <Phone className="w-3 h-3" /> {booking.phone}
                        </a>
                        <a
                          href={`https://wa.me/${(booking.phone || '').replace(/[^0-9]/g, '')}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-bold flex items-center gap-1 hover:bg-emerald-500/20"
                        >
                          <MessageSquare className="w-3 h-3" /> WhatsApp
                        </a>
                      </div>
                    )}
                    {booking.email && (
                      <a href={`mailto:${booking.email}`} className="flex items-center gap-1.5 text-xs text-zinc-400 hover:text-white">
                        <Mail className="w-3 h-3" /> {booking.email}
                      </a>
                    )}
                    {(booking.preferred_date || booking.requested_date) && (
                      <span className="flex items-center gap-1.5 text-xs text-zinc-300 font-bold">
                        <Clock className="w-3 h-3 text-revio-orange" /> Requested: {booking.preferred_date || booking.requested_date}
                      </span>
                    )}
                    {booking.preferred_location && (
                      <span className="flex items-center gap-1.5 text-xs text-zinc-400">
                        <MapPin className="w-3 h-3 text-zinc-500" /> {booking.preferred_location}
                      </span>
                    )}
                  </div>
                </div>

                {booking.notes && (
                  <div className="p-3 rounded-lg bg-[#3B4252] border border-[#4C566A] text-xs text-zinc-300">
                    <span className="font-bold text-zinc-400 block mb-1">Customer Notes:</span>
                    {booking.notes}
                  </div>
                )}
                
                <div className="mt-2">
                   <label className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1 block">Admin Notes</label>
                   <textarea 
                     className="w-full bg-[#1A1F29] border border-[#4C566A] rounded-lg p-2 text-xs text-zinc-300 focus:outline-none focus:border-revio-orange resize-none"
                     rows={2}
                     placeholder="Add private staff notes here..."
                     defaultValue={booking.admin_notes || ''}
                     onBlur={(e) => {
                       if (e.target.value !== booking.admin_notes) {
                         handleAddNotes(booking.id, e.target.value);
                       }
                     }}
                   />
                </div>
              </div>

              <div className="w-full md:w-36 flex flex-col sm:flex-row md:flex-col gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-[#4C566A]/60">
                <select
                  value={booking.status || 'pending'}
                  onChange={(e) => handleUpdateStatus(booking.id, e.target.value)}
                  className="w-full px-3 py-2.5 sm:py-2 bg-[#3B4252] border border-[#4C566A] rounded-xl text-xs font-bold text-white focus:outline-none focus:border-revio-orange cursor-pointer"
                >
                  <option value="pending">Pending</option>
                  <option value="confirmed">Confirmed</option>
                  <option value="completed">Completed</option>
                  <option value="declined">Declined</option>
                </select>
                
                {booking.status === 'pending' && (
                  <button 
                    onClick={() => handleUpdateStatus(booking.id, 'confirmed')}
                    className="w-full flex items-center justify-center gap-1.5 py-2.5 sm:py-2 bg-blue-500/15 text-blue-400 hover:bg-blue-500/25 rounded-xl text-xs font-bold transition-colors border border-blue-500/30 active:scale-[0.98]"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" /> Confirm
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
