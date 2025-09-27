import AuthForm from "@/components/auth-form"

export default function RegisterPage() {
  return (
    <main className="max-w-screen-sm mx-auto p-6 space-y-6">
      <AuthForm mode="register" />
    </main>
  )
}
