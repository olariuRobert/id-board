import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

interface Props {
  params: Promise<{ id: string }>;
}

async function getFoundID(id: string) {
  const foundID = await prisma.foundID.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
  });
  return foundID;
}

function formatDate(date: Date | string): string {
  return new Date(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  });
}

function maskEmail(email: string): string {
  const [local, domain] = email.split("@");
  const maskedLocal = local.charAt(0) + "***" + local.charAt(local.length - 1);
  return `${maskedLocal}@${domain}`;
}

export default async function IDDetailPage({ params }: Props) {
  const { id } = await params;
  const foundID = await getFoundID(id);

  if (!foundID) {
    notFound();
  }

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        {/* Back Button */}
        <Link
          href="/search"
          className="inline-flex items-center gap-2 text-slate-400 hover:text-white mb-6 transition-colors"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to search
        </Link>

        {/* Main Card */}
        <div className="bg-slate-800/50 border border-slate-700 rounded-2xl overflow-hidden">
          {/* Header */}
          <div className="bg-gradient-to-r from-amber-500/10 to-orange-500/10 p-6 border-b border-slate-700">
            <div className="flex items-start justify-between">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                </div>
                <div>
                  <span className="text-xs font-medium text-amber-400 uppercase tracking-wide">
                    {foundID.idType}
                  </span>
                  <h1 className="text-2xl font-bold text-white">{foundID.nameOnId}</h1>
                </div>
              </div>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full ${
                  foundID.status === "claimed"
                    ? "bg-green-500/20 text-green-400"
                    : "bg-amber-500/20 text-amber-400"
                }`}
              >
                {foundID.status === "claimed" ? "Claimed" : "Looking for owner"}
              </span>
            </div>
          </div>

          {/* Details */}
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-1">Location Found</h3>
                <p className="text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {foundID.locationFound}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-1">Date Found</h3>
                <p className="text-white flex items-center gap-2">
                  <svg className="w-5 h-5 text-slate-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  {formatDate(foundID.dateFound)}
                </p>
              </div>
            </div>

            {foundID.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">Additional Details</h3>
                <p className="text-slate-300 bg-slate-900/50 rounded-lg p-4">
                  {foundID.description}
                </p>
              </div>
            )}

            {foundID.imageUrl && (
              <div>
                <h3 className="text-sm font-medium text-slate-400 mb-2">Photo</h3>
                <div className="relative aspect-video bg-slate-900 rounded-lg overflow-hidden">
                  <Image
                    src={foundID.imageUrl}
                    alt="Found ID"
                    fill
                    className="object-contain"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Contact Section */}
          <div className="p-6 bg-slate-900/50 border-t border-slate-700">
            <h3 className="text-lg font-semibold text-white mb-4">Is this your ID?</h3>
            {foundID.status === "claimed" ? (
              <p className="text-slate-400">
                This ID has already been claimed by its owner.
              </p>
            ) : (
              <div className="space-y-4">
                <p className="text-slate-400">
                  If this is your ID, please contact the finder to arrange pickup. Be prepared to verify your identity.
                </p>
                <div className="bg-slate-800 border border-slate-700 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm text-slate-400">Found by</p>
                      <p className="text-white font-medium">{foundID.user.name}</p>
                    </div>
                    <a
                      href={`mailto:${foundID.user.email}?subject=Claiming my lost ${foundID.idType}&body=Hi ${foundID.user.name},%0A%0AI believe you found my ${foundID.idType}. The name on the ID is ${foundID.nameOnId}.%0A%0ACan we arrange a time to meet so I can pick it up?%0A%0AThank you!`}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Contact
                    </a>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">
                    Contact via: {maskEmail(foundID.user.email)}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="px-6 py-4 border-t border-slate-700 flex items-center justify-between text-sm text-slate-500">
            <span>Posted {formatDate(foundID.createdAt)}</span>
            <span>ID: {foundID.id.slice(0, 8)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
