import { notFound } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { prisma } from "@/lib/prisma";

interface Props {
  params: Promise<{ id: string }>;
}

export const dynamic = "force-dynamic";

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

  const listingLabel = foundID.listingType === "found" ? "Found" : "Lost";
  const promptTitle = foundID.listingType === "found" ? "Is this your ID?" : "Did you find this ID?";
  const promptBody =
    foundID.listingType === "found"
      ? "If this is your ID, contact the finder to arrange pickup."
      : "If you found this ID, contact the owner so they can recover it.";
  const contactLabel = foundID.listingType === "found" ? "Listed by" : "Owner";

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-3xl mx-auto">
        <Link href="/search" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 mb-6 transition-colors">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Back to search
        </Link>

        <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
          <div className="bg-gradient-to-r from-amber-100/70 to-orange-100/70 p-6 border-b border-slate-200">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-500 rounded-xl flex items-center justify-center">
                  <svg className="w-7 h-7 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 6H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V8a2 2 0 00-2-2h-5m-4 0V5a2 2 0 114 0v1m-4 0a2 2 0 104 0m-5 8a2 2 0 100-4 2 2 0 000 4zm0 0c1.306 0 2.417.835 2.83 2M9 14a3.001 3.001 0 00-2.83 2M15 11h3m-3 4h2" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="text-xs font-medium text-amber-700 uppercase tracking-wide">{foundID.idType}</span>
                    <span className="px-2 py-0.5 text-xs font-medium bg-blue-100 text-blue-700 rounded-full uppercase tracking-wide">{listingLabel}</span>
                  </div>
                  <h1 className="text-2xl font-bold text-slate-900">{foundID.nameOnId}</h1>
                </div>
              </div>
              <span
                className={`px-3 py-1 text-sm font-medium rounded-full ${
                  foundID.status === "claimed"
                    ? "bg-green-100 text-green-700"
                    : "bg-amber-100 text-amber-700"
                }`}
              >
                {foundID.status === "claimed" ? "Claimed" : "Active"}
              </span>
            </div>
          </div>

          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">City</h3>
                <p className="text-slate-900">{foundID.city}</p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-1">County</h3>
                <p className="text-slate-900">{foundID.county}</p>
              </div>
              <div className="md:col-span-2">
                <h3 className="text-sm font-medium text-slate-500 mb-1">Date {listingLabel}</h3>
                <p className="text-slate-900">{formatDate(foundID.dateFound)}</p>
              </div>
            </div>

            {foundID.description && (
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-2">Additional Details</h3>
                <p className="text-slate-700 bg-slate-50 rounded-lg p-4 border border-slate-200">{foundID.description}</p>
              </div>
            )}

            {foundID.imageUrl && (
              <div>
                <h3 className="text-sm font-medium text-slate-500 mb-2">Photo</h3>
                <div className="relative aspect-video bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                  <Image src={foundID.imageUrl} alt="ID listing" fill className="object-contain" />
                </div>
              </div>
            )}
          </div>

          <div className="p-6 bg-slate-50 border-t border-slate-200">
            <h3 className="text-lg font-semibold text-slate-900 mb-4">{promptTitle}</h3>
            {foundID.status === "claimed" ? (
              <p className="text-slate-600">This listing has already been resolved.</p>
            ) : (
              <div className="space-y-4">
                <p className="text-slate-600">{promptBody}</p>
                <div className="bg-white border border-slate-200 rounded-lg p-4">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <p className="text-sm text-slate-500">{contactLabel}</p>
                      <p className="text-slate-900 font-medium">{foundID.user.name}</p>
                    </div>
                    <a
                      href={`mailto:${foundID.user.email}?subject=Regarding ${foundID.listingType} ${foundID.idType}&body=Hi ${foundID.user.name},%0A%0AI'm contacting you about the ${foundID.listingType} ${foundID.idType} listing for ${foundID.nameOnId}.%0A%0AThanks.`}
                      className="px-4 py-2 bg-gradient-to-r from-amber-500 to-orange-500 text-white font-medium rounded-lg hover:from-amber-600 hover:to-orange-600 transition-all flex items-center gap-2"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                      </svg>
                      Contact
                    </a>
                  </div>
                  <p className="text-xs text-slate-500 mt-2">Contact via: {maskEmail(foundID.user.email)}</p>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-4 border-t border-slate-200 flex items-center justify-between text-sm text-slate-500">
            <span>Posted {formatDate(foundID.createdAt)}</span>
            <span>ID: {foundID.id.slice(0, 8)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
