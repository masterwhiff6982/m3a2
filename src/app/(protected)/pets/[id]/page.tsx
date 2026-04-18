import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";

interface PetPageProps {
  params: Promise<{ id: string }>;
}

// 1. Replicating your mapping here (or move this to a constants file)
const petEmoji: Record<string, string> = { 
  dog: "🐶", 
  cat: "🐱", 
  rabbit: "🐰", 
  bird: "🦜", 
  fish: "🐠" 
};

const PetDetailPage = async ({ params }: PetPageProps) => {
  const { id } = await params;
  
  const pet = await prisma.pet.findUnique({
    where: { id }
  });

  if (!pet) notFound();

  // 2. Extract species and find the matching emoji
  const speciesKey = pet.species?.toLowerCase() || "";
  const displayEmoji = petEmoji[speciesKey] || "🐾"; // Fallback to paw print

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-6">
        <Link 
          href="/pets" 
          className="text-sm text-gray-500 hover:underline flex items-center gap-1"
        >
          ← Back to My Pets
        </Link>
      </div>

      <div className="bg-white rounded-xl shadow-sm border p-8">
        <div className="flex items-center gap-x-4 mb-8">
          {/* 3. Using the dynamic emoji here */}
          <div className="h-24 w-24 bg-orange-100 rounded-full flex items-center justify-center text-4xl shadow-inner">
            {displayEmoji}
          </div>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 capitalize">{pet.name}</h1>
            <p className="text-gray-500 italic">
              {pet.breed || "Mixed Breed"} • {pet.species}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Gender</p>
            <p className="text-lg font-semibold text-gray-700 capitalize">{pet.gender}</p>
          </div>
          
          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Weight</p>
            <p className="text-lg font-semibold text-gray-700">{pet.weight ? `${pet.weight} kg` : "N/A"}</p>
          </div>

          <div className="bg-gray-50 p-4 rounded-xl border border-gray-100">
            <p className="text-xs text-gray-400 uppercase font-bold tracking-wider">Color</p>
            <p className="text-lg font-semibold text-gray-700 capitalize">{pet.color || "N/A"}</p>
          </div>
        </div>

        {pet.notes && (
          <div className="mt-8 pt-8 border-t border-gray-100">
            <h3 className="text-sm font-bold text-gray-400 uppercase mb-2">Notes & Description</h3>
            <p className="text-gray-600 leading-relaxed">{pet.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default PetDetailPage;