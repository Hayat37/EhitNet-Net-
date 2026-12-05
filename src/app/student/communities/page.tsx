"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStudent } from "@/lib/student/student-context";

export default function CommunitiesPage() {
  const { communities, toggleMembership } = useStudent();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [sort, setSort] = useState("popular");
  const categories = ["All", ...Array.from(new Set(communities.map((community) => community.category)))];

  const filtered = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    return communities
      .filter((community) => category === "All" || community.category === category)
      .filter((community) => !normalized || `${community.name} ${community.description}`.toLowerCase().includes(normalized))
      .sort((a, b) => sort === "alphabetical" ? a.name.localeCompare(b.name) : b.memberCount - a.memberCount);
  }, [communities, query, category, sort]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[#817780]">Community discovery</p>
        <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">Find your community</h1>
      </div>
      <div className="grid gap-3 rounded-2xl border border-[#EDE2E6] bg-white p-4 sm:grid-cols-[minmax(0,1fr)_180px_180px]">
        <label className="text-sm font-semibold text-[#343039]">
          Search
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or description" className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
        </label>
        <label className="text-sm font-semibold text-[#343039]">
          Category
          <select value={category} onChange={(event) => setCategory(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-3 py-3 font-normal focus:border-[#4B2942] focus:outline-none">
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
        </label>
        <label className="text-sm font-semibold text-[#343039]">
          Sort
          <select value={sort} onChange={(event) => setSort(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] px-3 py-3 font-normal focus:border-[#4B2942] focus:outline-none">
            <option value="popular">Most popular</option>
            <option value="alphabetical">Alphabetical</option>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE2E6] bg-white px-6 py-16 text-center">
          <p className="font-bold text-[#343039]">No communities found</p>
          <p className="mt-2 text-sm text-[#817780]">Try another search or category.</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {filtered.map((community) => (
            <article key={community.id} className="overflow-hidden rounded-2xl border border-[#EDE2E6] bg-white shadow-[0_4px_18px_rgba(75,41,66,0.04)]">
              <div className="h-28 bg-[#F8DDE5] p-5">
                <span className="inline-block rounded-full bg-white/80 px-3 py-1 text-xs font-bold text-[#4B2942]">{community.category}</span>
              </div>
              <div className="p-5">
                <h2 className="text-lg font-bold text-[#343039]">{community.name}</h2>
                <p className="mt-2 line-clamp-3 min-h-10 text-sm text-[#817780]">{community.description}</p>
                <p className="mt-3 text-xs text-[#817780]">{community.memberCount} members · {community.visibility === "restricted" ? "Approval required" : "Open community"}</p>
                <p className="mt-3 line-clamp-2 text-xs text-[#817780]">Rules: {community.rules[0]}</p>
                <div className="mt-5 flex gap-2">
                  <Link href={`/student/communities/${community.id}`} className="flex-1 rounded-xl border border-[#EDE2E6] px-3 py-2.5 text-center text-sm font-semibold text-[#4B2942]">View community</Link>
                  {community.visibility === "restricted" ? (
                    <button type="button" disabled title="This restricted community requires moderator approval" className="rounded-xl border border-[#EDE2E6] px-3 py-2.5 text-sm font-semibold text-[#817780]">Approval required</button>
                  ) : (
                    <button type="button" onClick={() => toggleMembership(community.id)} className={`rounded-xl px-3 py-2.5 text-sm font-semibold ${community.joined ? "border border-[#EDE2E6] text-[#817780]" : "bg-[#4B2942] text-white"}`}>
                      {community.joined ? "Leave" : "Join"}
                    </button>
                  )}
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
