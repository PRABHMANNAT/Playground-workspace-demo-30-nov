import { createClient } from "@supabase/supabase-js"
import { demoAccounts, demoPassword } from "../lib/playground/demo-accounts.ts"

const url = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "http://localhost:54321")
const key = process.env.SUPABASE_SERVICE_ROLE_KEY
if (!["localhost", "127.0.0.1", "[::1]"].includes(url.hostname) || !["https:", "http:"].includes(url.protocol)) {
  throw new Error("Demo accounts can only be seeded into a loopback Supabase instance.")
}
if (!key) throw new Error("Set the local SUPABASE_SERVICE_ROLE_KEY before seeding.")

const admin = createClient(url.origin, key, {
  auth: { autoRefreshToken: false, persistSession: false },
})

const accounts = [
  { email: demoAccounts.founder, name: "Demo Founder", role: "recruiter" },
  { email: demoAccounts.tester, name: "Demo Tester", role: "student" },
]

for (const account of accounts) {
  const { error } = await admin.auth.admin.createUser({
    email: account.email,
    password: demoPassword,
    email_confirm: true,
    user_metadata: { role: account.role, full_name: account.name },
  })
  if (error?.code === "email_exists" || error?.code === "user_already_exists") {
    console.log(account.email + " already exists. Its password was kept.")
    continue
  }
  if (error) throw error
  console.log("Created " + account.email)
}
