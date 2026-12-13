<div align="center">

# 🔥 ROAST UR AD

### Your Ad. Our AI. No Mercy. Useful Feedback.

**A playful AI creative director that scores your ad, roasts the weak spots, and helps you make it stronger.**

<a href="https://roast-ur-ad-made-with-jammie-by-team-majors.netlify.app/">
  <img src="assets/readme/roast-ur-ad-3d.gif" alt="A textured 3D Roast UR AD card rotating in a dark creative studio" width="100%">
</a>

<br>

[🚀 Try the live demo](https://roast-ur-ad-made-with-jammie-by-team-majors.netlify.app/)
·
[🧰 Explore the code](https://github.com/paulsuprotim/Roast-UR-AD-made-with-JAMMIE-by-team-MAJORS)

**Built by Team MAJORS for The Next Bet Hackathon 2026 · Made with Jammie**

</div>

---

## The idea

Good ads deserve more than a thumbs-up. **Roast UR AD** gives your creative a quick, honest review: what grabs attention, what feels unclear, and what to change next.

Upload an ad image, paste ad copy, or submit both. Get a creative score, a sharp-but-kind roast, and a practical rewrite you can use as a starting point.

## What you get

- **A clear creative score** on a consistent, visible rubric.
- **A playful roast** aimed at the ad, never at the person who made it.
- **Useful feedback** on what works and what needs a rethink.
- **A stronger version** with a revised headline, body copy, and call to action.
- **Creative direction** to help improve the visual layout.
- **A shareable Roast Card** to show your result.
- **Image, copy, or combined review** to fit the way you work.

## How it works

1. **Drop in your ad.** Upload a JPG, PNG, or WEBP image (up to 8 MB), paste your copy, or use both.
2. **Add context if you want.** Include your brand, audience, and advertising goal.
3. **Get your roast.** The AI reviews the creative and returns a score, a verdict, and specific next steps.
4. **Make it better.** Use the rewritten headline, copy, CTA, and visual direction as your next draft.

## The scoring rubric

| What we review | Weight |
| --- | ---: |
| Attention-grabbing hook | 25% |
| Message clarity | 20% |
| Audience relevance | 20% |
| Visual presentation | 15% |
| Call to action | 20% |

For copy-only ads, **visual presentation is marked “not assessed”** and left out of the final score. Scores describe creative craft and clarity; they do not predict or guarantee clicks, sales, or campaign performance.

## Run it locally

### Requirements

- Node.js 22 or newer
- npm
- A Gemini API key for AI roasts

### Setup

```bash
git clone https://github.com/paulsuprotim/Roast-UR-AD-made-with-JAMMIE-by-team-MAJORS.git
cd Roast-UR-AD-made-with-JAMMIE-by-team-MAJORS
npm install
cp .env.example .env
```

Add your key to `.env`:

```env
GEMINI_API_KEY=your_gemini_api_key
APP_URL=http://localhost:3000
JAMMIE_WAITLIST_URL=
```

Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). The development server runs the Express API and the Vite app together.

**Keep `GEMINI_API_KEY` on the server.** Never paste a real API key into frontend code or commit it to GitHub. The app sends submitted ad content to its server and then to Gemini for analysis; avoid submitting confidential or unreleased creative.

## Useful commands

| Command | What it does |
| --- | --- |
| `npm run dev` | Starts the app and API for local development |
| `npm run build` | Builds the frontend into `dist/` |
| `npm start` | Starts the production Express server (after building) |
| `npm run preview` | Previews the Vite build |
| `npm run lint` | Checks TypeScript |
| `npm test` | Runs the rubric tests |

For deployment, run the Node server with `npm start` and set `GEMINI_API_KEY` in the hosting provider’s server-side environment variables. A static host alone cannot run the `/api/roast` endpoint.

## Built with

**React · TypeScript · Vite · Express · Google GenAI · Motion · Lucide**

## Made with Jammie

Roast UR AD is an independent hackathon project by **Team MAJORS**. It is not an official Jammie product. [Explore Jammie](https://jammie.ai/).

<div align="center">

**Roast the ad. Keep the feedback useful. 🔥**

</div>

