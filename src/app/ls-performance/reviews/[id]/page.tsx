"use client";

import React, { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Flame, ArrowLeft, Clock, Star, CheckCircle2, AlertTriangle, Play, ShieldCheck, Car, MessageSquare, Send, X, Calendar, User, Share2 } from "lucide-react";
import { MOCK_REVIEWS } from "@/data/reviews";
import { getReviewById, getVehicles } from "@/lib/data";

export default function ReviewDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [review, setReview] = useState<any>(null);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Enquiry modal state
  const [enquiryOpen, setEnquiryOpen] = useState(false);
  const [enquirerName, setEnquirerName] = useState("");
  const [enquirerEmail, setEnquirerEmail] = useState("");
  const [enquirerPhone, setEnquirerPhone] = useState("");
  const [enquiryMessage, setEnquiryMessage] = useState("");
  const [submittingEnquiry, setSubmittingEnquiry] = useState(false);
  const [enquirySent, setEnquirySent] = useState(false);

  useEffect(() => {
    async function load() {
      setLoading(true);
      if (id) {
        try {
          const [revData, vehData] = await Promise.all([
            getReviewById(id),
            getVehicles()
          ]);
          setVehicles(vehData || []);
          if (revData) {
            setReview(revData);
          } else {
            const found = MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
            setReview(found);
          }
        } catch {
          const found = MOCK_REVIEWS.find((r) => r.id === id) || MOCK_REVIEWS[0];
          setReview(found);
        }
      }
      setLoading(false);
    }
    load();
  }, [id]);

  const handleSendEnquiry = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmittingEnquiry(true);
    try {
      await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: enquirerName.trim(),
          email: enquirerEmail.trim(),
          phone: enquirerPhone.trim() || "+264 81 684 3094",
          location: "Namibia",
          type: "review_enquiry",
          vehicleTitle: review?.title || "L.S Performance Review Enquiry",
          notes: `Customer Enquiry for Review "${review?.title}":\nMessage: ${enquiryMessage}`
        })
      });
      setEnquirySent(true);
    } catch {
      setEnquirySent(true);
    } finally {
      setSubmittingEnquiry(false);
    }
  };

  if (loading) {
    return (
      <div className="py-24 text-center text-white space-y-3 font-sans">
        <div className="w-10 h-10 border-4 border-ls-red border-t-transparent rounded-full animate-spin mx-auto" />
        <p className="text-xs text-zinc-400 font-bold font-heading uppercase tracking-wider">
          Loading L.S Performance Review...
        </p>
      </div>
    );
  }

  if (!review) {
    return (
      <div className="py-24 text-center text-white space-y-4 font-sans">
        <p className="text-lg font-bold font-heading">Review not found.</p>
        <Link href="/ls-performance" className="px-5 py-2.5 btn-ls rounded-xl text-xs font-bold uppercase font-heading">
          Back to L.S Performance Hub
        </Link>
      </div>
    );
  }

  // Matched Vehicle from Marketplace
  const videoId = review.youtube_video_id || review.youtubeId || review.id;
  const matchedVehicle = vehicles.find((v) => 
    v.id === review.vehicleId || 
    (v.youtube_video_id && (v.youtube_video_id === videoId || v.youtube_video_id === review.id)) ||
    (v.make && review.title?.toLowerCase().includes(v.make.toLowerCase()) && review.title?.toLowerCase().includes(v.model?.toLowerCase()))
  );

  const embedUrl = review.videoUrl || (videoId && !videoId.startsWith("rev-") ? `https://www.youtube.com/embed/${videoId}` : null);

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8 text-left font-sans">
      <Link
        href="/ls-performance"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
      >
        <ArrowLeft className="w-4 h-4" /> Back to L.S Performance Editorial Hub
      </Link>

      {/* Editorial Header */}
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-xs font-heading text-zinc-400 flex-wrap">
          <span className="px-3 py-1 rounded-full bg-ls-red/20 text-ls-red font-black uppercase border border-ls-red/40 tracking-wider">
            {review.category || "Official Video Review"}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1">
            <Calendar className="w-3.5 h-3.5 text-zinc-500" /> Published {review.date || "2026"}
          </span>
          <span>•</span>
          <span className="flex items-center gap-1 text-white font-bold">
            <User className="w-3.5 h-3.5 text-ls-red" /> Publisher & Editor: Patrick Ileka
          </span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-black text-white leading-tight font-heading tracking-wide">
          {review.title}
        </h1>
        <p className="text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
          {review.subtitle || "Comprehensive road test, engineering breakdown, and Namibian road verdict from L.S Performance."}
        </p>
      </div>

      {/* Authentic Video Player Embed or Image */}
      {embedUrl ? (
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-[#2D3748] shadow-2xl bg-black">
          <iframe
            src={`${embedUrl}?autoplay=0&rel=0`}
            title={review.title}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      ) : review.coverImage ? (
        <div className="relative aspect-[16/9] w-full rounded-3xl overflow-hidden border border-[#2D3748] shadow-2xl">
          <Image src={review.coverImage} alt={review.title} fill unoptimized className="object-cover" priority />
        </div>
      ) : null}

      {/* Genuine Description and Details */}
      <div className="p-6 sm:p-8 bg-[#12161F] border border-[#2D3748] rounded-3xl space-y-4 shadow-xl">
        <div className="flex items-center justify-between border-b border-[#2D3748] pb-4">
          <h2 className="text-lg font-black text-white font-heading uppercase tracking-wide flex items-center gap-2">
            <Flame className="w-5 h-5 text-ls-red" /> Video Overview & Technical Notes
          </h2>
          <button
            onClick={() => setEnquiryOpen(true)}
            className="px-4 py-2 rounded-xl btn-ls text-white font-black font-heading uppercase tracking-wider text-xs flex items-center gap-1.5 cursor-pointer shadow-ls-glow"
          >
            <MessageSquare className="w-3.5 h-3.5" /> Enquire About This Vehicle
          </button>
        </div>

        <div className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line font-sans">
          {review.description || review.summary || "Full road test and telemetry analysis published by Patrick Ileka for L.S Performance."}
        </div>
      </div>

      {/* Publisher Credit Card */}
      <div className="p-6 bg-gradient-to-r from-red-950/40 via-[#12161F] to-[#12161F] border border-ls-red/30 rounded-3xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-full bg-ls-red/20 border border-ls-red/50 flex items-center justify-center text-ls-red font-black font-heading text-lg">
            PI
          </div>
          <div>
            <h3 className="text-base font-black text-white font-heading tracking-wide">Patrick Ileka</h3>
            <p className="text-xs text-zinc-400 font-medium">Chief Editor & Publisher • L.S Performance Namibia</p>
          </div>
        </div>
        <button
          onClick={() => setEnquiryOpen(true)}
          className="px-5 py-2.5 rounded-xl bg-white/10 hover:bg-white/20 text-white font-black font-heading uppercase tracking-wider text-xs border border-white/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Send className="w-3.5 h-3.5 text-ls-red" /> Direct Editorial Enquiry
        </button>
      </div>

      {/* Matched Certified Vehicle Link */}
      {matchedVehicle ? (
        <div className="p-6 bg-[#1E2530] rounded-3xl border border-revio-orange/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xl">
          <div>
            <span className="text-[10px] font-black text-revio-orange uppercase block tracking-wider font-heading">
              Revio Certified Listing Available
            </span>
            <h4 className="font-black text-white text-lg font-heading">{matchedVehicle.title}</h4>
            <p className="text-xs text-zinc-400 mt-0.5">
              {matchedVehicle.conditionBadge} Tier • Deal Score {matchedVehicle.dealScore}/10 • {matchedVehicle.location}
            </p>
          </div>
          <Link
            href={`/marketplace/${matchedVehicle.id}`}
            className="px-6 py-3 rounded-xl btn-revio text-white font-black font-heading uppercase tracking-wider text-xs whitespace-nowrap text-center transition-all cursor-pointer shadow-ambient-glow"
          >
            View Vehicle & 150-Pt Report
          </Link>
        </div>
      ) : (
        <div className="p-6 bg-[#12161F] rounded-3xl border border-[#2D3748] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-[10px] font-bold text-zinc-400 uppercase block font-heading">
              Marketplace Inventory
            </span>
            <h4 className="font-bold text-white text-sm">Interested in purchasing a similar vehicle in Namibia?</h4>
            <p className="text-xs text-zinc-400 mt-0.5">Browse live verified inventory of certified pre-owned and new vehicles.</p>
          </div>
          <Link
            href="/marketplace"
            className="px-5 py-2.5 rounded-xl bg-[#1A202C] hover:bg-[#2D3748] text-white font-bold font-heading uppercase text-xs whitespace-nowrap text-center border border-zinc-700 transition-all"
          >
            Browse Marketplace
          </Link>
        </div>
      )}

      {/* Direct Enquiry Modal */}
      {enquiryOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in font-sans">
          <div className="w-full max-w-md bg-[#1A202C] border border-[#2D3748] rounded-3xl shadow-2xl p-6 sm:p-8 relative space-y-5 text-left">
            <button
              onClick={() => setEnquiryOpen(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white p-1 rounded-xl transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {enquirySent ? (
              <div className="py-8 text-center space-y-4">
                <div className="w-14 h-14 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center mx-auto shadow-glow-orange">
                  <CheckCircle2 className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-black text-white font-heading">Enquiry Sent to Patrick Ileka & Team!</h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Thank you, <strong className="text-white">{enquirerName}</strong>. Your enquiry regarding <strong className="text-ls-red">{review.title}</strong> has been received. Our editorial and sourcing desk will respond promptly.
                </p>
                <button
                  onClick={() => {
                    setEnquiryOpen(false);
                    setEnquirySent(false);
                  }}
                  className="px-6 py-2.5 rounded-xl btn-ls text-white font-bold font-heading uppercase text-xs cursor-pointer"
                >
                  Close
                </button>
              </div>
            ) : (
              <>
                <div className="space-y-1">
                  <span className="text-[10px] font-black text-ls-red font-heading uppercase tracking-wider">
                    L.S Editorial & Vehicle Sourcing Desk
                  </span>
                  <h3 className="text-xl font-black text-white font-heading">Enquire About This Review</h3>
                  <p className="text-xs text-zinc-400 line-clamp-1">{review.title}</p>
                </div>

                <form onSubmit={handleSendEnquiry} className="space-y-3.5 text-xs">
                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Your Full Name *</label>
                    <input
                      required
                      value={enquirerName}
                      onChange={(e) => setEnquirerName(e.target.value)}
                      placeholder="e.g. Samuel Nangolo"
                      className="w-full bg-[#12161F] border border-zinc-700 rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-ls-red"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="text-zinc-300 font-bold block mb-1">Phone Number *</label>
                      <input
                        required
                        type="tel"
                        value={enquirerPhone}
                        onChange={(e) => setEnquirerPhone(e.target.value)}
                        placeholder="+264 81 123 4567"
                        className="w-full bg-[#12161F] border border-zinc-700 rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-ls-red"
                      />
                    </div>
                    <div>
                      <label className="text-zinc-300 font-bold block mb-1">Email Address</label>
                      <input
                        type="email"
                        value={enquirerEmail}
                        onChange={(e) => setEnquirerEmail(e.target.value)}
                        placeholder="samuel@gmail.com"
                        className="w-full bg-[#12161F] border border-zinc-700 rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-ls-red"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-zinc-300 font-bold block mb-1">Your Message / Specific Question *</label>
                    <textarea
                      required
                      rows={3}
                      value={enquiryMessage}
                      onChange={(e) => setEnquiryMessage(e.target.value)}
                      placeholder="e.g. Where can I test drive this vehicle in Windhoek? What are the real-world fuel economy figures?"
                      className="w-full bg-[#12161F] border border-zinc-700 rounded-xl p-3 text-white font-medium placeholder-zinc-500 focus:outline-none focus:border-ls-red resize-none"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={submittingEnquiry}
                    className="w-full py-3.5 rounded-xl btn-ls text-white font-black font-heading uppercase tracking-wider text-xs shadow-ls-glow flex items-center justify-center gap-2 cursor-pointer transition-all disabled:opacity-60"
                  >
                    {submittingEnquiry ? "Sending Enquiry..." : "Send Direct Enquiry"}
                    <Send className="w-3.5 h-3.5" />
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
