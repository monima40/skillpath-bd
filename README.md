# SkillPath BD 🇧🇩
### Your Personalized Learning & Career Pathway Guide

SkillPath BD is a learning and career guidance platform designed to help Bangladeshi students discover relevant courses, explore skill-development opportunities, track important deadlines, and build personalized learning pathways based on their interests, skills, career goals, and budget.

The platform brings learning opportunities together in one place and helps students make informed decisions about their educational and professional development.

## 🌐 Live Demo

**Live Website:** [Visit SkillPath BD](https://skillpath-bd.vercel.app/)


## ✨ Key Features

- **Personalized Learning Recommendations:** Get course recommendations based on educational background, existing skills, interests, career goals, budget, and available study time.
- **Explore Opportunities:** Browse learning opportunities with search, category filters, and sorting options.
- **Detailed Course Information:** View course descriptions, providers, skill levels, pricing, duration, enrollment status, and deadlines.
- **Course Comparison:** Compare multiple learning opportunities side by side to make better decisions.
- **Saved Opportunities:** Save interesting courses and revisit them whenever needed.
- **Deadline Tracking:** Keep track of upcoming enrollment deadlines and closing opportunities.
- **Personalized Learning Roadmap:** Get a structured learning sequence divided into Foundation, Build, Advance, and Apply phases.
- **AI-Assisted Recommendations:** Optionally enhance rule-based recommendations with AI-powered insights.

## 🛠️ Technologies Used

**Frontend**
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- Lucide React

**Backend**
- Node.js
- Express.js
- TypeScript
- Zod

**AI Integration**
- Anthropic API (optional)
- Rule-based recommendation engine

**Deployment**
- Vercel (Frontend)
- Render (Backend)

## 📁 Project Structure

```text
skillpath-bd/
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── hooks/
│   ├── lib/
│   ├── types/
│   └── package.json
│
├── backend/
│   ├── src/
│   │   ├── controllers/
│   │   ├── data/
│   │   ├── middleware/
│   │   ├── routes/
│   │   ├── services/
│   │   └── types/
│   └── package.json
│
├── render.yaml
└── README.md
```

## 🔌 API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/health` | API health check |
| GET | `/api/categories` | Retrieve categories |
| GET | `/api/deadlines` | Retrieve upcoming deadlines |
| GET | `/api/opportunities` | Retrieve and filter opportunities |
| GET | `/api/opportunities/featured` | Retrieve featured opportunities |
| GET | `/api/opportunities/:id` | Retrieve opportunity details |
| POST | `/api/compare` | Compare selected opportunities |
| POST | `/api/recommendations` | Generate personalized recommendations |

## 🚀 Deployment

The project uses separate hosting services for its frontend and backend.

- **Frontend:** Deployed on Vercel.
- **Backend:** Deployed on Render.

Configure the following environment variables:

**Frontend (Vercel)**
```env
NEXT_PUBLIC_API_URL=YOUR_RENDER_BACKEND_URL
```

**Backend (Render)**
```env
CORS_ORIGIN=YOUR_VERCEL_FRONTEND_URL
```

An optional Anthropic API key can be configured on the backend to enable AI-assisted recommendations. Without it, the rule-based recommendation engine remains available.

## 🎯 Project Goal

SkillPath BD aims to make learning opportunities more accessible to Bangladeshi students by bringing course discovery, career-oriented recommendations, opportunity comparison, and deadline tracking into a single platform.

**Discover opportunities. Build skills. Shape your future with SkillPath BD.** 🇧🇩