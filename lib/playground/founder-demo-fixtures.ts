export const audiences = {
  clinic: "Clinic teams",
  home: "Home users",
  purchasing: "Purchasing teams",
} as const
export type Audience = keyof typeof audiences

export const methods = {
  waitlist: "Waitlist test",
  interview: "Customer interview",
  usability: "Usability test",
} as const
export type CampaignMethod = keyof typeof methods

export const scenarios = {
  setup: {
    title: "First-time setup",
    assumption: "A clinic team can tell when the kit is ready without asking for help.",
    method: "usability",
    nextTest: "Give testers the unopened kit and record where they stop or ask for help.",
  },
  demand: {
    title: "Willingness to pilot",
    assumption: "Clinic teams will commit time to trial the kit when the setup takes under 10 minutes.",
    method: "waitlist",
    nextTest: "Offer a time-bound pilot and count who agrees to a specific start date.",
  },
  switching: {
    title: "Switching from another tool",
    assumption: "Teams will switch if the kit fits into their existing handoff routine.",
    method: "interview",
    nextTest: "Ask teams to walk through a recent handoff and show where they would use the kit.",
  },
} as const
export type ScenarioId = keyof typeof scenarios

export const personas = {
  operations: { label: "Clinic operations lead", audience: "clinic", priority: "Staff time and a repeatable handoff" },
  patient: { label: "Home user", audience: "home", priority: "Clear instructions and reassurance" },
  buyer: { label: "Purchasing manager", audience: "purchasing", priority: "Cost, support and an exit from a pilot" },
} as const
export type PersonaId = keyof typeof personas

type Reaction = { verdict: "Interested" | "Hesitant" | "Needs proof"; quote: string; friction: string }
export const reactions: Record<ScenarioId, Record<PersonaId, Reaction>> = {
  setup: {
    operations: { verdict: "Hesitant", quote: "I can schedule the setup. I need staff to know when the kit is ready for the next handoff.", friction: "The ready state could be mistaken for a connection in progress." },
    patient: { verdict: "Hesitant", quote: "I would wait for a message that tells me I finished. The light on its own is hard to interpret.", friction: "The confirmation depends on a single visual cue." },
    buyer: { verdict: "Needs proof", quote: "I’d like to see a first-time user finish before we decide what training we need.", friction: "Training effort has yet to be measured." },
  },
  demand: {
    operations: { verdict: "Interested", quote: "I can give one shift a week to try it if we agree up front on what staff will measure.", friction: "Interest depends on having a named owner and a defined trial." },
    patient: { verdict: "Hesitant", quote: "I’d try it if I knew how long the trial lasts and who I can ask a question.", friction: "The time commitment and support contact are unclear." },
    buyer: { verdict: "Needs proof", quote: "Quote the pilot cost and tell me what success looks like before I put it on the calendar.", friction: "The offer leaves cost and success criteria open." },
  },
  switching: {
    operations: { verdict: "Needs proof", quote: "Show me how it works on the busiest shift, when nobody has time for a second workflow.", friction: "A duplicate handoff could add more work than it removes." },
    patient: { verdict: "Interested", quote: "I’d switch if the instructions were easier to follow and I could start again if I made a mistake.", friction: "The current setup flow doesn’t demonstrate recovery." },
    buyer: { verdict: "Hesitant", quote: "I’d want to know what happens to the existing equipment and who handles the changeover.", friction: "There is no clear migration or exit plan." },
  },
}

export const sampleRounds = {
  waitlist: [
    { reached: 36, interested: 7, note: "Several prospects asked for a named support contact before committing to the next step." },
    { reached: 28, interested: 6, note: "A shorter description of the pilot prompted more questions about the start date." },
    { reached: 42, interested: 8, note: "The strongest interest came from prospects that already had a trial owner." },
  ],
  interview: [
    { reached: 8, interested: 3, note: "Prospects asked who owns the handoff when a team member is unavailable." },
    { reached: 6, interested: 2, note: "A concrete example of a recent handoff led to more useful follow-up questions." },
    { reached: 10, interested: 4, note: "Prospects who could name a first use were more willing to set up a follow-up." },
  ],
  usability: [
    { reached: 10, interested: 4, note: "Several testers mistook the connection light for the ready status. The clearest request was a written confirmation." },
    { reached: 8, interested: 5, note: "Testers asked to see the confirmation in the setup instructions as well as on the device." },
    { reached: 12, interested: 7, note: "Most testers asked fewer questions after seeing a plain-language confirmation." },
  ],
} satisfies Record<CampaignMethod, { reached: number; interested: number; note: string }[]>

export const specialists = [
  { role: "Medical device lawyer", topic: "Legal and regulatory questions", name: "Maya Rao", avatar: "vibrent_3", agenda: "Bring your draft product claims and partnership questions to discuss with counsel." },
  { role: "Practicing physician", topic: "Clinical workflow advice", name: "Samir Patel", avatar: "vibrent_4", agenda: "Walk through device setup and ask where it would fit into a clinic visit." },
  { role: "3D product design engineer", topic: "Equipment modeling and design", name: "Jordan Lee", avatar: "vibrent_5", agenda: "Review the enclosure sketches, controls and CAD handoff for the prototype." },
  { role: "Medical hardware sourcing specialist", topic: "Suppliers and manufacturing", name: "Alex Morgan", avatar: "vibrent_6", agenda: "Discuss supplier introductions, component availability and prototype lead times." },
] as const

