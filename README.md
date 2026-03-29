# Overview 

## Sonak Countries Explorer — (React + Supabase)

This is a full-stack React application that allows users to explore countries, save favourites, and manage their profile.
The app uses Supabase for authentication and database storage, and integrates Google login.

The project was built as part of a coursework assignment and demonstrates modern frontend architecture with authentication and state management.

---

## Features

* - Browse all countries
* - View detailed country information
* - Save favourite countries
* - User profile with editable details
* - Authentication (Email + Google)
* - Protected routes (dashboard, saved countries)
* - Bordering countries feature
* - Custom UI using Material UI

---

## Technologies Used

* React
* React Router DOM
* Redux & Redux Toolkit
* Supabase (Auth + Database)
* Google OAuth
* Material UI (MUI)
* Vite

---

## Authentication

This app uses Supabase Authentication:
* Email/password login
* Google OAuth login

User sessions are handled automatically by Supabase.

---

## Database Schema

### Profiles

* `id` (UUID, linked to auth.users)
* `full_name`
* `avatar_url`
* `created_at`
* `updated_at`

### Saved Countries

* `id`
* `user_id`
* `country_name`
* `country_data`
* `created_at`

---

## ⚙️ Setup Instructions

### 1. Clone the repository

```bash
git clone <repo-url>
cd project-name
```

### 2. Install dependencies

```bash
npm install
```

### 3. Create environment file

Create `.env.local` in the root:

```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key
```

---

### 4. Run the app

```bash
npm run dev
```

---

## Deployment

The app is deployed on Vercel.

Make sure to add the following environment variables in Vercel:

* `VITE_SUPABASE_URL`
* `VITE_SUPABASE_ANON_KEY`

Also configure Supabase redirect URLs:

```txt
http://localhost:5173
https://your-vercel-url.vercel.app
```

---

## Project Structure

```txt
src/
  components/
  pages/
  features/
    countries/
  lib/
    supabase/
  context/
  routes/
```

---



## Notes

* This project uses Supabase Row Level Security (RLS)
* Users can only access their own data
* Authentication state is managed globally

---

## Author

Student Project – Built for coursework assignment

---

## Summary

This project demonstrates:

* Full authentication flow
* State management with Redux
* Secure backend integration with Supabase
* Clean UI using Material UI

---

## Run locally
```bash
npm install
npm run dev
```

---

## Included routes
- `/` home
- `/countries` countries directory
- `/countries/:slug` country details
- `/login` authentication page
- `/dashboard` receives OAuth returns directly in the browser
- `/dashboard` protected dashboard
- `/saved` protected saved countries page
- `/profile` protected profile page

---







