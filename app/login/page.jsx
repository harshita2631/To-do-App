import AuthForm from "@/components/auth-form"

export default function LoginPage() {
  return (
    <main className="max-w-screen-sm mx-auto p-6 space-y-6">
      <AuthForm mode="login" />
    </main>
  )
}
