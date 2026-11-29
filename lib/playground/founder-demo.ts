import { audiences, candidates, personas, reactions, sampleRounds, scenarios, type Audience, type BenchmarkId, type CampaignMethod, type CandidateId, type PersonaId, type ScenarioId } from "./founder-demo-fixtures"
import { founderDemoRoutes } from "./routes"

export type ProductDraft = { name: string; audience: Audience; goal: string }
export type CampaignDraft = { name: string; audience: Audience; method: CampaignMethod; assumption: string; target: number }
export type CampaignStatus = "draft" | "running" | "completed"
export type PilotStage = "shortlisted" | "invited" | "confirmed"
export type EvidenceSource = "campaign" | "simulation" | "pilot"

type CampaignRound = { id: string; at: string; reached: number; interested: number; note: string }
export type Campaign = CampaignDraft & {
  id: string
  status: CampaignStatus
  rounds: CampaignRound[]
  sourceRunId?: string
}

export type SimulationRun = { id: string; at: string; persona: PersonaId; scenario: ScenarioId; assumption: string }
type PilotEvent = { candidateId: CandidateId; stage: PilotStage; at: string }
export type DemoCall = { specialistRole: string; date: string; time: string }

export type DemoProduct = ProductDraft & {
  id: string
  campaigns: Campaign[]
  runs: SimulationRun[]
  pilotEvents: PilotEvent[]
}

export type DemoState = {
  version: 1
  productId: string
  products: DemoProduct[]
  watchlist: BenchmarkId[]
  snapshot: number
  calls: DemoCall[]
}

export const pilotStages = {
  shortlisted: "Shortlisted",
  invited: "Demo invite logged",
  confirmed: "Confirmed",
} satisfies Record<PilotStage, string>
const pilotNotes = {
  shortlisted: "This prospect matches the audience for the product.",
  invited: "A sample pilot invitation was logged.",
  confirmed: "A commitment to try the product was recorded in the demo.",
} satisfies Record<PilotStage, string>

export const campaignStatuses = { draft: "Draft", running: "Running", completed: "Completed" } as const
export const evidenceSources = { campaign: "Campaign responses", simulation: "Simulation", pilot: "Pilot recruitment" } as const

const baselineCampaignId = "kit-interest-check"

export const initialDemoState: DemoState = {
  version: 1,
  productId: "home-monitoring-kit",
  products: [{
    id: "home-monitoring-kit",
    name: "Home monitoring kit",
    audience: "clinic",
    goal: "Find out if clinic teams can set up the kit and tell when it’s ready for handoff.",
    runs: [],
    pilotEvents: [],
    campaigns: [{
      id: baselineCampaignId,
      name: "Product page interest check",
      method: "waitlist",
      status: "completed",
      audience: "clinic",
      assumption: "Clinic teams will ask to learn more after seeing how the kit fits into a handoff.",
      target: 15,
      rounds: [
        { id: "kit-interest-first", at: "2026-11-19T10:00:00Z", reached: 58, interested: 11, note: "Clinic leads asked where they could see the device’s handoff status." },
        { id: "kit-interest-second", at: "2026-11-24T10:00:00Z", reached: 38, interested: 7, note: "Prospects wanted to know who supports the kit during the first week." },
      ],
    }],
  }],
  watchlist: ["harbor"],
  snapshot: 0,
  calls: [],
}

export const demoStorageKey = "playground:founder-demo:1"

export function restoreDemoState(raw: string | null): DemoState {
  if (!raw) return initialDemoState

  const stored: Partial<DemoState> | null = JSON.parse(raw)
  if (stored?.version !== 1 || !Array.isArray(stored.products) ||
      !stored.products.some((product) => product.id === stored.productId) ||
      !stored.products.every((product) => Array.isArray(product.campaigns) &&
        Array.isArray(product.runs) && Array.isArray(product.pilotEvents)) ||
      !Array.isArray(stored.watchlist) || !Array.isArray(stored.calls) ||
      !Number.isInteger(stored.snapshot)) return initialDemoState

  return stored as DemoState
}

export type DemoAction =
  | { type: "restore"; state: DemoState }
  | { type: "select-product"; id: string }
  | { type: "save-product"; id: string; product: ProductDraft }
  | { type: "save-campaign"; productId: string; id: string; campaign: CampaignDraft; sourceRunId?: string }
  | { type: "campaign-status"; productId: string; id: string; status: "running" | "completed" }
  | { type: "campaign-round"; productId: string; campaignId: string; id: string; at: string }
  | { type: "save-run"; productId: string; run: SimulationRun }
  | { type: "pilot-stage"; productId: string; event: PilotEvent }
  | { type: "toggle-watch"; id: BenchmarkId }
  | { type: "set-snapshot"; snapshot: number }
  | { type: "plan-call"; call: DemoCall }
  | { type: "remove-call"; date: string; time: string }

