import { redirect } from "next/navigation"
import { workspaceHome } from "@/lib/playground/routes"

export default function HomePage() {
  redirect(workspaceHome.founder)
}
