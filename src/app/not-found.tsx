import Link from "next/link";

export default function NotFound() {
    return (
        <div className="min-h-screen flex items-center justify-center px-4" style={{ background: "#020817" }}>
            <div className="text-center max-w-md mx-auto">
                <div className="text-8xl font-black text-transparent bg-clip-text" style={{ backgroundImage: "linear-gradient(135deg, #f97316, #ea580c)" }}>
                    404
                </div>
                <h1 className="text-2xl font-black text-white mt-4 mb-2">Page Not Found</h1>
                <p className="text-zinc-400 text-sm mb-8">This page doesn&apos;t exist or has been moved. Let&apos;s get you back on the road.</p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
                    <Link href="/" className="px-6 py-3 bg-orange-500 hover:bg-orange-400 text-white font-bold rounded-xl transition-all">
                        Back to Home
                    </Link>
                    <Link href="/marketplace" className="px-6 py-3 bg-[#0D1425] border border-[#1E2D45] text-zinc-300 font-bold rounded-xl hover:border-orange-500/30 transition-all">
                        Browse Marketplace
                    </Link>
                </div>
            </div>
        </div>
    );
}
