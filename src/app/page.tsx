import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { IDCard } from "@/components/IDCard";
import { FoundIDWithUser } from "@/types";

async function getRecentIDs(): Promise<FoundIDWithUser[]> {
  const ids = await prisma.foundID.findMany({
    where: { status: "active" },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    orderBy: { createdAt: "desc" },
    take: 6,
  });
  return ids;
}

async function getStats() {
  const [totalActive, totalClaimed, totalUsers] = await Promise.all([
    prisma.foundID.count({ where: { status: "active" } }),
    prisma.foundID.count({ where: { status: "claimed" } }),
    prisma.user.count(),
  ]);
  return { totalActive, totalClaimed, totalUsers };
}

export default async function HomePage() {
  const [recentIDs, stats] = await Promise.all([getRecentIDs(), getStats()]);

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative py-20 px-4 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-amber-500/5 to-transparent pointer-events-none" />
        <div className="absolute top-20 left-1/4 w-72 h-72 bg-amber-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute top-40 right-1/4 w-96 h-96 bg-orange-500/10 rounded-full blur-3xl pointer-events-none" />
        
        <div className="max-w-4xl mx-auto text-center relative">
          <h1 className="text-5xl md:text-6xl font-bold text-white mb-6 animate-slideUp opacity-0" style={{ animationDelay: "0.1s" }}>
            Lost your ID?
            <span className="block mt-2 bg-gradient-to-r from-amber-400 to-orange-500 bg-clip-text text-transparent">
              We&apos;ll help you find it.
            </span>
          </h1>
          <p className="text-xl text-slate-400 mb-10 max-w-2xl mx-auto animate-slideUp opacity-0" style={{ animationDelay: "0.2s" }}>
            A community-driven platform connecting people with their lost IDs. 
            Search for your missing ID or help others by posting one you&apos;ve found.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 animate-slideUp opacity-0" style={{ animationDelay: "0.3s" }}>
            <Link
              href="/search"
              className="px-8 py-4 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-xl hover:from-amber-600 hover:to-orange-600 transition-all shadow-lg shadow-amber-500/20 hover:shadow-amber-500/30"
            >
              Search for your ID
            </Link>
            <Link
              href="/post"
              className="px-8 py-4 bg-slate-800 border border-slate-700 text-white font-semibold rounded-xl hover:bg-slate-700 transition-all"
            >
              Post a found ID
            </Link>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-12 px-4 border-y border-slate-800">
        <div className="max-w-5xl mx-auto">
          <div className="grid grid-cols-3 gap-8">
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-amber-400">{stats.totalActive}</div>
              <div className="text-slate-400 mt-1">Active Listings</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-green-400">{stats.totalClaimed}</div>
              <div className="text-slate-400 mt-1">IDs Returned</div>
            </div>
            <div className="text-center">
              <div className="text-3xl md:text-4xl font-bold text-blue-400">{stats.totalUsers}</div>
              <div className="text-slate-400 mt-1">Community Members</div>
            </div>
          </div>
        </div>
      </section>

      {/* Recent Listings */}
      <section className="py-16 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">Recently Found IDs</h2>
            <Link
              href="/search"
              className="text-amber-400 hover:text-amber-300 font-medium flex items-center gap-1"
            >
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
            <div className="text-center py-16 bg-slate-800/30 rounded-2xl border border-slate-800">
              <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mx-auto mb-4">
                <svg className="w-8 h-8 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                </svg>
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">No IDs posted yet</h3>
              <p className="text-slate-400 mb-6">Be the first to help someone find their lost ID!</p>
              <Link
                href="/post"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-semibold rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all"
              >
                Post a found ID
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* How it works */}
      <section className="py-16 px-4 bg-slate-900/50">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-12">How it works</h2>
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Search</h3>
              <p className="text-slate-400">Look through our database of found IDs using filters like name, type, and location.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Connect</h3>
              <p className="text-slate-400">Found a match? Contact the finder through our secure messaging to arrange pickup.</p>
            </div>
            <div className="text-center">
              <div className="w-14 h-14 bg-gradient-to-br from-amber-500/20 to-orange-500/20 rounded-2xl flex items-center justify-center mx-auto mb-4">
                <svg className="w-7 h-7 text-amber-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">Recover</h3>
              <p className="text-slate-400">Get your ID back safely. The listing is marked as claimed once reunited.</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 px-4 border-t border-slate-800">
        <div className="max-w-5xl mx-auto text-center text-slate-500 text-sm">
          <p>&copy; {new Date().getFullYear()} ID Finder. Helping reunite people with their lost IDs.</p>
        </div>
      </footer>
    </div>
  );
}
