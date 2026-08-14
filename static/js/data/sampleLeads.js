// Fixed sample dataset for the public static demo (job-discovery-demo). All companies, names,
// and posts below are fictional — sanitized/invented for demo purposes, not copied from the real
// V1 app's runtime data. Schema matches the production lead record shape (job-discovery's
// data/leads.json / CLAUDE.md "Data model") so the real production views/modules can render these
// leads with zero changes.
//
// postedAt is computed relative to "now" (via hoursAgo()) rather than hardcoded, so relative
// timestamps ("4h ago", "2d ago") stay fresh no matter when a visitor loads the demo, and so the
// dataset always reads as "posted within the past week" per the fixed demo search scenario.

function hoursAgo(hours) {
  return new Date(Date.now() - hours * 60 * 60 * 1000).toISOString();
}

const LEAD_TEMPLATES = [
  {
    id: "demo-lead-1",
    title: "Senior Product Designer, Growth",
    company: "Northwind Analytics",
    location: "Toronto, ON",
    workArrangement: "Hybrid",
    posterName: "Priya Chandran",
    posterTitle: "Director of Design at Northwind Analytics",
    hoursAgo: 26,
    postText:
      "We're hiring a Senior Product Designer to join our Growth team in Toronto 🇨🇦 You'll own end-to-end design for onboarding and activation experiments, partner directly with PMs and data science, and help shape how a 40-person product org thinks about growth. Hybrid, 2 days/week in our downtown Toronto office. Portfolio with process (not just polish) appreciated. Link in comments 👇 #productdesign #hiring #toronto",
    destinationLabel: "View Original Post",
    aiFit: "strong",
    aiRationale:
      "Direct hiring post from the hiring manager for a senior-level product design role based in Toronto — a strong match on seniority, role, and priority location.",
  },
  {
    id: "demo-lead-2",
    title: "Senior Product Designer",
    company: "Fernbrook Health",
    location: "Remote (Canada)",
    workArrangement: "Remote",
    posterName: "Owen Baptiste",
    posterTitle: "Talent Partner at Fernbrook Health",
    hoursAgo: 4,
    postText:
      "Fernbrook Health is looking for a Senior Product Designer to help us rethink how patients navigate care. Fully remote within Canada, small design team (you'd be #3), lots of ownership over craft and process. We're especially excited about designers who've worked on complex, regulated products before — but it's not a hard requirement. Reach out or apply through the link — happy to chat informally first.",
    destinationLabel: "View Author Profile",
    aiFit: "strong",
    aiRationale:
      "Recruiter post explicitly hiring a Senior Product Designer for a fully remote Canadian role — matches seniority, role, and remote preference exactly.",
  },
  {
    id: "demo-lead-3",
    title: "Product Design Lead",
    company: "Ledger Peak",
    location: "Toronto, ON",
    workArrangement: "Hybrid",
    posterName: "Marisol Andrade",
    posterTitle: "VP of Product at Ledger Peak",
    hoursAgo: 48,
    postText:
      "Ledger Peak is hiring our first Product Design Lead — based in Toronto, hybrid. You'll build out the design function from a team of one, working closely with me and our two founding engineers. Early-stage fintech, post-seed, real budget for design. If you've led design at a small team before (or are ready to), let's talk. Job posting linked below.",
    destinationLabel: "View Job Posting",
    aiFit: "strong",
    aiRationale:
      "Senior-level individual-contributor-adjacent leadership post from the hiring executive, based in the priority Toronto location, with a clear and credible team context.",
  },
  {
    id: "demo-lead-4",
    title: "Staff Product Designer",
    company: "Anchorline Robotics",
    location: "Remote (North America)",
    workArrangement: "Remote",
    posterName: "Grace Liu",
    posterTitle: "People Ops at Anchorline Robotics",
    hoursAgo: 8,
    postText:
      "Anchorline Robotics is expanding our design team — we're hiring a Staff Product Designer to own the design system and cross-platform consistency across our fleet management software. Remote across North America (US or Canada), occasional travel to our Waterloo office for planning weeks. Come build tools that help real-world robots ship safely.",
    destinationLabel: "View Company Page",
    aiFit: "medium",
    aiRationale:
      "Role is Staff-level (slightly above the target seniority) and scoped to North America rather than Canada specifically, but remote and design-focused enough to be worth a look.",
  },
  {
    id: "demo-lead-5",
    title: "Senior Product Designer, Platform",
    company: "Kestrel Finance",
    location: "Vancouver, BC",
    workArrangement: "Hybrid",
    posterName: "Devon Okafor",
    posterTitle: "Technical Recruiter at Kestrel Finance",
    hoursAgo: 70,
    postText:
      "Kestrel Finance is looking for a Senior Product Designer to join our Platform team in Vancouver (hybrid, 3 days in-office). You'd be designing the internal tools and APIs that power our consumer lending products — lots of complex-system, B2B2C design work. Competitive comp + equity. DM me or apply directly, link below.",
    destinationLabel: "View Original Post",
    aiFit: "medium",
    aiRationale:
      "Matches seniority and role directly, but Vancouver is an acceptable rather than priority location relative to the Toronto/remote preference in this search.",
  },
  {
    id: "demo-lead-6",
    title: "Product Designer II",
    company: "Birchcroft Studio",
    location: "Toronto, ON",
    workArrangement: "Onsite",
    posterName: "Sam Whitfield",
    posterTitle: "Design Manager at Birchcroft Studio",
    hoursAgo: 118,
    postText:
      "Birchcroft Studio is growing our product design team — hiring a Product Designer II to work across our consumer app portfolio. This is an onsite role at our King West studio in Toronto, great for someone early-to-mid career who wants dedicated mentorship and a tight-knit team. Not looking for a senior hire on this one specifically, but always open to chatting.",
    destinationLabel: "View Author Profile",
    aiFit: "weak",
    aiRationale:
      "Based in the priority Toronto location, but the role reads as mid-level rather than senior, and is onsite-only with no remote or hybrid flexibility.",
  },
  {
    id: "demo-lead-7",
    title: "Senior Product Designer",
    company: "Trailmark Logistics",
    location: "United States (Remote)",
    workArrangement: "Remote",
    posterName: "Trailmark Careers",
    posterTitle: "Recruiting Team at Trailmark Logistics",
    hoursAgo: 30,
    postText:
      "We're hiring a Senior Product Designer to join Trailmark Logistics! This is a remote role open to candidates authorized to work in the United States, designing the dashboards and route-planning tools our dispatch customers rely on daily. Strong systems-thinking and B2B SaaS background preferred. Apply through the posting linked below.",
    destinationLabel: "View Job Posting",
    aiFit: "weak",
    aiRationale:
      "Seniority and role match well, but the post specifies US-only remote eligibility with no mention of Canada, so it falls outside the location scope.",
  },
  {
    id: "demo-lead-8",
    title: "Senior Product Designer, Design Systems",
    company: "Solace Health",
    location: "Remote (Canada)",
    workArrangement: "Remote",
    posterName: "Imani Reyes",
    posterTitle: "Founder & CEO at Solace Health",
    hoursAgo: 15,
    postText:
      "Personal ask: we're hiring our first dedicated Design Systems hire at Solace Health, and I'd love it to be a Senior Product Designer who's genuinely excited about the unglamorous, high-leverage work — tokens, components, documentation, adoption. Fully remote within Canada, small but mighty 6-person team. I'll personally be your closest collaborator on this one. Link in the first comment.",
    destinationLabel: "View Original Post",
    aiFit: "strong",
    aiRationale:
      "Founder-posted direct hiring signal for a senior, fully remote Canadian product design role — clear seniority and location match with high signal authenticity.",
  },
];

// Returns a fresh copy of the sample dataset with status reset to "new" and postedAt recomputed
// relative to the current time — called once when the demo's local state is first seeded or reset
// (see demoState.js), never on every render.
export function getSampleLeads() {
  return LEAD_TEMPLATES.map(({ hoursAgo: hours, ...lead }) => ({
    ...lead,
    postUrl: "",
    destinationUrl: "#",
    postedAt: hoursAgo(hours),
    status: "new",
  }));
}