export const demoScanTesters = [
  { name: "Priya Shah", focus: "Clinic device setup", background: "Clinical operations tester", avatar: "vibrent_1", evidence: "In the sample session, Priya flagged that the connection light and the ready light were easy to confuse." },
  { name: "Morgan Ellis", focus: "Home setup and accessibility", background: "Accessibility and onboarding tester", avatar: "vibrent_7", evidence: "In the sample session, Morgan looked for a plain-language confirmation after connecting the device." },
] as const

export const candidates = [
  { id: "leah", name: "Leah Morgan", avatar: "vibrent_2", role: "Clinic operations lead", organization: "Ridgeview Care", audience: "clinic", readiness: "Ready for a two-week trial", detail: "Runs intake and discharge handoffs for a small clinic team. Can assign a trial owner and collect staff feedback." },
  { id: "ravi", name: "Ravi Shah", avatar: "vibrent_8", role: "Care coordinator", organization: "Alder Community Health", audience: "clinic", readiness: "Available for an introductory session", detail: "Coordinates equipment handoff across weekday shifts. Wants to see how staff confirm a kit is ready." },
  { id: "ines", name: "Ines Silva", avatar: "vibrent_9", role: "Clinic service manager", organization: "Meadow Practice", audience: "clinic", readiness: "Can review a setup prototype", detail: "Maintains training materials for new staff. Can compare instructions in a short walkthrough." },
  { id: "jules", name: "Jules Hart", avatar: "vibrent_10", role: "Home equipment user", organization: "Independent participant", audience: "home", readiness: "Available for a setup walkthrough", detail: "Has experience setting up unfamiliar equipment at home. Prefers plain-language instructions." },
  { id: "noor", name: "Noor Ellis", avatar: "vibrent_11", role: "Purchasing lead", organization: "Mereway Group", audience: "purchasing", readiness: "Available to review a pilot offer", detail: "Compares vendor terms and support plans. Can review costs and the steps needed to start or end a trial." },
] as const
export type CandidateId = (typeof candidates)[number]["id"]

export const benchmarks = [
  { id: "harbor", name: "Harbor Home", segment: "Home monitoring", position: "Guided setup", offer: "Self-serve onboarding and a printed quick-start guide.", initials: "HH" },
  { id: "field", name: "Field Medical", segment: "Clinic operations", position: "Staff handoff", offer: "Team-oriented onboarding with a named clinic contact.", initials: "FM" },
  { id: "relay", name: "Relay Care Systems", segment: "Device programs", position: "Pilot support", offer: "A defined trial period and a shared rollout checklist.", initials: "RC" },
] as const
export type BenchmarkId = (typeof benchmarks)[number]["id"]

type MarketUpdate = {
  source: BenchmarkId | "market"
  category: "Offer" | "Positioning" | "Market"
  title: string
  detail: string
}

export const marketSnapshots: { label: string; updates: MarketUpdate[] }[] = [
  {
    label: "Baseline",
    updates: [
      { source: "harbor", category: "Positioning", title: "Harbor Home puts setup time first", detail: "The sample product page leads with the time needed to get started. Test whether your audience also makes setup time a deciding factor." },
      { source: "field", category: "Offer", title: "Field Medical bundles team onboarding", detail: "A starter package includes a staff walkthrough. Compare the level of support your pilot prospects expect." },
      { source: "market", category: "Market", title: "Pilot buyers ask for clear trial ownership", detail: "In this sample market note, buyers want a named owner and a short checklist before considering a pilot." },
    ],
  },
  {
    label: "Offer changes",
    updates: [
      { source: "relay", category: "Offer", title: "Relay Care Systems introduces a two-week trial", detail: "The sample trial includes a start date and a review call. Test whether a shorter commitment increases interest." },
      { source: "harbor", category: "Positioning", title: "Harbor Home shows the setup flow", detail: "The sample product page adds a walkthrough. Compare a written guide with the same steps shown in context." },
      { source: "market", category: "Market", title: "Teams compare the support included in trials", detail: "The sample buyer notes distinguish between a named contact and a general inbox." },
    ],
  },
  {
    label: "New positioning",
    updates: [
      { source: "field", category: "Positioning", title: "Field Medical leads with shift-to-shift handoff", detail: "The sample message focuses on who owns setup when a shift changes. Ask your prospects to describe their current handoff." },
      { source: "relay", category: "Offer", title: "Relay Care Systems adds a trial exit checklist", detail: "The sample offer spells out how a prospect can end the pilot and return the equipment." },
      { source: "market", category: "Market", title: "Buyers ask what a successful trial measures", detail: "The sample market note highlights setup completion and staff time as questions to ask before a trial." },
    ],
  },
]
