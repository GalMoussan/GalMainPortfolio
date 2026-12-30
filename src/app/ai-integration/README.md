# AI Integration Landing Page

Fixed-price AI automation services landing page with vertical variation architecture. Like the home
page, it is one scroll-driven film (`SERVICES_REEL` in `src/lib/sequenceConfig.ts`) with the content
scrolling over it in five chapters: the offer, the work, the difference, how it works, and who builds it.

## Architecture

### Directory Structure

```
src/app/ai-integration/
├── [[...vertical]]/           # Catch-all route for vertical variations
│   └── page.tsx               # The film and its chapters, generateMetadata, JSON-LD
├── layout.tsx                 # Site chrome (Nav with the services links), Footer, Analytics, ScrollDepthTracker
├── opengraph-image.tsx        # Dynamic OG image generator (1200x630)
├── _components/               # Film cards and blocks
│   ├── Hero.tsx               # Opening screen over the first shot, with the pain picker
│   ├── PainPicker.tsx         # "What's your mess?" chips that tune the page
│   ├── PickMatch.tsx          # Rings and badges the offer that fixes the picked pain
│   ├── LiveStatus.tsx         # "Live" line on each card: what Gal is doing behind it
│   ├── Packages.tsx           # 3 fixed-price packages (dual currency) (#packages)
│   ├── Work.tsx               # Systems I've built (#work)
│   ├── Difference.tsx         # Agents vs automations: BeforeAfterDemo + comparison (#difference)
│   ├── BeforeAfterDemo.tsx    # Interactive slider comparison
│   ├── Process.tsx            # 4 steps from call to live (#how-it-works)
│   ├── Training.tsx           # Coding-agent training offers (#training)
│   ├── Development.tsx        # Custom development pitch (#development)
│   ├── AboutGal.tsx           # Who builds it (#about-gal)
│   ├── FAQ.tsx                # Accordion with analytics tracking (#faq)
│   ├── FinalCTA.tsx           # Closing screen over the last frame (#contact)
│   ├── CtaButton.tsx          # Book-a-call / WhatsApp buttons for server components (carry the pick)
│   └── __tests__/             # Unit tests (Vitest)
├── _lib/
│   ├── cta.ts                 # Booking link, WhatsApp number, prefilled messages, CTA handlers
│   ├── pick.tsx               # The visitor's pick, shared below the hero
│   ├── status.ts              # Which status line shows at a film position
│   └── verticals/             # Vertical configuration system
│       ├── types.ts           # TypeScript definitions
│       ├── _registry.ts       # Config resolver (getVerticalConfig)
│       ├── default.ts         # Default vertical content
│       └── __tests__/         # Registry unit tests
└── _content/                  # Shared content
    ├── about.ts               # "Modern AI stack, daily." copy (also on the homepage)
    ├── packages.ts            # The packages and their prices (also the JSON-LD offers)
    ├── pains.ts               # The picker's pains: scenario, note for the message
    ├── status.ts              # The status lines, beat by beat through the day
    ├── faqs.ts                # Base FAQ entries
    ├── training.ts            # Training offers
    └── case-studies.ts        # Portfolio case studies

tests/
└── ai-integration.spec.ts     # E2E tests (Playwright)
```

### The film: one working day

The frames live in `public/services/` and are exported from Google Flow clips kept beside the repo
(`GalsPortfolio/services-clips/src/`) by `REEL=services bash scripts/sequence/export-frames.sh`.

- The corner shows the time of day instead of a timecode (`SERVICES_REEL.clock`), and each chapter
  title is stamped with its time: 09:00 The whiteboard → 22:00 Shipped.
