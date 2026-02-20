import { SignUp } from "@clerk/nextjs"

export default function SignUpPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-biotech-teal/10 via-biotech-cyan/10 to-biotech-soft-green/10">
      <div className="card-glass p-8 w-full max-w-md">
        <SignUp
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