function updateProduct(state: DemoState, id: string, update: (product: DemoProduct) => DemoProduct): DemoState {
  return { ...state, products: state.products.map((product) => product.id === id ? update(product) : product) }
}

function updateCampaign(state: DemoState, productId: string, id: string, update: (campaign: Campaign) => Campaign): DemoState {
  return updateProduct(state, productId, (product) => ({
    ...product, campaigns: product.campaigns.map((campaign) => campaign.id === id ? update(campaign) : campaign),
  }))
}

export function stageFor(product: DemoProduct, candidateId: CandidateId) {
  return product.pilotEvents.find((event) => event.candidateId === candidateId)?.stage
}

export function demoReducer(state: DemoState, action: DemoAction): DemoState {
  switch (action.type) {
    case "restore":
      return action.state
    case "select-product":
      return state.products.some(({ id }) => id === action.id) ? { ...state, productId: action.id } : state
    case "save-product":
      if (state.products.some(({ id }) => id === action.id)) {
        return updateProduct(state, action.id, (product) => ({ ...product, ...action.product }))
      }
      return {
        ...state,
        productId: action.id,
        products: [...state.products, { id: action.id, ...action.product, campaigns: [], runs: [], pilotEvents: [] }],
      }
    case "save-campaign":
      return updateProduct(state, action.productId, (product) => {
        const existing = product.campaigns.find((campaign) => campaign.id === action.id)
        if (existing) {
          return existing.status === "draft" ? {
            ...product,
            campaigns: product.campaigns.map((campaign) =>
              campaign.id === action.id ? { ...campaign, ...action.campaign } : campaign),
          } : product
        }
        if (action.sourceRunId && product.campaigns.some((campaign) => campaign.sourceRunId === action.sourceRunId)) return product
        return {
          ...product,
          campaigns: [{
            ...action.campaign, id: action.id, sourceRunId: action.sourceRunId, status: "draft", rounds: [],
          }, ...product.campaigns],
        }
      })
    case "campaign-status":
      return updateCampaign(state, action.productId, action.id, (campaign) => {
        const from = action.status === "running" ? "draft" : "running"
        return campaign.status === from ? { ...campaign, status: action.status } : campaign
      })
    case "campaign-round":
      return updateCampaign(state, action.productId, action.campaignId, (campaign) => {
        const nextRound = sampleRounds[campaign.method][campaign.rounds.length]
        if (campaign.status !== "running" || !nextRound) return campaign
        return { ...campaign, rounds: [...campaign.rounds, { ...nextRound, id: action.id, at: action.at }] }
      })
    case "save-run":
      return updateProduct(state, action.productId, (product) => ({ ...product, runs: [action.run, ...product.runs] }))
    case "pilot-stage":
      return updateProduct(state, action.productId, (product) => {
        const current = stageFor(product, action.event.candidateId)
        const next = current === "shortlisted" ? "invited" : current === "invited" ? "confirmed" : "shortlisted"
        if (!current && !candidates.some(({ id, audience }) => id === action.event.candidateId && audience === product.audience)) return product
        if (current === "confirmed" || next !== action.event.stage) return product
        return { ...product, pilotEvents: [action.event, ...product.pilotEvents] }
      })
    case "toggle-watch":
      return {
        ...state,
        watchlist: state.watchlist.includes(action.id)
          ? state.watchlist.filter((id) => id !== action.id)
          : [...state.watchlist, action.id],
      }
    case "set-snapshot":
      return { ...state, snapshot: action.snapshot }
    case "plan-call":
      if (state.calls.some(({ date, time }) => date === action.call.date && time === action.call.time)) return state
      return {
        ...state,
        calls: [...state.calls, action.call].sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time)),
      }
    case "remove-call":
      return { ...state, calls: state.calls.filter(({ date, time }) => date !== action.date || time !== action.time) }
  }
}

export function summarizeRounds(rounds: CampaignRound[]) {
  let reached = 0
  let interested = 0
  for (const round of rounds) {
    reached += round.reached
    interested += round.interested
  }
  return { reached, interested, interestRate: percent(interested, reached) }
}

export function percent(part: number, total: number) {
  return total ? Math.round(100 * part / total) : null
}

export function formatRate(rate: number | null) {
  return rate === null ? "—" : rate + "%"
}

export function productMetrics(product: DemoProduct) {
  const stages = candidates.map(({ id }) => stageFor(product, id))
  const confirmed = stages.filter((stage) => stage === "confirmed").length
  const invited = confirmed + stages.filter((stage) => stage === "invited").length
  return {
    ...summarizeRounds(product.campaigns.flatMap((campaign) => campaign.rounds)),
    shortlisted: stages.filter((stage) => stage === "shortlisted").length,
    invited,
    confirmed,
  }
}

