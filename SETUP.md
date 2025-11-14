# Red Rwanda Frontend Setup Summary

## 🎉 What's Been Configured

This document summarizes the setup completed for the Red Rwanda Twitter-like application.

---

## 📦 Technology Stack

- **Framework**: React 19 + TypeScript
- **Build Tool**: Vite 7
- **Routing**: React Router v7
- **State Management**: TanStack Query (React Query)
- **HTTP Client**: Axios
- **Styling**: Tailwind CSS v4
- **Icons**: Lucide React
- **Package Manager**: Bun

---

## 🔧 Configuration Completed

### 1. Axios Instance Setup

**Location**: `src/lib/axios.ts`

✅ Pre-configured axios instance with:
- Base URL from environment variables
- Automatic token injection in request headers
- Token refresh logic on 401 errors
- Global error handling
- Request/Response interceptors

**Environment Variables Required**:
Create a `.env` file in the project root:

```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_APP_NAME=Red Rwanda
VITE_APP_URL=http://localhost:5173
```

### 2. Navigation Component

**Location**: `src/components/web/Nav.tsx`

✅ Features:
- Dev.to-inspired design
- Responsive mobile menu
- Integrated search bar
- Two states: authenticated & non-authenticated
- User dropdown menu with:
  - Profile link
  - Dashboard
  - Bookmarks
  - Settings
  - Logout
- Notifications bell with indicator
- Write post button
- Mobile-first design

**Props Interface**:
```typescript
interface NavProps {
  isAuthenticated?: boolean;
  user?: {
    name: string;
    username: string;
    avatar?: string;
  };
}
```

### 3. Authentication Hook

**Location**: `src/hooks/useAuth.ts`

✅ Provides:
- `user`: Current user object
- `isAuthenticated`: Boolean authentication status
- `isLoading`: Loading state
- `login(credentials)`: Login function
- `register(data)`: Registration function
- `logout()`: Logout function
- `updateUser(user)`: Update user data

**Usage Example**:
```typescript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, login, logout } = useAuth();
  
  // Use authentication state and methods
}
```

### 4. Updated Layout

**Location**: `src/layouts/RootLayout.tsx`

✅ Features:
- Integrated Nav component
- Authentication state from useAuth hook
- Loading state handling
- Footer with company links
- Clean, minimal design

---

## 📁 Project Structure

```
red-rwanda-front/
├── src/
│   ├── components/
│   │   ├── ui/              # UI components (Button, Input, etc.)
│   │   └── web/             # Web-facing components
│   │       ├── Nav.tsx      # ✅ Navigation component
│   │       └── README.md    # ✅ Nav documentation
│   ├── hooks/
│   │   └── useAuth.ts       # ✅ Authentication hook
│   ├── layouts/
│   │   └── RootLayout.tsx   # ✅ Main layout with Nav
│   ├── lib/
│   │   ├── axios.ts         # ✅ Axios configuration
│   │   ├── utils.ts         # Utility functions
│   │   └── README.md        # ✅ API configuration docs
│   ├── pages/               # Page components
│   ├── assets/              # Static assets
│   ├── App.tsx              # ✅ App with routing
│   ├── main.tsx             # Entry point
│   ├── router.tsx           # ✅ Route configuration
│   └── index.css            # Global styles
├── .env.example             # ✅ Environment variables template
├── package.json
├── vite.config.ts
└── tsconfig.json
```

---

## 🚀 Getting Started

### 1. Install Dependencies

```bash
bun install
```

### 2. Set Up Environment Variables

```bash
cp .env.example .env
```

Edit `.env` and set your API base URL:
```env
VITE_API_BASE_URL=http://your-api-url.com/api
```

### 3. Start Development Server

```bash
bun dev
```

Visit: `http://localhost:5173`

---

## 🔐 Authentication Flow

### Login/Register
1. User submits credentials via login/register form
2. API returns `access_token`, `refresh_token`, and `user` data
3. Tokens stored in localStorage
4. User state updated via `useAuth` hook
5. Nav component shows authenticated UI

### Token Refresh
1. API request receives 401 Unauthorized
2. Axios interceptor catches error
3. Attempts to refresh token using `refresh_token`
4. If successful, retries original request
5. If failed, clears tokens and redirects to login

### Logout
1. User clicks "Sign Out" in Nav dropdown
2. Tokens removed from localStorage
3. User state cleared
4. Redirected to login page

---

## 📋 API Endpoints Expected

Your backend should provide these endpoints:

