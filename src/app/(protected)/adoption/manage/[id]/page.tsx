import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";

interface ManageAdoptionProps {
  params: Promise<{ id: string }>;
}

const ManageAdoptionPage = async ({ params }: ManageAdoptionProps) => {
  const user = await currentUser();
  if (!user) redirect("/sign-in");

  const { id } = await params;

  // 1. Fetch the pet and its adoption requests
  const pet = await prisma.pet.findUnique({
    where: { id },
    include: {
      adoptionRequests: {
        include: {
          user: true, // This includes the info of the person requesting (User #2)
        },
        orderBy: {
          createdAt: "desc",
        },
      },
    },
  });

  // 2. Security Check: Only let the owner see this page
  if (!pet || pet.ownerId !== user.id) {
    notFound();
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Adoption Requests</h1>
          <p className="text-gray-500">Manage potential adopters for {pet.name}</p>
        </div>
        <Link href="/adoption" className="text-sm bg-gray-100 px-4 py-2 rounded-lg hover:bg-gray-200">
          Back to Board
        </Link>
      </div>

      {pet.adoptionRequests.length === 0 ? (
        <div className="bg-white border rounded-2xl p-12 text-center">
          <p className="text-gray-400">No requests yet. Hang tight!</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {pet.adoptionRequests.map((request) => (
            <div key={request.id} className="bg-white border rounded-2xl p-6 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
              <div className="flex items-center gap-4">
                <div className="h-12 w-12 bg-blue-100 rounded-full flex items-center justify-center font-bold text-blue-600">
                  {request.user.name?.[0] || "U"}
                </div>
                <div>
                  <h3 className="font-bold text-gray-900">{request.user.name}</h3>
                  <p className="text-sm text-gray-500">{request.user.email}</p>
                </div>
              </div>

              <div className="flex-1 px-0 md:px-8">
                <p className="text-gray-600 italic">"{request.content || "No message provided."}"</p>
                <span className="text-[10px] text-gray-400 uppercase font-bold tracking-widest mt-2 block">
                  Received: {new Date(request.createdAt).toLocaleDateString()}
                </span>
              </div>

              <div className="flex gap-2">
                <button className="bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-semibold hover:bg-green-700 transition">
                  Accept
                </button>
                <button className="bg-white border border-red-200 text-red-600 px-4 py-2 rounded-xl text-sm font-semibold hover:bg-red-50 transition">
                  Decline
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ManageAdoptionPage;