export type EvidenceRecord = { id: string; at: string; source: EvidenceSource; title: string; detail: string; context: string; href: string }

export function campaignHref(id: string) {
  return founderDemoRoutes.campaigns + "?campaign=" + encodeURIComponent(id)
}

export function simulationHref(id: string) {
  return founderDemoRoutes.sandbox + "?run=" + encodeURIComponent(id)
}

export function evidenceFor(product: DemoProduct): EvidenceRecord[] {
  const campaignRecords = product.campaigns.flatMap((campaign): EvidenceRecord[] =>
    campaign.rounds.map((round) => ({
      id: round.id, at: round.at, source: "campaign", title: campaign.name,
      context: `${round.interested} of ${round.reached} showed interest`,
      detail: round.note, href: campaignHref(campaign.id),
    })))
  const simulationRecords = product.runs.map((run): EvidenceRecord => ({
    id: run.id, at: run.at, source: "simulation", title: scenarios[run.scenario].title,
    context: personas[run.persona].label,
    detail: reactions[run.scenario][run.persona].friction,
    href: simulationHref(run.id),
  }))
  const pilotRecords = product.pilotEvents.flatMap((event): EvidenceRecord[] => {
    const candidate = candidates.find(({ id }) => id === event.candidateId)
    if (!candidate) return []
    return [{
      id: candidate.id + "-" + event.stage, at: event.at, source: "pilot",
      title: candidate.name + " · " + pilotStages[event.stage],
      context: candidate.organization, detail: pilotNotes[event.stage],
      href: founderDemoRoutes.pilots + "?candidate=" + encodeURIComponent(candidate.id),
    }]
  })
  return [...campaignRecords, ...simulationRecords, ...pilotRecords].sort((a, b) => b.at.localeCompare(a.at))
}

const evidenceDate = new Intl.DateTimeFormat("en", { month: "short", day: "numeric" })

export function shortDate(date: string) {
  return evidenceDate.format(new Date(date))
}

export function nextDecision(product: DemoProduct) {
  const metrics = productMetrics(product)
  const running = product.campaigns.find(({ status, rounds }) => status === "running" && !rounds.length)
  const latestRun = product.runs[0]
  const campaignFromRun = latestRun && product.campaigns.find(({ sourceRunId }) => sourceRunId === latestRun.id)
  const draft = campaignFromRun?.status === "draft" ? campaignFromRun : product.campaigns.find(({ status }) => status === "draft")
  const hasNewResponses = product.campaigns.some(({ id, rounds }) => id !== baselineCampaignId && rounds.length > 0)

  if (running) return {
    title: "Collect the first campaign responses",
    detail: `${running.name} is running in the demo. Add a sample response batch to see how the outcome reads.`,
    action: "Open running campaign",
    href: campaignHref(running.id),
  }
  if (draft) return {
    title: "Set the threshold before you launch",
    detail: `Your draft uses a ${draft.target}% interest target. Decide what you’ll do if the results fall short.`,
    action: "Review campaign draft",
    href: campaignHref(draft.id),
  }
  if (latestRun && !campaignFromRun) return {
    title: "Turn a simulated reaction into an experiment",
    detail: reactions[latestRun.scenario][latestRun.persona].friction,
    action: "Use the simulation",
    href: simulationHref(latestRun.id),
  }
  if (metrics.invited > metrics.confirmed) return {
    title: "Ask for a pilot commitment",
    detail: "A prospect who agrees to try the product is a stronger signal. Ask who will own the trial and when they can start.",
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  if (metrics.shortlisted) return {
    title: "Decide who gets a pilot invite",
    detail: "Review the shortlist for a prospect who can run the trial and report back.",
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  if (metrics.confirmed) return {
    title: "Review what turned interest into commitment",
    detail: `${metrics.confirmed} demo ${metrics.confirmed === 1 ? "pilot is" : "pilots are"} confirmed. Read the feedback before changing your offer.`,
    action: "Review evidence",
    href: founderDemoRoutes.evidence,
  }
  if (hasNewResponses) return {
    title: "Find a prospect who can run a pilot",
    detail: `Look for someone in ${audiences[product.audience].toLowerCase()} who can own a trial and report back.`,
    action: "Open pilot recruitment",
    href: founderDemoRoutes.pilots,
  }
  return {
    title: "Test your riskiest assumption",
    detail: "Start with one thing customers need to understand, want or do. Try it with a sample persona.",
    action: "Open Sherlock Sandbox",
    href: founderDemoRoutes.sandbox,
  }
}
