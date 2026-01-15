WebScout: Intelligent Lead Generation & CRM

WebScout is a self-driven, full-stack CRM application that automates the discovery, scoring, and management of local business leads using geospatial visualization.

This project was built as a personal engineering and learning project to explore real-world full-stack architecture, data pipelines, and workflow design.

🚀 Problem Statement

Small businesses and freelancers often rely on manual Google Maps searches to find potential clients. This process is:

Time-consuming — repetitive searching and copying data

Unstructured — leads scattered across spreadsheets

Low-signal — difficult to prioritize high-quality prospects

Hard to track — no visibility into call status or outcomes

💡 Solution

WebScout automates the entire lead-generation lifecycle:

Collects business data via automated scraping

Persists data in a cloud database

Scores leads (0–100%) based on business signals

Visualizes leads on an interactive map

Tracks sales workflow (New → Contacted → Won / Lost)

Exports curated lead lists for external use

✨ Key Features
📍 Geospatial Lead Visualization

Interactive map using Leaflet

Color-coded markers based on CRM status:

🔵 New

🟠 Contacted

🟢 Won

🔴 Lost

🧠 Intelligent Lead Scoring

Each lead receives a 0–100% score based on:

Star rating

Review count

Phone availability

Website presence (opportunity indicator)

📊 CRM Workflow

Mark leads as Called, Won, or Lost

Undo actions safely

Status updates persist in the database

📈 Analytics Dashboard

Real-time counters:

Total leads

Contacted leads

Conversions

Visual progress indicators

📤 Data Export

Export filtered and sorted leads to CSV

Excel-safe formatting (handles commas and special characters)

🛠 Tech Stack
Backend

Python + FastAPI — REST API and business logic

MongoDB Atlas — cloud persistence

Playwright — automated data collection

Pandas — data processing & export

Frontend

React (Vite) — modern UI framework

Leaflet.js — map visualization

Axios — API communication

🏗 System Architecture
graph LR
    A[Playwright Scraper] -->|Raw Data| B[MongoDB Atlas]
    B <-->|JSON| C[FastAPI Backend]
    C <-->|REST API| D[React Frontend]
    D -->|User Actions| E[Map & CRM Dashboard]

⚙️ Local Setup
Prerequisites

Python 3.10+

Node.js 18+

MongoDB Atlas account

Backend
cd backend
pip install -r requirements.txt
uvicorn main:app --reload

Frontend
cd frontend
npm install
npm run dev

🔐 Environment Variables

Sensitive keys are stored securely using .env.

Example:

MONGO_URI=your_mongodb_connection_string

🧭 Roadmap (Planned Improvements)

UI/UX redesign (theming, layouts)

ML-based lead prioritization

AI chat assistant for lead insights

User profiles & authentication

Cloud deployment (Vercel / Render)

📌 Project Status

✅ Core functionality complete

🧪 Stable local prototype

🚀 Deployment planned post-exams

📄 License

This project is for educational and portfolio purposes.