### Authentication
```
POST /auth/login
Body: { email: string, password: string }
Response: { access_token: string, refresh_token: string, user: User }

POST /auth/register
Body: { name: string, username: string, email: string, password: string }
Response: { access_token: string, refresh_token: string, user: User }

POST /auth/refresh
Body: { refresh_token: string }
Response: { access_token: string }

GET /auth/me
Headers: { Authorization: "Bearer {token}" }
Response: User object
```

### User Object Structure
```typescript
{
  id: string;
  name: string;
  username: string;
  email: string;
  avatar?: string;
  bio?: string;
  createdAt?: string;
}
```

---

## 🎨 Styling

The application uses **Tailwind CSS v4** with custom utility classes.

**Primary Color**: Red (`red-600` = #dc2626)

**Key Classes**:
- `bg-red-600`: Primary red background
- `text-red-600`: Primary red text
- `hover:bg-red-700`: Darker red on hover
- `rounded-lg`: 0.5rem border radius
- `shadow-md`: Medium shadow

---

## 📱 Responsive Design

**Breakpoints**:
- `sm`: 640px (Small tablets)
- `md`: 768px (Tablets)
- `lg`: 1024px (Laptops)
- `xl`: 1280px (Desktops)

The Nav component is fully responsive:
- Mobile: Hamburger menu, mobile search
- Tablet: Visible search, some items hidden
- Desktop: Full navigation with all elements

---

## 🔒 Security Considerations

### Current Implementation
- Tokens stored in localStorage
- Bearer token authentication
- Automatic token refresh
- CORS support enabled (`withCredentials: true`)

### Production Recommendations
1. **Use httpOnly cookies** instead of localStorage
2. **Implement CSRF protection** with tokens
3. **Enable SameSite cookies** for CSRF defense
4. **Set up rate limiting** on API endpoints
5. **Validate and sanitize** all user inputs
6. **Use HTTPS only** in production
7. **Implement proper CORS** configuration
8. **Add content security policy** headers

---

## 📚 Documentation

- **API Configuration**: `src/lib/README.md`
- **Nav Component**: `src/components/web/README.md`
- **Environment Setup**: `.env.example`

---

## 🛠️ Next Steps

### Recommended Pages to Build
1. **Login Page** (`/login`)
2. **Register Page** (`/register`)
3. **Home/Feed** (`/`) - Timeline/feed of posts
4. **Profile Page** (`/@username`)
5. **Post Creation** (`/new`)
6. **Post Detail** (`/post/:id`)
7. **Search Results** (`/search`)
8. **Settings** (`/settings`)
9. **Bookmarks** (`/bookmarks`)
10. **Notifications** (`/notifications`)

### API Integrations Needed
- [ ] Posts CRUD endpoints
- [ ] User profile endpoints
- [ ] Like/Bookmark endpoints
- [ ] Comment endpoints
- [ ] Search endpoint
- [ ] Notifications endpoint
- [ ] File upload for avatars/images

### Additional Features
- [ ] Post composer component
- [ ] Post card component
- [ ] Comment system
- [ ] Like/Unlike functionality
- [ ] Bookmark functionality
- [ ] User follow/unfollow
- [ ] Image upload
- [ ] Markdown editor
- [ ] Rich text editor
- [ ] Emoji picker
- [ ] Hashtag support
- [ ] Mention support (@username)
- [ ] Real-time notifications (WebSocket/SSE)

---

## 🐛 Troubleshooting

### Issue: Axios interceptor not working
**Solution**: Make sure you're importing from `@/lib/axios` not vanilla `axios`

### Issue: Nav not showing user data
**Solution**: Check that `useAuth` is properly called and user object has required fields

### Issue: Login not working
**Solution**: 
1. Check `.env` file has correct `VITE_API_BASE_URL`
2. Verify API endpoints match expected format
3. Check browser console for CORS errors
4. Verify API is running and accessible

### Issue: Token refresh infinite loop
**Solution**: Check that refresh endpoint doesn't trigger 401 or exclude it from interceptor

---

## 📞 Support

For questions or issues:
1. Check the documentation in `src/lib/README.md` and `src/components/web/README.md`
2. Review the setup steps above
3. Check browser console for errors
4. Verify API responses match expected format

---

## ✅ Setup Complete!

Your Red Rwanda frontend is now configured with:
- ✅ Axios instance with authentication
- ✅ Navigation component (authenticated & non-authenticated states)
- ✅ Authentication hook
- ✅ React Router setup
- ✅ TanStack Query integration
- ✅ Tailwind CSS styling
- ✅ TypeScript configuration

**Ready to build your Twitter-like application!** 🚀
