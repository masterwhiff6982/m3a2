"use server";

import { prisma } from "@/lib/prisma";
import { currentUser } from "@clerk/nextjs/server";
import { revalidatePath } from "next/cache";

export async function deleteAdoptionPost(postId: string) {
  const clerkUser = await currentUser();
  if (!clerkUser) throw new Error("Unauthorized");

  const user = await prisma.user.findUnique({ where: { clerkId: clerkUser.id } });
  if (!user) throw new Error("User not found");

  // Only delete if the post belongs to the user
  await prisma.adoptionPost.delete({
    where: { 
      id: postId,
      ownerId: user.id 
    },
  });

  revalidatePath("/adoption");
}