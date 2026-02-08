"use client";

import { useState, useEffect, useCallback } from "react";
import { IDCard } from "@/components/IDCard";
import { ID_TYPES, FoundIDWithUser, LISTING_TYPES, ListingType } from "@/types";

interface SearchResponse {
  ids: FoundIDWithUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export default function SearchPage() {
  const [query, setQuery] = useState("");
  const [idType, setIdType] = useState("");
  const [listingType, setListingType] = useState<"" | ListingType>("");
  const [results, setResults] = useState<FoundIDWithUser[]>([]);
  const [pagination, setPagination] = useState({ page: 1, totalPages: 1, total: 0 });
  const [loading, setLoading] = useState(true);

  const fetchIDs = useCallback(
    async (page = 1) => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (query) params.set("q", query);
        if (idType) params.set("idType", idType);
        if (listingType) params.set("listingType", listingType);
        params.set("page", page.toString());
        params.set("limit", "12");

        const response = await fetch(`/api/ids?${params.toString()}`);
        const data: SearchResponse = await response.json();

        setResults(data.ids);
        setPagination({
          page: data.pagination.page,
          totalPages: data.pagination.totalPages,
          total: data.pagination.total,
        });
      } catch (error) {
        console.error("Error fetching IDs:", error);
      } finally {
        setLoading(false);
      }
    },
    [query, idType, listingType]
  );

  useEffect(() => {
    const debounce = setTimeout(() => {
      fetchIDs(1);
    }, 300);
    return () => clearTimeout(debounce);
  }, [fetchIDs]);

  return (
    <div className="min-h-screen py-8 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-slate-900 mb-2">Search ID Listings</h1>
          <p className="text-slate-600">Search through found and lost ID listings</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-6 mb-8 shadow-sm">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <label htmlFor="search" className="block text-sm font-medium text-slate-700 mb-2">
                Search by name, city, county, or details
              </label>
              <div className="relative">
                <svg className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                </svg>
                <input
                  id="search"
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="e.g., John, Austin, Travis"
                  className="w-full pl-12 pr-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                />
              </div>
            </div>
            <div>
              <label htmlFor="listingType" className="block text-sm font-medium text-slate-700 mb-2">
                Listing Type
              </label>
              <select
                id="listingType"
                value={listingType}
                onChange={(e) => setListingType(e.target.value as "" | ListingType)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              >
                <option value="">Found & lost</option>
                {LISTING_TYPES.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="idType" className="block text-sm font-medium text-slate-700 mb-2">
                ID Type
              </label>
              <select
                id="idType"
                value={idType}
                onChange={(e) => setIdType(e.target.value)}
                className="w-full px-4 py-3 bg-white border border-slate-300 rounded-lg text-slate-900 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
              >
                <option value="">All types</option>
                {ID_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="bg-white border border-slate-200 rounded-xl p-5 animate-pulse">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-slate-200 rounded-lg" />
                  <div className="flex-1">
                    <div className="h-3 bg-slate-200 rounded w-20 mb-2" />
                    <div className="h-5 bg-slate-200 rounded w-32" />
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="h-4 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : results.length > 0 ? (
          <>
            <p className="text-slate-600 mb-6">
              Found <span className="text-slate-900 font-medium">{pagination.total}</span> results
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {results.map((id) => (
                <IDCard key={id.id} foundId={id} />
              ))}
            </div>

            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                <button
                  onClick={() => fetchIDs(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
                >
                  Previous
                </button>
                <span className="px-4 py-2 text-slate-600">Page {pagination.page} of {pagination.totalPages}</span>
                <button
                  onClick={() => fetchIDs(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="px-4 py-2 bg-white border border-slate-300 rounded-lg text-slate-900 disabled:opacity-50 disabled:cursor-not-allowed hover:bg-slate-100 transition-colors"
                >
                  Next
                </button>
              </div>
            )}
          </>
        ) : (
          <div className="text-center py-16 bg-white rounded-2xl border border-slate-200">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-slate-900 mb-2">No results found</h3>
            <p className="text-slate-600">
              {query || idType || listingType
                ? "Try adjusting your search or filters"
                : "No ID listings have been posted yet. Check back soon!"}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
