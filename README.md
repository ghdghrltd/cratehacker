# DJ Library Intelligence

A production-ready AI-powered music library management system built for professional DJs with large libraries (5,000–100,000+ tracks).

## Philosophy

This is NOT a playlist manager. It's a **DJ decision-support system** that thinks like a working DJ — organizing tracks by energy, familiarity, crowd response potential, event suitability, and set function — not genre.

## Features

### Library Import
- CSV, Excel, Serato XML, Rekordbox XML
- Auto-detect field names from any export format
- Batched import for 100,000+ track libraries

### AI Track Intelligence Profiles
Every track receives:
- **Energy, Dancefloor, Familiarity, Singalong** scores (1-10)
- **Event suitability**: Wedding, Club, Lounge, Festival
- **Set position**: Warmup, Builder, Peak, Closer, Reset
- **Event type affinity**: Afrobeats, Amapiano, Dancehall, Hip Hop, R&B, House
- AI vibe descriptors, DJ tags, crowd reaction predictions, transition notes

### Dynamic Crate System
- Smart crates auto-populated from intelligence profiles
- Unlimited custom crates
- Event type + set function organisation

### Event Builder
- Define event: type, audience, vibe, set length
- AI builds complete crate structure from your library
- Reduces event prep from hours to minutes

### "Find My Next Track"
- Current track + energy level + event type + desired direction
- AI returns top 5 recommendations with DJ reasoning

### Natural Language Search
- "big female singalong", "peak time afrobeats", "2000s R&B anthem"
- AI understands DJ intent

### Learning System
- Records crowd reactions, crate moves, rejections
- Adjusts intelligence scores over time
- Personalises to each DJ

---

## Tech Stack

- **Frontend**: Next.js 14 (App Router), TypeScript, Tailwind CSS
- **Backend**: Next.js API Routes
- **Database**: PostgreSQL + Prisma ORM
- **AI**: Anthropic Claude (claude-haiku-4-5)
- **File Parsing**: PapaParse (CSV), SheetJS (Excel)

---

## Setup

### Prerequisites
- Node.js 18+
- PostgreSQL database
- Anthropic API key

### Install

```bash
npm install
```

### Environment Variables

```bash
cp .env.example .env
# Edit .env:
# DATABASE_URL=postgresql://user:pass@host:5432/djlibrary
# ANTHROPIC_API_KEY=sk-ant-...
```

### Database Setup

```bash
# Run migration SQL
psql $DATABASE_URL < prisma/migrations/001_init.sql
```

### Run

```bash
npm run dev
# Open http://localhost:3000
```

---

## Usage Flow

1. **Import** → Upload your library (CSV, Excel, Serato, Rekordbox)
2. **Analyze** → AI generates intelligence profiles for all tracks
3. **Library** → Browse tracks with scores and profiles
4. **Crates** → View/create smart crates, auto-populate with AI
5. **Events** → Create event, AI builds complete crate structure
6. **Search** → Natural language: "commercial wedding singalong 2010s"
7. **Next Track** → Live AI recommendations for what to play next

---

## Deployment (Vercel + Supabase)

1. Push to GitHub
2. Import to Vercel, add env vars
3. Create Supabase PostgreSQL, run migration SQL
4. Deploy
