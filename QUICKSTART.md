# Red Rwanda - Quick Start Guide

Get up and running in 5 minutes! 🚀

## Prerequisites

- Bun installed (or npm/yarn)
- Your backend API running at `http://localhost:3000/api`
- Node.js 18+

## Setup Steps

### 1. Clone & Install

```bash
cd red-rwanda-front
bun install
```

### 2. Configure Environment

```bash
# Copy the example file
cp .env.example .env

# Edit .env and set your API URL
VITE_API_BASE_URL=http://localhost:3000/api
```

### 3. Start Development Server

```bash
bun dev
```

Visit: http://localhost:5173

---

## ✅ What's Configured

- ✅ **Axios Instance** - Automatic JWT token handling
- ✅ **React Query** - Data fetching and caching
- ✅ **Authentication** - Login, signup, logout with React Query
- ✅ **Navigation Component** - Dev.to-inspired responsive nav
- ✅ **TypeScript** - Full type safety
- ✅ **Tailwind CSS** - Modern styling

---

## API Integration

### Your Backend API Structure

**Login Request:**

```json
POST /api/auth/login
{
  "user": {
    "email": "sandra.irakoze@example.com",
    "password": "DataPower@2025"
  }
}
```

**Response:**

```json
{
  "message": "Logged in successfully.",
  "data": {
    "id": 32,
    "email": "sandra.irakoze@example.com",
    "firstname": "Sandra",
    "lastname": "Irakoze",
    "username": "sandrairakoze",
    "bio": "Data scientist passionate about insights and AI.",
    "about": "...",
    "slug": "sandrairakoze",
    "created_at": "2025-11-13T07:05:15.346Z"
  }
}
```

**Token in Headers:**

```
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

> **Note**: The JWT token is returned in the response headers, not the body. Our axios interceptor automatically extracts and stores it!

---

## Using Authentication

### Option 1: With useAuth Hook (Recommended)

```tsx
import { useAuth } from "./hooks/useAuth";

function MyComponent() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  if (isLoading) return <div>Loading...</div>;

  if (isAuthenticated) {
    return (
      <div>
        <h1>
          Welcome {user.firstname} {user.lastname}!
        </h1>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return <div>Please log in</div>;
}
```

### Option 2: With React Query Hooks Directly

```tsx
import { useLogin, useCurrentUser, useLogout } from "./hooks/useAuthQuery";

function LoginForm() {
  const loginMutation = useLogin();

  const handleSubmit = async (e) => {
    e.preventDefault();
    await loginMutation.mutateAsync({
      email: "user@example.com",
      password: "password123",
    });
    // Automatically redirects to home on success
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* form fields */}
      <button type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? "Logging in..." : "Login"}
      </button>
    </form>
  );
}
```

---

## Using the Nav Component

The Nav component is already integrated in `RootLayout.tsx`:

```tsx
import Nav from "./components/web/Nav";
import { useAuth } from "./hooks/useAuth";

function App() {
  const { user, isAuthenticated } = useAuth();

  return (
    <>
      <Nav isAuthenticated={isAuthenticated} user={user || undefined} />
      {/* Your content */}
    </>
  );
}
```

### Nav Features

**When Not Authenticated:**

- Logo → Home
- Search bar
- "Log in" button
- "Create account" button

**When Authenticated:**

- Logo
- Search bar
- "Write" button → Create post
- Notifications bell
- User avatar dropdown:
  - Profile
  - Dashboard
  - Bookmarks
  - Settings
  - Sign Out

**Mobile:**

- Hamburger menu
- Mobile search
- Collapsible navigation

---

## Making API Calls with React Query

### Example: Creating a Posts Feature

#### 1. Create Service

```tsx
// src/services/posts.service.ts
import api from "../lib/axios";

export interface Post {
  id: number;
  title: string;
  content: string;
  author_id: number;
  created_at: string;
}

const postsService = {
  async getAll() {
    const response = await api.get("/posts");
    return response.data.data;
  },

  async create(data: { title: string; content: string }) {
    const response = await api.post("/posts", { post: data });
    return response.data.data;
  },
};

export default postsService;
```

#### 2. Create React Query Hooks

```tsx
// src/hooks/usePostsQuery.ts
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import postsService from "../services/posts.service";

