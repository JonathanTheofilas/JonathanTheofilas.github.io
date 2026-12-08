/**
 * Site-wide copy. Everything that isn't a project card lives here; edit this
 * file, not the components.
 */

export const site = {
  name: "Jonathan Theofilas",
  firstName: "Jonathan",
  lastName: "Theofilas",
  monogram: "JT",
  location: "Melbourne",
  role: "Software engineer",
  url: "https://jonathantheofilas.github.io",

  hero: {
    lede: "Software engineer in Melbourne, building systems, cloud backends and AR.",
    tableHint:
      "Click a card in your hand, or drag one onto the table. Click the deck to shuffle.",
  },

  experience: {
    heading: "What I build at work",
    lede: "Seven products I’ve built or helped build, without the proprietary detail.",
    items: [
      {
        title: "AI voice agent platform",
        role: "Lead engineer",
        blurb:
          "Answers phone calls for many businesses at once: live transcription, an LLM that talks and uses tools, synthetic speech, then a summary, urgency rating and email after every call.",
        tags: ["FastAPI", "PostgreSQL", "React/TS", "Twilio", "Azure"],
      },
      {
        title: "AI revenue operating system",
        role: "Lead engineer",
        blurb:
          "Ten AI agents watch the news, enrich contacts, draft outreach and coach deals, with frequency caps and a person’s approval before anything is sent.",
        tags: ["FastAPI", "PostgreSQL", "React", "LLM agents"],
      },
      {
        title: "Mobility reporting portal",
        role: "Lead engineer",
        blurb:
          "Turns a carrier billing export into a 12-slide deck, an Excel workbook and a Word report in about 15 seconds, in a multi-tenant portal where each customer sees only their own data.",
        tags: ["Python", "Next.js", "PostgreSQL", "Docker"],
      },
      {
        title: "Cloud computer for AI agents",
        role: "Feature owner",
        blurb:
          "A cloud computer per person where an AI agent works in a real browser and terminal. Every tool call is checked against policy first, and runners are wiped between leases.",
        tags: ["Claude Agent SDK", "Docker", "WebSockets", "Azure"],
      },
      {
        title: "Platform monitor",
        role: "Sole engineer",
        blurb:
          "Health, history and alerts for every product the team runs, pulled from GitHub, Azure and Cloudflare, with Entra sign-in, email and SMS alerts, and a view for the office TV.",
        tags: ["FastAPI", "React", "Bicep", "Azure"],
      },
      {
        title: "Phishing simulation platform",
        role: "Contributor",
        blurb:
          "Cyber teams run phishing drills over email, SMS, voice and chat. I added campaign results with CSV export, simulated sign-in pages and per-step sender profiles.",
        tags: ["FastAPI", "Celery", "GoPhish", "Azure"],
      },
      {
        title: "Ticket redaction for compliance",
        role: "Lead engineer",
        blurb:
          "Removes customers’ personal details from helpdesk tickets once they’re solved. I built the detection engine, then tested what each helpdesk platform lets an app remove.",
        tags: ["Python", "HubSpot API", "Compliance"],
      },
    ],
  },

  about: {
    heading: "From a C database to a Quest headset",
    body: [
      "I’m a software engineer in Melbourne working across systems, cloud, and AR, from a database engine written in C to an augmented-reality app for the Meta Quest 3.",
      "Day to day I build AI-heavy platforms: telephony backends, multi-agent LLM pipelines, and the boring-but-critical automation that keeps them honest.",
    ],
    suitsCaption: "The four suits in the deck",
  },

  skills: {
    heading: "Chips I play most",
    items: ["Python", "C / C++", "TypeScript", "AWS", "React", "Node", "Docker"],
  },

  contact: {
    heading: "Get in touch",
    lede: "LinkedIn is the quickest way to reach me. The code lives on GitHub.",
    linkedin: "https://www.linkedin.com/in/jonathan-theofilas-9454732b7",
    github: "https://github.com/JonathanTheofilas",
  },
} as const;
