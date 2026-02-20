"use client"

import { useUser } from "@clerk/nextjs"
import { UserProfile } from "@clerk/nextjs"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { User } from "lucide-react"

export default function ProfilePage() {
    const { user } = useUser()

    return (
        <div className="space-y-6 p-6">
            <div>
                <h1 className="text-3xl font-bold mb-2">Profile</h1>
                <p className="text-muted-foreground">Manage your account settings</p>
            </div>

            <div className="max-w-2xl">
                <UserProfile
                    appearance={{
                        elements: {
                            rootBox: "w-full",
                            card: "shadow-none border rounded-xl bg-card",
                        },
                    }}
                />
            </div>
        </div>
    )
}
