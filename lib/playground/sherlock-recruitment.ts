import { candidates, specialists } from "./founder-demo-fixtures"
import { founderDemoRoutes as routes } from "./routes"

export type SearchFocus = "claims" | "clinic" | "hardware"
export const focusLabels = {
  claims: "Medical claims",
  clinic: "Clinic pilot",
  hardware: "Technical feasibility",
} satisfies Record<SearchFocus, string>

export function readFocus(brief: string): SearchFocus {
  if (/law|legal|claim|regulat|verify|verification|consent/i.test(brief)) return "claims"
  if (/engineer|tech|hardware|enclosure|CAD|prototype|manufactur|3d/i.test(brief)) return "hardware"
  return "clinic"
}

export const questions = {
  claims: {
    artifact: "What could counsel review today?",
    samples: ["Draft device claims", "Pilot consent form"],
    decision: "What decision should their review help you make?",
    outcomes: ["Revise the product wording", "Set the scope of a clinic pilot"],
  },
  clinic: {
    artifact: "What can a tester actually try in a session?",
    samples: ["Unbox a working kit", "Walk through the setup screens"],
    decision: "What would make the pilot worth expanding?",
    outcomes: ["Staff finish setup unaided", "A clinic commits to a second trial"],
  },
  hardware: {
    artifact: "Which artifact can an engineer inspect?",
    samples: ["Enclosure CAD files", "A working bench prototype"],
    decision: "Which uncertainty could stop the next build?",
    outcomes: ["Fit and assembly tolerances", "Component supply and lead times"],
  },
} as const

const expert = (index: number, reason: string) => {
  const person = specialists[index]
  return { ...person, reason, action: "Plan a call", href: routes.connections + "?expert=" + encodeURIComponent(person.role) }
}
const tester = (index: number, reason: string) => {
  const person = candidates[index]
  return { ...person, reason, action: "View tester", href: routes.pilots + "?candidate=" + person.id }
}

export function findSampleMatches(focus: SearchFocus, detail: string) {
  if (focus === "hardware") {
    const design = expert(2, "Review enclosure geometry and identify the first bench test.")
    const supply = expert(3, "Check component availability and alternatives for a pilot batch.")
    return [/supply|component|supplier|lead time/i.test(detail) ? supply : design,
      /supply|component|supplier|lead time/i.test(detail) ? design : supply,
      tester(2, "Try a prototype handoff and flag controls that are hard to use.")]
  }
  if (focus === "claims") return [
    expert(0, /consent/i.test(detail) ? "Discuss the consent draft and questions for a pilot partner." : "Review the draft claims and flag wording to discuss before the pilot."),
    expert(1, "Walk through how a clinician would interpret the intended use."),
    tester(0, "Check how the proposed pilot fits a clinic’s handoff routine."),
  ]
  return [tester(0, "Can name a trial owner and observe the first staff handoff."),
    tester(1, "Can test setup across shifts and document where staff need help."),
    expert(1, "Review where the proposed workflow fits into a consultation.")]
}

export const previewPeople = [...specialists, ...candidates]
