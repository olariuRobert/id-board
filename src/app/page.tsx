import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { IDCard } from "@/components/IDCard";
import { FoundIDWithUser } from "@/types";

export const dynamic = "force-dynamic";

async function getRecentIDs(): Promise<FoundIDWithUser[]> {
  const ids = await prisma.foundID.findMany({
    where: { status: "active" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
  return ids;
}

async function getStats() {
  const [totalActive, totalFound, totalLost] = await Promise.all([
    prisma.foundID.count({ where: { status: "active" } }),
    prisma.foundID.count({ where: { listingType: "found" } }),
    prisma.foundID.count({ where: { listingType: "lost" } }),
  ]);
  return { totalActive, totalFound, totalLost };
}

export default async function HomePage() {
  const [recentIDs, stats] = await Promise.all([getRecentIDs(), getStats()]);

  return (
    <div className="min-h-screen">
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-200/40 to-transparent pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-amber-300/40 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-orange-300/40 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-4xl mx-auto text-center relative">
          <h1 className="text-5xl md:text-6xl font-bold text-slate-900 mb-6 animate-slideUp opacity-0" style={{ animationDelay: "0.1s" }}>
            Lost or found an ID?
            <span className="block mt-2 bg-gradient-to-r from-amber-600 to-orange-600 bg-clip-text text-transparent">
              Connect with your community.
            </span>
          </h1>
          <p className="text-xl text-slate-700 mb-10 max-w-2xl mx-auto animate-slideUp opacity-0" style={{ animationDelay: "0.2s" }}>
            Post lost and found ID listings with city and county details to help the right people reconnect quickly.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slideUp opacity-0" style={{ animationDelay: "0.3s" }}>
            <Link
              href="/search"
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30"
            >
              Search listings
            </Link>
            <Link
              href="/post?type=found"
              className="px-8 py-4 bg-white border border-slate-200 text-slate-900 font-semibold rounded-xl hover:bg-slate-100 transition-all"
            >
              Post found ID
            </Link>
            <Link
              href="/post?type=lost"
              className="px-8 py-4 bg-white border border-slate-200 text-slate-900 font-semibold rounded-xl hover:bg-slate-100 transition-all"
            >
              Post lost ID
            </Link>
          </div>
        </div>
      </section>

      <section className="py-12 px-4 border-y border-slate-200 bg-white/70">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-amber-600">{stats.totalActive}</div>
              <div className="text-slate-600 mt-1">Active Listings</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-600">{stats.totalFound}</div>
              <div className="text-slate-600 mt-1">Found Reports</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-blue-600">{stats.totalLost}</div>
              <div className="text-slate-600 mt-1">Lost Reports</div>
            </div>
          </div>
        </div>
      </section>

      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-slate-900">Recent Listings</h2>
            <Link href="/search" className="text-amber-600 hover:text-amber-700 font-medium flex items-center gap-1">
              View all
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </Link>
          </div>

          {recentIDs.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {recentIDs.map((id, index) => (
                <IDCard
                  key={id.id}
                  foundId={id}
                  className="animate-slideUp opacity-0"
                  style={{ animationDelay: `${0.1 * (index + 1)}s` }}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
              <h3 className="text-xl font-semibold text-slate-900 mb-2">No listings posted yet</h3>
              <p className="text-slate-600 mb-6">Be the first to post a lost or found ID listing.</p>
              <Link
                href="/post"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
              >
                Post a listing
              </Link>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
