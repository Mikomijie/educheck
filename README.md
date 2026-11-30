# EduCheck

**A plain-language tool that shows how much children in a country really learn, and where help is needed first.**

Built by team WINNERS FC for the 10Alytics Global Hackathon 2026, Education track.

Live site: https://educheck-virid.vercel.app

## The problem

Years in school and years of real learning are not the same thing. Ministries and funders need to see, in simple words, which countries are falling furthest behind and what might help. EduCheck turns World Bank, UNESCO and IMF data into answers a non-expert can read in a minute.

## Who it is for

- Ministry and agency staff who decide where to act first
- Funders and NGOs choosing where to target support
- Journalists, students and anyone curious about education

## What it does

- **Dashboard:** 166 countries scored, 53 needing urgent help, with the main patterns
- **Insights:** four findings computed live from the data, with charts (https://educheck-virid.vercel.app/insights)
- **World map:** a 3D globe; click any country
- **Country pages:** latest numbers, trend, and a plain-words summary. For countries we cannot score, a rough estimate range is shown and labelled
- **What-if simulator:** change out-of-school rate, middle-school completion or income and see the expected effect
- **Priorities:** a ranking you can re-weight to what matters to you
- **Girls and boys:** where one group is furthest behind
- **Where to target (SDG 12):** where reusable and digital learning materials could go first
- **Ask the AI:** answers in plain words by calling the real data tools, with every step shown
- **Brief for the Minister:** a one-page summary for any country, written only from its own data
- **Simple / Detailed** view switch on every page

## How the numbers work

- Target: Learning-Adjusted Years of School
- Model: Random Forest (300 trees, depth 3), built by teammate EmpressJ in `notebook/`
- Inputs: out-of-school rate, lower-secondary completion rate, income per person (PPP)
- Trained on 313 country-years from 121 countries
- Cross-checked accuracy: error about 0.73 years (about 9 months), R2 0.835
- On 25 countries kept hidden from the start the error was 0.65 years, R2 0.882. This is the best case, not the typical one
- Data: World Bank, UNESCO Institute for Statistics, IMF. Every number shows its year

## Honest limits

- The model needs all three inputs. 40 countries, including Nigeria, are missing at least one in our datasets, so they are not scored. We say so and show what is known
- Some countries' latest data is old. Rows from before 2010 are hidden by default on the ranking, targeting and gender pages
- The what-if tool is built on associations, not proven causes. For many countries small changes show no difference because the model only reacts past a certain point
- The "high spending, weak learning" list is a screening aid, not proof of waste
- No dataset here measures resource waste directly, so the SDG 12 page is a targeting aid
- The AI only reports what the data tools return. Treat it as a guide, not a forecast

## Run it locally

You need Python 3.12 and a recent Node.

Backend:

    copy .env.example .env
    cd backend
    python -m venv .venv
    .venv\Scripts\Activate.ps1
    pip install -r requirements.txt
    python -m uvicorn app.main:app --port 8000

Frontend, in a second terminal:

    cd frontend
    npm install
    npm run dev

Open http://localhost:5173. The AI features need `OPENROUTER_API_KEY` in the `.env` file in the project root; everything else works without it.

Tests: `cd backend` then `python -m pytest`

## How it is built

- Backend: FastAPI, pandas and numpy; the Random Forest runs from the exported `model_trees.json`
- AI: OpenRouter with a tool-calling agent
- Frontend: React, TypeScript, Vite, Tailwind, Recharts and MapLibre
- Hosting: Render (API) and Vercel (site)

## Folders

- `backend/` API, scoring engine, tests
- `frontend/` the website
- `data/` the datasets we were given
- `notebook/` the analysis and model work

## The evidence behind it

Our analysis (in `notebook/`) lined up the datasets and found four patterns. These charts come from that work. They show what goes together, not what causes what.

Where more children are out of school, learning is lower (a very strong link):

![Out-of-school rate against learning](storytelling-web/public/images/analysis/exclusion-rate-vs-learning.png)

Where more teens finish middle school, learning is higher:

![Middle-school completion against learning](storytelling-web/public/images/analysis/retention-vs-learning.png)

Richer countries learn more, but income is not destiny:

![Income against learning](storytelling-web/public/images/analysis/economic-capacity-vs-learning.png)

Where several pressures overlap in the same country:

![Countries facing combined education pressure](storytelling-web/public/images/analysis/combined-resource-pressure-2020.png)

## How the model was tested

We compared models on 25 countries the model never saw during training. Random Forest did best:

![Model comparison on 25 unseen countries](storytelling-web/public/images/analysis/model-comparison.png)

![Random Forest predicted against measured learning](storytelling-web/public/images/analysis/actual-vs-predicted.png)