- Cards are glass panes Gal keeps working behind: each sits on the side its shot leaves empty
  (`FilmCard`'s `side`) and its live status line says what he is doing right now.
- Three moments play with nothing over them (`FilmReveal`, positions in `SERVICES_REVEALS`): the
  spark, the system assembling, night falling.
- The hero's picker tunes the page: the demo opens on the pain's scenario, its package (or Training)
  is badged "Your fix", the status lines talk about it, and every book-a-call message carries its note.
- The last shot has him smiling at his phone; the closing asks the visitor to make it buzz.

### Key Features

1. **Vertical Variation System**: Content variations for different industries (v2)
2. **Cinematic film**: The page content scrolls over a pinned, scroll-scrubbed film, as on the home page
3. **Interactive Demo**: Before/after slider with Framer Motion
4. **Dual Currency**: USD + ILS pricing (3.5x rate)
5. **Analytics**: Vercel Analytics with custom event tracking
6. **SEO**: generateMetadata, JSON-LD, OG images, sitemap, robots.txt
7. **Accessibility**: ARIA labels, keyboard navigation, prefers-reduced-motion

## Adding a New Vertical

### 1. Create Vertical Config

Create `src/app/ai-integration/_lib/verticals/real-estate.ts`:

```typescript
import type { VerticalConfig } from './types';

export const realEstateVertical: VerticalConfig = {
  slug: 'real-estate',
  displayName: 'AI for Real Estate',
  hero: {
    lead: 'While your competitors hire SDRs,',
    headline: ['you deploy an', 'AI sales team.'],
    subheadline: 'I build autonomous agent systems that qualify leads, schedule showings, and nurture prospects 24/7.',
  },
  demoScenarios: [
    // ... 3 before/after scenarios specific to real estate
  ],
  serviceExamples: {
    starter: 'An agent that reads MLS inquiries, scores lead quality, and drafts personalized follow-ups.',
    business: 'Lead pipeline + showing scheduler + CRM sync, all autonomous.',
    full: 'Full lead-to-contract pipeline with AI nurturing and property matching.',
  },
  caseStudySlugs: ['authorlex'], // Reuse or add real-estate-specific cases
  tools: ['claude', 'openai', 'zapier', 'hubspot', 'calendly'],
  seoMeta: {
    title: 'AI Integration for Real Estate | Autonomous Lead Management',
    description: 'Autonomous AI systems for real estate teams. Never miss a lead, automate showings, close more deals.',
    keywords: [
      'AI real estate automation',
      'real estate CRM automation',
      'AI lead qualification real estate',
    ],
  },
  faqAdditional: [
    {
      // Shown after the base questions.
      question: 'Can it integrate with my MLS?',
      answer: 'Yes. I build custom connectors to pull listings, sync updates, and trigger workflows based on new inventory or price changes.',
    },
  ],
};
```

### 2. Register in Registry

Edit `src/app/ai-integration/_lib/verticals/_registry.ts`:

```typescript
import { realEstateVertical } from './real-estate';

const verticals: Record<string, VerticalConfig> = {
  default: defaultVertical,
  'real-estate': realEstateVertical, // Add here
};
```

### 3. Update Sitemap

Edit `src/app/sitemap.ts`:

```typescript
{
  url: `${baseUrl}/ai-integration/for-real-estate`,
  lastModified: new Date(),
  changeFrequency: 'weekly',
  priority: 0.9,
},
```

### 4. Deploy

Vertical will be accessible at `/ai-integration/for-real-estate`

### Booking and WhatsApp CTAs

- "Book a free call" opens the Calendly page in `_lib/cta.ts` (`BOOKING_URL`).
- WhatsApp is the second option; the number and the prefilled messages live in `_lib/cta.ts` (`WHATSAPP_NUMBER`, `WHATSAPP_MESSAGES`).
- International format without `+` sign, used in `https://wa.me/{number}?text={message}`.

## Manual Testing Checklist

Before deploying to production:

- [ ] **Mobile (375px, 430px)**:
  - [ ] Nav capsule at the bottom shows every section link
  - [ ] The subject stays in frame in every shot (portrait crop)
  - [ ] All CTAs reachable
  - [ ] No horizontal scroll
- [ ] **Desktop (1280px, 1440px, 1920px)**:
  - [ ] All sections visible; cards clear of the subject
  - [ ] Slider drag works
  - [ ] Hover states work
- [ ] **CTAs**:
  - [ ] Hero CTA opens the Calendly booking page
  - [ ] Nav CTA opens the Calendly booking page
  - [ ] Final CTA opens Calendly; "WhatsApp me" opens WhatsApp with the pick in the message
  - [ ] Training and Development CTAs open WhatsApp with their own messages
- [ ] **404 Handling**:
  - [ ] `/ai-integration/for-unknown` returns 404
  - [ ] `/ai-integration` loads default vertical
- [ ] **Dual Currency**:
  - [ ] All 3 pricing cards show USD
  - [ ] All 3 pricing cards show ILS
  - [ ] Rates are correct (3.5x)
- [ ] **Lighthouse (Desktop + Mobile)**:
  - [ ] Performance ≥95
  - [ ] Accessibility ≥95
  - [ ] SEO ≥95
  - [ ] Best Practices ≥95

## Known Issues

See `OPEN_QUESTIONS.md` for blockers and pending Gal input.

## Performance Budget

- First Load JS: 159 kB (target: 150 kB)
- Exceedance due to:
  - +16kb @vercel/analytics
  - ~40kb Framer Motion

Trade-offs accepted for conversion tracking and UX polish.

## Development Commands

```bash
npm run dev          # Start dev server
npm run build        # Production build
npm run test         # Unit tests
npm run test:e2e     # E2E tests (requires dev server)
npm run lint         # ESLint
```

## Troubleshooting

**OG image not rendering:**
- Check `/ai-integration/opengraph-image` directly
- Verify vertical config exists in registry
- OG image uses Edge Runtime (no Node.js APIs)

**E2E tests fail:**
- Ensure dev server is running (`npm run dev`)
- Check Playwright browsers installed (`npx playwright install`)
- Review test output for specific failures

**Analytics not tracking:**
- Verify `<Analytics />` is in `ai-integration/layout.tsx`
- Check Vercel dashboard for events
- `track()` calls require deployment (not localhost)

## Future Enhancements (v2)

- Cal.com modal integration (already wired, env var gated)
- Additional vertical variations (real-estate, clinics, ecommerce)
- A/B testing for headline variations
- Animated workflow diagram tool
- Testimonial carousel
- Video demos per scenario
