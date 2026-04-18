import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";
import { Plus } from "lucide-react";
import { deleteAdoptionPost } from "./actions";

const petEmoji: Record<string, string> = { 
  dog: "🐕", 
  cat: "🐈", 
  rabbit: "🐇", 
  bird: "🦜", 
  fish: "🐠" 
};

export default async function AdoptionPage() {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  const user = await prisma.user.findUnique({ where: { clerkId: clerkUser.id } });
  if (!user) redirect("/sign-in");

  const allPosts = await prisma.adoptionPost.findMany({
    include: {
      pet: true,
      owner: true,
      _count: { select: { requests: true } }
    },
    orderBy: { createdAt: "desc" }
  });

  const myPosts = allPosts.filter(post => post.ownerId === user.id);
  const availablePosts = allPosts.filter(post => post.ownerId !== user.id);

  return (
    <div className="p-8 space-y-12">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold font-display">Pet Adoption</h1>
          <p className="text-gray-400 mt-1">Give a pet a forever home — or find one that needs yours</p>
        </div>
        <Link href="/adoption/new" className="bg-[#2D5016] text-white px-6 py-2.5 rounded-full flex items-center gap-2 hover:bg-[#4A7C28] transition-colors font-medium">
          <Plus className="w-5 h-5" /> Post for Adoption
        </Link>
      </div>

      {/* Section 1: Your Posts */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Your Posts</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {myPosts.length === 0 ? (
            <p className="text-gray-400 italic">You haven't posted any pets yet.</p>
          ) : (
            myPosts.map((post) => (
              <div key={post.id} className="bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm relative">
                <div className="flex items-center gap-4 mb-6">
                   <div className="text-5xl bg-[#FAF7F2] p-3 rounded-2xl">
                     {petEmoji[post.pet.species.toLowerCase()] ?? "🐾"}
                   </div>
                   <div>
                     <div className="flex items-center gap-2">
                       <h3 className="text-xl font-bold">{post.pet.name}</h3>
                       <span className="bg-green-100 text-green-700 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">Open</span>
                     </div>
                     <p className="text-gray-400 text-xs">
                       {post.pet.breed} • {post.type.replace('_FOSTER', '').replace('TEMPORARY', 'Temporary')}
                     </p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-[#FAF7F2] p-3 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Gender</p>
                    <p className="text-sm font-medium">{post.pet.gender || "N/A"}</p>
                  </div>
                  <div className="bg-[#FAF7F2] p-3 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Weight</p>
                    <p className="text-sm font-medium">{post.pet.weight ? `${post.pet.weight} kg` : "N/A"}</p>
                  </div>
                  <div className="bg-[#FAF7F2] p-3 rounded-xl col-span-2">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Color</p>
                    <p className="text-sm font-medium capitalize">{post.pet.color || "Not specified"}</p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-black/[0.03]">
                  <span className="text-[11px] text-gray-400 font-medium">{post._count.requests} request(s)</span>
                  <div className="flex gap-2">
                    <form action={async () => {
                      "use server";
                      await deleteAdoptionPost(post.id);
                    }}>
                      <button className="px-3 py-1 text-[11px] font-bold bg-red-50 text-red-600 rounded-full hover:bg-red-100 transition-colors">
                        Remove
                      </button>
                    </form>
                    {/* EDIT BUTTON HAS BEEN REMOVED FROM HERE */}
                    <Link href={`/adoption/${post.id}`} className="px-3 py-1 text-[11px] font-bold bg-[#FAF7F2] text-black border border-black/[0.08] rounded-full hover:bg-white transition-colors">Manage</Link>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Section 2: Available for Adoption */}
      <section className="space-y-6">
        <h2 className="text-2xl font-bold">Available for Adoption</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {availablePosts.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-gray-50 rounded-3xl border border-dashed border-black/10">
              <div className="text-4xl mb-4">❤️</div>
              <p className="text-gray-500 font-medium">No pets available right now</p>
            </div>
          ) : (
            availablePosts.map((post) => (
              <Link href={`/adoption/${post.id}`} key={post.id} className="group bg-white rounded-3xl p-6 border border-black/[0.06] shadow-sm hover:shadow-md transition-all block">
                <div className="flex items-center gap-4 mb-6">
                   <div className="text-5xl bg-[#FAF7F2] p-3 rounded-2xl group-hover:scale-105 transition-transform">
                     {petEmoji[post.pet.species.toLowerCase()] ?? "🐾"}
                   </div>
                   <div>
                     <h3 className="text-xl font-bold mb-1">{post.pet.name}</h3>
                     <p className="text-gray-400 text-xs">
                       {post.pet.breed} • {post.type.replace('_FOSTER', '').replace('TEMPORARY', 'Temporary')}
                     </p>
                   </div>
                </div>

                <div className="grid grid-cols-2 gap-3 mb-6">
                  <div className="bg-[#FAF7F2] p-3 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Gender</p>
                    <p className="text-sm font-medium">{post.pet.gender || "N/A"}</p>
                  </div>
                  <div className="bg-[#FAF7F2] p-3 rounded-xl">
                    <p className="text-[10px] text-gray-400 uppercase font-bold mb-1">Weight</p>
                    <p className="text-sm font-medium">{post.pet.weight ? `${post.pet.weight} kg` : "N/A"}</p>
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-black/[0.03] flex items-center justify-between">
                   <div className="flex items-center gap-2">
                     <div className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-[10px] font-bold text-gray-600">
                       {post.owner.name?.[0] || "U"}
                     </div>
                     <span className="text-[11px] text-gray-400">Posted by {post.owner.name}</span>
                   </div>
                   <span className="text-[11px] font-bold text-[#2D5016]">View Details →</span>
                </div>
              </Link>
            ))
          )}
        </div>
      </section>
    </div>
  );
}