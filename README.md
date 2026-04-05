# Faculty Leave Management System — Complete Setup Guide

## Project Structure
```
faculty-leave-system/
├── backend/
│   ├── config/
│   │   ├── db.js           ← MongoDB connection
│   │   └── email.js        ← Nodemailer email setup
│   ├── middleware/
│   │   └── auth.js         ← JWT auth middleware
│   ├── models/
│   │   ├── User.js         ← User schema
│   │   └── Leave.js        ← Leave schema
│   ├── routes/
│   │   ├── auth.js         ← Login / Register APIs
│   │   └── leaves.js       ← All leave APIs
│   ├── .env                ← Environment variables
│   ├── seed.js             ← Demo data seeder
│   └── server.js           ← Express entry point
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   └── Layout.js       ← Sidebar + nav
        ├── context/
        │   └── AuthContext.js  ← Global auth state
        ├── pages/
        │   ├── Login.js
        │   ├── Register.js
        │   ├── Dashboard.js
        │   ├── ApplyLeave.js
        │   ├── LeaveHistory.js
        │   └── HodDashboard.js
        ├── utils/
        │   └── api.js          ← Axios API calls
        ├── App.js
        ├── App.css
        └── index.js
```

---

## STEP 1 — Install Prerequisites

### Install Node.js (v18+)
Download from https://nodejs.org and install.

Verify:
```bash
node -v    # Should show v18.x.x or higher
npm -v     # Should show 9.x.x or higher
```

---

## STEP 2 — Install & Start MongoDB

### Option A: MongoDB Community Server (Local)
1. Download from: https://www.mongodb.com/try/download/community
2. Install with default settings
3. Start MongoDB:

**Windows:**
```bash
# MongoDB runs as a Windows Service automatically after install
# Or start manually:
net start MongoDB
```

**macOS (using Homebrew):**
```bash
brew tap mongodb/brew
brew install mongodb-community
brew services start mongodb-community
```

**Ubuntu/Linux:**
```bash
sudo systemctl start mongod
sudo systemctl enable mongod   # Auto-start on boot
```

4. Verify MongoDB is running:
```bash
mongosh
# You should see MongoDB shell prompt
# Type: show dbs
# Type: exit
```

---

### Option B: MongoDB Atlas (Cloud — Free Tier)
1. Go to https://cloud.mongodb.com
2. Create a free account
3. Create a new cluster → select FREE tier (M0)
4. Under "Security" → Database Access → Add new user (e.g., admin / yourpassword)
5. Under "Security" → Network Access → Add IP → "Allow Access from Anywhere" (0.0.0.0/0)
6. Click "Connect" → "Drivers" → Copy your connection string

It looks like:
```
mongodb+srv://admin:yourpassword@cluster0.xxxxx.mongodb.net/faculty_leave_db?retryWrites=true&w=majority
```

---

## STEP 3 — Configure Environment Variables

Open `backend/.env` and update:

```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/faculty_leave_db
# ↑ For local MongoDB. For Atlas, replace with your Atlas URI

JWT_SECRET=faculty_leave_super_secret_key_2024
FRONTEND_URL=http://localhost:3000

# Gmail settings (for email notifications)
EMAIL_USER=your.gmail@gmail.com
EMAIL_PASS=your_16_char_app_password
```

### Setting up Gmail App Password (for email notifications):
1. Go to your Google Account → Security
2. Enable 2-Step Verification (required)
3. Go to Security → 2-Step Verification → App passwords
4. Select "Mail" → "Windows Computer" (or any device)
5. Copy the 16-character password Google generates
6. Paste it into `EMAIL_PASS` in your `.env` file

> **Note:** Email notifications will fail silently if not configured — the rest of the app still works fine.

---

## STEP 4 — Install Dependencies

Open two terminals.

**Terminal 1 — Backend:**
```bash
cd faculty-leave-system/backend
npm install
```

**Terminal 2 — Frontend:**
```bash
cd faculty-leave-system/frontend
npm install
```

---

## STEP 5 — Seed Demo Data

In the backend terminal:
```bash
cd faculty-leave-system/backend
node seed.js
```

Expected output:
```
Connected to MongoDB
Cleared users
✅ Demo users created:
   HOD:     hod@college.edu     / hod123
   Faculty: faculty@college.edu / faculty123
   Faculty: suresh@college.edu  / faculty123
```

