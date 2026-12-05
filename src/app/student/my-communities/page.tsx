"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { useStudent } from "@/lib/student/student-context";

export default function MyCommunitiesPage() {
  const { communities, toggleMembership } = useStudent();
  const [query, setQuery] = useState("");
  const joined = useMemo(() => communities.filter((community) =>
    community.joined && `${community.name} ${community.description}`.toLowerCase().includes(query.toLowerCase()),
  ), [communities, query]);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-[#817780]">Your memberships</p>
        <h1 className="mt-1 text-2xl font-bold text-[#343039] sm:text-3xl">My communities</h1>
      </div>
      <label className="block max-w-md text-sm font-semibold text-[#343039]">
        Search joined communities
        <input value={query} onChange={(event) => setQuery(event.target.value)} className="mt-2 w-full rounded-xl border border-[#EDE2E6] bg-white px-4 py-3 font-normal focus:border-[#4B2942] focus:outline-none" />
      </label>
      {joined.length === 0 ? (
        <div className="rounded-2xl border border-[#EDE2E6] bg-white px-6 py-16 text-center">
          <p className="font-bold text-[#343039]">No joined communities</p>
          <Link href="/student/communities" className="mt-4 inline-block rounded-xl bg-[#4B2942] px-5 py-2.5 text-sm font-semibold text-white">Explore communities</Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {joined.map((community) => (
            <article key={community.id} className="rounded-2xl border border-[#EDE2E6] bg-white p-5">
              <span className="rounded-full bg-[#F8DDE5] px-3 py-1 text-xs font-bold text-[#4B2942]">{community.category}</span>
              <h2 className="mt-4 text-lg font-bold text-[#343039]">{community.name}</h2>
              <p className="mt-2 text-sm text-[#817780]">{community.description}</p>
              <div className="mt-5 flex gap-2">
                <Link href={`/student/communities/${community.id}`} className="flex-1 rounded-xl bg-[#4B2942] px-3 py-2.5 text-center text-sm font-semibold text-white">View community</Link>
                <button type="button" onClick={() => toggleMembership(community.id)} className="rounded-xl border border-[#EDE2E6] px-3 py-2.5 text-sm font-semibold text-[#817780]">Leave</button>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
