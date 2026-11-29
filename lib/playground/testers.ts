export type DemoTester = {
  id: string
  name: string
  headline: string
  tone: "clay" | "sage" | "slate"
  focus: readonly string[]
  platforms: readonly string[]
  methods: readonly string[]
  about: string
}

export type DirectoryTester = Omit<DemoTester, "tone"> & { tone?: DemoTester["tone"]; demo?: boolean }

export const demoTesters: readonly DemoTester[] = [
  {
    id: "maya-chen",
    name: "Maya Chen",
    headline: "Consumer product tester",
    tone: "clay",
    focus: ["Onboarding", "Mobile apps", "Checkout"],
    platforms: ["iOS", "Android", "Mobile web"],
    methods: ["Moderated walkthroughs", "Think-aloud testing"],
    about: "Maya looks at the first few minutes of a product. She works through setup and checkout on a phone, noting where instructions are unclear and what would make the next step easier to find.",
  },
  {
    id: "jordan-okafor",
    name: "Jordan Okafor",
    headline: "Accessibility tester",
    tone: "sage",
    focus: ["Accessibility", "Screen readers", "Navigation"],
    platforms: ["Desktop web", "Mobile web"],
    methods: ["Keyboard-only walkthroughs", "Assistive technology testing"],
    about: "Jordan tests labels, focus order, and navigation with a keyboard and screen reader. Their feedback separates blockers from smaller points of friction and explains what each issue interrupts.",
  },
  {
    id: "sofia-patel",
    name: "Sofia Patel",
    headline: "B2B software tester",
    tone: "slate",
    focus: ["B2B SaaS", "Dashboards", "Team workflows"],
    platforms: ["Desktop web", "Responsive prototypes"],
    methods: ["Task-based testing", "Research interviews"],
    about: "Sofia tries the workflows people use when they adopt a new tool at work, from setting up a shared workspace to handing work to a teammate or finding a report.",
  },
]

export const testerSearchExamples = ["Onboarding", "Accessibility", "B2B SaaS"] as const
export const maxSearchLength = 160

const searchStopWords = new Set([
  "a", "an", "and", "are", "can", "find", "for", "i", "in", "is",
  "me", "my", "need", "of", "on", "people", "product", "products", "someone",
  "test", "tester", "testers", "testing", "that", "the", "to", "want", "we", "who", "with",
])

const synonyms = new Map([
  ["a11y", "accessibility"],
  ["dashboard", "dashboards"],
  ["reader", "readers"],
  ["signup", "onboarding"],
])

export function searchTerms(value: string) {
  return (value.toLowerCase().match(/[a-z0-9]+/g) ?? [])
    .filter((term) => !searchStopWords.has(term))
    .map((term) => synonyms.get(term) ?? term)
}

export function normalizeTesterQuery(value: string | undefined) {
  return (value ?? "").trim().slice(0, maxSearchLength).trimEnd()
}

export function findDemoTesters(query: string) {
  const terms = new Set(searchTerms(query))
  if (terms.size === 0) return demoTesters

  return demoTesters
    .map((tester) => {
      const searchable = new Set(searchTerms([
        tester.name, tester.headline, ...tester.focus, ...tester.platforms, ...tester.methods,
      ].join(" ")))
      const matches = Array.from(terms).filter((term) => searchable.has(term)).length
      return { tester, matches }
    })
    .filter(({ matches }) => matches > 0)
    .sort((left, right) => right.matches - left.matches)
    .map(({ tester }) => tester)
}

export function profileInitials(name: string) {
  return name.trim().split(/\s+/).filter(Boolean).slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join("")
}
