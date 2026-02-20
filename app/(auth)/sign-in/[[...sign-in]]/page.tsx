import { SignIn } from "@clerk/nextjs"

export default function SignInPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-biotech-teal/10 via-biotech-cyan/10 to-biotech-soft-green/10">
      <div className="card-glass p-8 w-full max-w-md">
        <SignIn 
          appearance={{
            elements: {
              rootBox: "mx-auto",
              card: "shadow-none bg-transparent",
            },
          }}
        />
      </div>
    </div>
  )
}
