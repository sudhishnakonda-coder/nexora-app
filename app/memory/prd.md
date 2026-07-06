# Nexora — AI-powered Business Management Platform

## Problem Statement (original)
Design a premium, modern SaaS dashboard UI for an AI-powered Business Management Platform called \"Nexora\". Must include Login, Dashboard (KPI widgets + charts + AI Insight card + activity), Inventory (CRUD table), Customers, Employees, Orders, Billing (invoice preview + PDF), Analytics, AI Assistant (ChatGPT-like), Settings. Premium aesthetic comparable to Stripe/Linear/Notion.

## User choices (2026-02)
- Full-stack (FastAPI + MongoDB + React)
- AI: Claude Sonnet 4.5 via Emergent Universal LLM key
- Auth: mock/demo login (any credentials accepted)
- Design: crafted by design agent (Outfit + Plus Jakarta Sans, blue/emerald, glassmorphism)

## Architecture
- Backend: FastAPI at `/api/*`, MongoDB via motor
- Frontend: React 19 + Tailwind + shadcn/ui + Framer Motion + Recharts + Lucide
- LLM: `emergentintegrations.llm.chat.LlmChat` → `claude-sonnet-4-5-20250929`
- Seed endpoint `POST /api/seed` idempotently populates products, customers, orders, invoices, employees

## Implemented (2026-02)
- 9-route dashboard app with sidebar + topbar, framer-motion page transitions
- Demo auth (`/api/auth/login`) + protected routes
- KPI cards, line + bar + pie charts (Recharts), recent activity, AI insights card
- Inventory CRUD (add/edit/delete) with low-stock highlighting + confirmation modal
- Customers grid (avatars, loyalty, spend, recent orders)
- Orders table
- Employees grid
- Billing: invoice list + printable preview + QR + Generate PDF (browser print)
- Analytics: range switcher, top products, area chart, category bar
- AI Assistant: multi-session chat, suggested prompts, typing animation, history persisted in Mongo
- Settings tabs: profile / business / security / notifications / subscription

## Known limitations
- Google Sign-In on Login is a toast placeholder (not implemented per user choice)
- AI voice input + file upload are toast placeholders
- PDF export uses browser print dialog (no server-side PDF generation)
- AI answers require positive balance on Emergent LLM key; on quota exceed, insights gracefully fall back to defaults, chat surfaces error toast

## Backlog / Next
- P1: Real streaming SSE for AI chat
- P1: Actual PDF generation (server-side, jsPDF/WeasyPrint)
- P2: Google OAuth via Emergent-managed login
- P2: Notifications feed, employee CRUD, order creation flow
- P2: Dark mode implementation