# 🚀 Dog Guardian Deployment Guide (Vercel + Supabase)

Dog Guardian has been fully migrated to a Serverless architecture, matching the high-performance stack of the SHIFT and SAJU projects.

## 1. Database Setup (Supabase)
Before deploying, you **MUST** create the database tables in your Supabase project.
Go to the **SQL Editor** in your Supabase Dashboard and run:
```sql
CREATE TABLE dog_profiles (
  id TEXT PRIMARY KEY,
  name TEXT,
  breed TEXT,
  birthDate TEXT,
  photo TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE dog_timelines (
  id TEXT PRIMARY KEY,
  profile_id TEXT REFERENCES dog_profiles(id) ON DELETE CASCADE,
  type TEXT,
  time TEXT,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

## 2. Vercel Deployment
1.  **GitHub Push**: Push standard Dog Guardian repository to GitHub.
2.  **Vercel Dashboard**:
    *   Create a New Project and import the GitHub repository.
    *   **Root Directory**: `backend`
    *   **Framework Preset**: Other (Vercel will auto-detect the Node.js Serverless structure via `api/index.js` and `vercel.json`).
3.  **Environment Variables (CRITICAL)**:
    In the Vercel project settings, add the following variables (you can find these in your Supabase Project Settings > API):
    *   `SUPABASE_URL`: (e.g., https://yjubnrongyvkstpttzzc.supabase.co)
    *   `SUPABASE_SERVICE_ROLE_KEY`: (Your `service_role` secret key)
4.  **Deploy**: Click Deploy. Vercel will automatically serve the static frontend and map all database API requests to Supabase!
