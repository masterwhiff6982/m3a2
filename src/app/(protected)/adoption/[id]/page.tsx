// src/app/(protected)/adoption/[id]/page.tsx
import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { notFound, redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, MessageCircle } from "lucide-react";

export default async function AdoptionDetailPage(props: { params: Promise<{ id: string }> }) {
  const clerkUser = await currentUser();
  if (!clerkUser) redirect("/sign-in");

  // FIX: Await params for Next.js 15
  const { id } = await props.params;

  const user = await prisma.user.findUnique({ where: { clerkId: clerkUser.id } });
  if (!user) redirect("/sign-in");

  const post = await prisma.adoptionPost.findUnique({
    where: { id },
    include: {
      pet: true,
      owner: true,
      requests: {
        include: { user: true },
        orderBy: { createdAt: "desc" }
      }
    }
  });

  if (!post) notFound();

  const isOwner = post.ownerId === user.id;

  return (
    <div className="max-w-4xl mx-auto p-6 pb-20 space-y-6">
      <Link href="/adoption" className="inline-flex items-center gap-2 text-sm text-gray-500 hover:text-black transition-colors">
        <ArrowLeft className="w-4 h-4" /> Back to Adoption Board
      </Link>

      {isOwner ? (
        <div className="space-y-6">
          <div className="bg-white p-8 rounded-3xl border border-black/[0.08] shadow-sm">
            <h1 className="font-display text-3xl font-bold mb-2">Management: {post.pet.name}</h1>
            <p className="text-gray-500">You have {post.requests.length} total request(s) for this pet.</p>
          </div>

          <div className="flex items-center gap-2 px-2">
            <MessageCircle className="w-5 h-5 text-[#2D5016]" />
            <h2 className="text-xl font-bold">Adoption Requests Inbox</h2>
          </div>

          <div className="grid gap-4">
            {post.requests.length === 0 ? (
              <div className="p-12 text-center bg-gray-50 rounded-3xl border border-dashed border-black/10">
                <p className="text-gray-400 font-medium">No one has requested to adopt yet.</p>
              </div>
            ) : (
              post.requests.map((request) => (
                <div key={request.id} className="bg-white p-6 rounded-2xl border border-black/[0.08] shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="h-12 w-12 bg-[#2D5016] rounded-full flex items-center justify-center font-bold text-white shrink-0">
                        {request.user.name?.[0] || "U"}
                      </div>
                      <div>
                        <h3 className="font-bold text-black">{request.user.name}</h3>
                        <p className="text-sm text-gray-500">{request.user.email}</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <button className="bg-[#2D5016] text-white px-5 py-2 rounded-full text-sm font-bold hover:opacity-90 transition-opacity">
                        Approve
                      </button>
                      <button className="bg-white border border-red-100 text-red-600 px-5 py-2 rounded-full text-sm font-bold hover:bg-red-50 transition-colors">
                        Decline
                      </button>
                    </div>
                  </div>
                  <div className="mt-4 bg-[#FAF7F2] p-4 rounded-xl border border-black/[0.04]">
                    <p className="text-sm text-gray-700 leading-relaxed">
                      <span className="font-bold text-black block mb-1">Message from requester:</span>
                      "{request.content || "Interested in adopting!"}"
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white p-12 rounded-3xl border border-black/[0.08] text-center shadow-sm">
           <div className="inline-flex items-center justify-center w-16 h-16 bg-green-100 rounded-full mb-4">
             <MessageCircle className="w-8 h-8 text-green-600" />
           </div>
           <h1 className="text-2xl font-bold mb-2">Request for {post.pet.name}</h1>
           <p className="text-gray-600 max-w-md mx-auto">
             Your request is currently <span className="text-amber-600 font-bold">PENDING</span>. 
             The owner will review your message and contact you soon.
           </p>
        </div>
      )}
    </div>
  );
}