---

## STEP 6 — Run the Application

**Terminal 1 — Start Backend:**
```bash
cd faculty-leave-system/backend
npm run dev
```
Expected output:
```
🚀 Server running on port 5000
✅ MongoDB Connected: localhost
```

**Terminal 2 — Start Frontend:**
```bash
cd faculty-leave-system/frontend
npm start
```
Browser will open at: http://localhost:3000

---

## STEP 7 — Test the Application

### Login as Faculty:
- Email: `faculty@college.edu`
- Password: `faculty123`
- Actions: View dashboard, Apply Leave, View Leave History

### Login as HOD:
- Email: `hod@college.edu`
- Password: `hod123`
- Actions: View all pending requests, Approve/Reject leaves

---

## STEP 8 — Verify MongoDB Connection

### Check data in MongoDB shell:
```bash
mongosh
use faculty_leave_db
db.users.find().pretty()       # Should show 3 demo users
db.leaves.find().pretty()      # Shows leave records after you apply some
```

### Or use MongoDB Compass (GUI):
1. Download: https://www.mongodb.com/products/compass
2. Connect with URI: `mongodb://localhost:27017`
3. Browse `faculty_leave_db` → `users` and `leaves` collections

---

## API Endpoints Reference

| Method | Endpoint | Auth | Description |
|--------|----------|------|-------------|
| POST | /api/auth/register | None | Register new user |
| POST | /api/auth/login | None | Login |
| GET | /api/auth/profile | JWT | Get user profile |
| POST | /api/leaves/apply | Faculty | Apply for leave |
| GET | /api/leaves/my | JWT | Get my leaves |
| GET | /api/leaves/all | HOD | Get all dept leaves |
| PUT | /api/leaves/:id/action | HOD | Approve/Reject |
| DELETE | /api/leaves/:id | Faculty | Cancel leave |
| GET | /api/leaves/stats | JWT | Get statistics |
| GET | /api/health | None | Server health check |

---

## Common Issues & Fixes

**Issue: "MongoDB connection refused"**
```bash
# Check if MongoDB is running:
sudo systemctl status mongod      # Linux
brew services list | grep mongodb  # macOS
# Restart if needed:
sudo systemctl restart mongod
```

**Issue: "Port 5000 already in use"**
```bash
# Kill process on port 5000:
npx kill-port 5000
# Or change PORT in .env to 5001
```

**Issue: "npm start fails on frontend"**
```bash
cd frontend
rm -rf node_modules package-lock.json
npm install
npm start
```

**Issue: "CORS error in browser"**
- Make sure `FRONTEND_URL=http://localhost:3000` in `.env`
- Make sure backend is running on port 5000
- Make sure `"proxy": "http://localhost:5000"` is in frontend/package.json

---

## Real-Time Sync (Polling)

The app uses **automatic polling** for near real-time updates:
- HOD dashboard refreshes leave list when filters change
- Faculty dashboard shows latest data on each page visit

For true real-time sync, you can optionally add **Socket.io**:

**Backend:**
```bash
npm install socket.io
```

Add to `server.js`:
```js
const http = require('http');
const { Server } = require('socket.io');
const httpServer = http.createServer(app);
const io = new Server(httpServer, { cors: { origin: process.env.FRONTEND_URL } });
io.on('connection', socket => console.log('Client connected'));
// Emit after leave action:
io.emit('leave-updated', { message: 'Leave status changed' });
httpServer.listen(PORT);
```

**Frontend** — add to HodDashboard/LeaveHistory:
```js
import { io } from 'socket.io-client';
useEffect(() => {
  const socket = io('http://localhost:5000');
  socket.on('leave-updated', () => fetchLeaves());
  return () => socket.disconnect();
}, []);
```

---

## Production Deployment

**Backend (Render/Railway):**
1. Push code to GitHub
2. Create new Web Service on Render
3. Set environment variables in dashboard
4. Deploy

**Frontend (Vercel/Netlify):**
1. Build: `npm run build`
2. Deploy `build/` folder to Vercel
3. Set `REACT_APP_API_URL` to your backend URL

**MongoDB Atlas** is recommended for production (replace localhost URI in .env).
