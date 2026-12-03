# CustomerLabs Action Recorder starter

## Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS v4
- Backend: Node.js + Express + Mongoose
- Database: MongoDB (proposed because the assessment requires database-backed events but does not name a database)

## Important
Check the private repository's README.md and ASSESSMENT_GUIDE.md before replacing or adding files. If they specify a database, API contract, port, or package manager, follow those instructions instead.

## Run
### 1. MongoDB
Start a local MongoDB server, or create a MongoDB Atlas database and set `MONGODB_URI` in `backend/.env`.

### 2. Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```
Backend: http://localhost:5000

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```
Frontend: http://localhost:5173

Open:
- `http://localhost:5173/?cl_widget=define` to show the widget.
- `http://localhost:5173/?cl_widget=track` to hide the widget.

## API
- `GET /api/health`
- `GET /api/actions?page=1&limit=3&search=scroll`
- `POST /api/actions`
- `DELETE /api/actions/:id`

## Notes
This is a functional starter for the requirements visible in the supplied 9-page assessment brief. Element selection/highlighting is implemented in the browser; saved action definitions are persisted through the API. Production-grade event instrumentation, authentication, multi-tenant ownership, and exact behavior required by the private repository may need additional implementation.