export const POSTS_KEYS = {
  all: ["posts"] as const,
};

export function usePosts() {
  return useQuery({
    queryKey: POSTS_KEYS.all,
    queryFn: postsService.getAll,
  });
}

export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.all });
    },
  });
}
```

#### 3. Use in Component

```tsx
import { usePosts, useCreatePost } from "./hooks/usePostsQuery";

function PostsList() {
  const { data: posts, isLoading, error } = usePosts();
  const createPost = useCreatePost();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error: {error.message}</div>;

  const handleCreate = () => {
    createPost.mutate({
      title: "My Post",
      content: "Hello world!",
    });
  };

  return (
    <div>
      <button onClick={handleCreate}>Create Post</button>
      {posts?.map((post) => (
        <div key={post.id}>{post.title}</div>
      ))}
    </div>
  );
}
```

---

## Available API Endpoints

Your backend should provide:

```
POST /api/auth/login       - Login user
POST /api/auth/signup      - Register new user
GET  /api/auth/current_user - Get current user
```

**Expected Request Format:**

```json
{
  "user": {
    "email": "...",
    "password": "..."
  }
}
```

---

## File Structure

```
src/
├── components/
│   ├── ui/              # Reusable UI components
│   └── web/
│       └── Nav.tsx      # ✅ Navigation component
├── hooks/
│   ├── useAuth.ts       # ✅ Main auth hook
│   └── useAuthQuery.ts  # ✅ React Query auth hooks
├── lib/
│   ├── axios.ts         # ✅ Configured axios instance
│   └── utils.ts         # Utility functions
├── services/
│   └── auth.service.ts  # ✅ Auth API service
├── layouts/
│   └── RootLayout.tsx   # Main layout with Nav
├── pages/               # Page components
├── App.tsx              # ✅ App with React Query
└── router.tsx           # Route configuration
```

---

## React Query Benefits

✅ **Automatic Caching** - No need to manage state manually
✅ **Background Refetching** - Data stays fresh
✅ **Loading States** - `isLoading`, `isPending` built-in
✅ **Error Handling** - `error`, `isError` built-in
✅ **Optimistic Updates** - Update UI before server responds
✅ **Request Deduplication** - Multiple components, one request

---

## Authentication Flow

```
1. User submits login form
   ↓
2. useLogin() mutation calls authService.login()
   ↓
3. POST /api/auth/login
   ↓
4. Server returns user data + JWT in Authorization header
   ↓
5. Axios interceptor extracts token and stores in localStorage
   ↓
6. React Query caches user data
   ↓
7. useAuth() returns user data
   ↓
8. Nav component shows authenticated UI
```

---

## Common Issues

### Token not being stored

- Check browser console for errors
- Verify `Authorization` header is in response
- Check Network tab for header format

### API calls failing

- Verify backend is running on `http://localhost:3000`
- Check `.env` has correct `VITE_API_BASE_URL`
- Test with curl or Postman first

### CORS errors

- Ensure backend allows your frontend origin
- Check backend CORS configuration
- Verify `withCredentials: true` in axios config

### React Query not working

- Ensure `QueryClientProvider` wraps your app
- Check React Query DevTools for query status
- Verify query keys are consistent

---

## Next Steps

1. ✅ Create login page (`/login`)
2. ✅ Create signup page (`/signup`)
3. 📝 Build the home feed page
4. 📝 Create post composer
5. 📝 Add user profiles
6. 📝 Implement likes & bookmarks
7. 📝 Add comments system

---

## Documentation

📚 **Full Setup Guide**: `SETUP.md`
📚 **React Query Guide**: `REACT_QUERY.md`
📚 **API Integration**: `API.md`
📝 **Nav Component**: `src/components/web/README.md`
🔧 **Axios Config**: `src/lib/README.md`

---

## Testing

```bash
# Run development server
bun dev

# Build for production
bun build

# Preview production build
bun preview

# Lint code
bun lint
```

---

## Summary

✅ Axios configured with JWT token handling
✅ React Query setup for data fetching
✅ Authentication system ready
✅ Navigation component integrated
✅ TypeScript configured
✅ Tailwind CSS ready
✅ Service layer pattern implemented

**You're ready to build your Twitter-like application!** 🚀

Start by creating your login/signup pages, then build out the feed and post features.

Happy coding! 💻
