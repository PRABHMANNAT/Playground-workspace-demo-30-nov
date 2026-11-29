import { redirect } from "next/navigation"
import { getRole, getSessionUser } from "@/lib/auth"
import { signInHref } from "@/lib/playground/routes"
import { getRecruiterCandidates, getRecruiterProfile } from "@/lib/profile/recruiter"
import { isSupabaseConfigured } from "@/lib/supabase/config"
import RecruiterHome from "../recruiter-home"

export default async function RecruiterDirectoryPage() {
  if (!isSupabaseConfigured()) return <RecruiterHome recruiter={null} candidates={[]} setupRequired />

  const user = await getSessionUser()
  if (!user) redirect(signInHref("founder", "/recruiter/directory"))
  if (getRole(user) !== "recruiter") redirect("/tester")

  const [recruiter, candidates] = await Promise.all([getRecruiterProfile(), getRecruiterCandidates()])
  return <RecruiterHome recruiter={recruiter} candidates={candidates} />
}
