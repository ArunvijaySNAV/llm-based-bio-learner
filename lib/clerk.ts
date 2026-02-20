import { clerkClient } from "@clerk/nextjs/server"

export async function getCurrentUser() {
  const { userId } = await import("@clerk/nextjs/server").then(m => m.auth())
  
  if (!userId) {
    return null
  }
  
  const user = await clerkClient().users.getUser(userId)
  return user
}
