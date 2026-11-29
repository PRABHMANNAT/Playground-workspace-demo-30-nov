import { randomBytes } from "node:crypto"
import { appendFileSync, existsSync, readFileSync } from "node:fs"
import { fileURLToPath } from "node:url"

const target = fileURLToPath(new URL("../.env.local", import.meta.url))
const previous = existsSync(target) ? readFileSync(target, "utf8") : ""

if (/^\s*PLAYGROUND_LOCAL_DEMO_SECRET\s*=/m.test(previous)) {
  console.log("Local demo setup already exists.")
} else {
  const prefix = previous.length && !previous.endsWith("\n") ? "\n" : ""
  appendFileSync(target, prefix + "PLAYGROUND_LOCAL_DEMO_SECRET=" + randomBytes(32).toString("hex") + "\n", { mode: 0o600 })
  console.log("Enabled local demo login. Restart the development server.")
}
