# Cookie-Based Authentication - Red Rwanda

## Overview

This application uses **HTTP-only cookies** for authentication instead of localStorage. This is more secure because:

✅ **XSS Protection**: JavaScript cannot access HTTP-only cookies
✅ **Automatic Handling**: Browser manages cookies automatically
✅ **CSRF Protection**: When combined with SameSite attribute
✅ **Secure**: Cannot be stolen via JavaScript injection

---

## How It Works

### 1. Login/Signup Flow

```
User submits credentials
      ↓
POST /api/auth/login
      ↓
Server validates credentials
      ↓
Server sets HTTP-only cookie in response
Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict
      ↓
Browser automatically stores cookie
      ↓
React Query caches user data
      ↓
User is authenticated
```

### 2. Authenticated Requests Flow

```
User makes API request
      ↓
Browser automatically includes cookie
Cookie: token=xxx
      ↓
Server validates cookie
      ↓
Server returns data
      ↓
React Query caches response
```

### 3. Logout Flow

```
User clicks logout
      ↓
DELETE /api/auth/logout
      ↓
Server clears cookie
Set-Cookie: token=; Max-Age=0
      ↓
React Query cache cleared
      ↓
Redirect to login
```

---

## Frontend Configuration

### Axios Setup (`src/lib/axios.ts`)

```typescript
export const api = axios.create({
  baseURL: BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true, // ← CRITICAL: Enables cookies
});
```

**Key Points:**
- `withCredentials: true` tells axios to send cookies with every request
- No need to manually add `Authorization` header
- No need to store/retrieve tokens from localStorage
- Browser handles everything automatically

---

## Backend Requirements

Your backend server MUST:

### 1. Set Cookies on Login/Signup

**Response Headers:**
```
Set-Cookie: token=eyJhbGc...; HttpOnly; Secure; SameSite=Strict; Max-Age=604800; Path=/
```

**Cookie Attributes:**
- `HttpOnly`: Prevents JavaScript access (XSS protection)
- `Secure`: Only send over HTTPS (production)
- `SameSite=Strict`: CSRF protection
- `Max-Age=604800`: 7 days (example)
- `Path=/`: Available for all routes

**Example (Node.js/Express):**
```javascript
res.cookie('token', jwtToken, {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: 'strict',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
  path: '/',
});
```

**Example (Rails):**
```ruby
cookies.signed[:token] = {
  value: jwt_token,
  httponly: true,
  secure: Rails.env.production?,
  same_site: :strict,
  expires: 7.days.from_now
}
```

### 2. Read Cookies on Requests

**Backend must:**
- Read cookie from `Cookie` header
- Validate JWT token
- Return user data or 401 if invalid

**Example (Node.js/Express):**
```javascript
app.use((req, res, next) => {
  const token = req.cookies.token;
  if (token) {
    try {
      req.user = jwt.verify(token, SECRET_KEY);
    } catch (error) {
      return res.status(401).json({ message: 'Invalid token' });
    }
  }
  next();
});
```

### 3. Clear Cookie on Logout

**Response:**
```
Set-Cookie: token=; Max-Age=0; Path=/
```

**Example (Node.js/Express):**
```javascript
app.delete('/api/auth/logout', (req, res) => {
  res.clearCookie('token', { path: '/' });
  res.json({ message: 'Logged out successfully' });
});
```

### 4. Enable CORS with Credentials

**Backend CORS Configuration:**
```javascript
// Node.js/Express
app.use(cors({
  origin: 'http://localhost:5173', // Your frontend URL
  credentials: true, // ← CRITICAL
}));
```

```ruby
# Rails
config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins 'http://localhost:5173'
    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options],
      credentials: true # ← CRITICAL
  end
end
```

**Important:**
- `credentials: true` on backend
- `withCredentials: true` on frontend
- `origin` must be specific (not `*`) when using credentials

---

## API Endpoints

### Login

**Request:**
```http
POST /api/auth/login
Content-Type: application/json

{
  "user": {
    "email": "user@example.com",
    "password": "password123"
  }
}
```

**Response:**
```http
HTTP/1.1 200 OK
Set-Cookie: token=eyJhbGc...; HttpOnly; Secure; SameSite=Strict
Content-Type: application/json

{
  "message": "Logged in successfully.",
  "data": {
    "id": 1,
    "email": "user@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "username": "johndoe",
    ...
  }
}
```

### Signup

**Request:**
```http
POST /api/auth/signup
Content-Type: application/json

{
  "user": {
    "firstname": "John",
    "lastname": "Doe",
    "username": "johndoe",
    "email": "user@example.com",
    "password": "password123"
  }
}
```

**Response:**
```http
HTTP/1.1 201 Created
Set-Cookie: token=eyJhbGc...; HttpOnly; Secure; SameSite=Strict
Content-Type: application/json

{
  "message": "Account created successfully.",
  "data": { ...user data... }
}
```

### Get Current User

**Request:**
```http
GET /api/auth/current_user
Cookie: token=eyJhbGc...
```

**Response:**
```http
HTTP/1.1 200 OK
Content-Type: application/json

{
  "message": "Current user retrieved successfully.",
  "data": { ...user data... }
}
```

**If Unauthorized:**
```http
HTTP/1.1 401 Unauthorized

{
  "message": "Invalid or expired token"
}
```

### Logout

**Request:**
```http
DELETE /api/auth/logout
Cookie: token=eyJhbGc...
```

**Response:**
```http
HTTP/1.1 200 OK
Set-Cookie: token=; Max-Age=0
Content-Type: application/json

{
  "message": "Logged out successfully."
}
```

---

## Frontend Usage

### Using Auth Hooks

```typescript
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { user, isAuthenticated, isLoading, login, logout } = useAuth();

  if (isLoading) return <div>Loading...</div>;

  if (isAuthenticated) {
    return (
      <div>
        <p>Welcome {user.firstname}!</p>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return <div>Please log in</div>;
}
```

### Login Form

```typescript
import { useLogin } from '@/hooks/useAuthQuery';

function LoginForm() {
  const loginMutation = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await loginMutation.mutateAsync({ email, password });
      // Cookie is automatically set by server
      // User is redirected to home
    } catch (error) {
      console.error('Login failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
      />
      <button type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Logging in...' : 'Login'}
      </button>
    </form>
  );
}
```

### Protected Routes

```typescript
import { useAuth } from '@/hooks/useAuth';
import { Navigate } from 'react-router';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
}

// Usage in router
<Route
  path="/dashboard"
  element={
    <ProtectedRoute>
      <Dashboard />
    </ProtectedRoute>
  }
/>
```

---

## Security Best Practices

### ✅ DO

1. **Use HTTPS in Production**
   ```env
   VITE_API_BASE_URL=https://api.yourdomain.com
   ```

2. **Set Secure Cookie Attributes**
   - `HttpOnly`: Prevent XSS
   - `Secure`: HTTPS only
   - `SameSite=Strict`: CSRF protection

3. **Implement CSRF Protection**
   - Use SameSite cookies
   - Consider CSRF tokens for state-changing operations

4. **Validate on Server**
   - Always validate tokens on the server
   - Don't trust client-side checks

5. **Set Appropriate Expiration**
   - Short-lived tokens (7-30 days)
   - Implement refresh token mechanism if needed

6. **Enable CORS Correctly**
   - Specific origins (not `*`)
   - `credentials: true` on both sides

### ❌ DON'T

1. **Don't Store Tokens in localStorage/sessionStorage**
   - Vulnerable to XSS attacks
   - Use HTTP-only cookies instead

2. **Don't Use `SameSite=None` Without Good Reason**
   - Only needed for cross-site requests
   - Less secure than `Strict` or `Lax`

3. **Don't Forget `withCredentials: true`**
   - Required for cookies to work
   - Must be set on axios instance

4. **Don't Use `Access-Control-Allow-Origin: *` with Credentials**
   - Will cause CORS errors
   - Must specify exact origin

5. **Don't Skip HTTPS in Production**
   - Secure cookies won't work
   - Tokens can be intercepted

---

## Development Setup

### Frontend (.env)

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

### Backend Configuration

**Allow Frontend Origin:**
```javascript
// Node.js/Express
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true,
}));
```

**Cookie Settings (Development):**
```javascript
res.cookie('token', jwt, {
  httpOnly: true,
  secure: false, // false for HTTP in development
  sameSite: 'lax', // or 'strict'
  maxAge: 7 * 24 * 60 * 60 * 1000,
});
```

---

## Production Setup

### Frontend

**Environment Variables:**
```env
VITE_API_BASE_URL=https://api.yourdomain.com/api
```

### Backend

**CORS Configuration:**
```javascript
app.use(cors({
  origin: 'https://yourdomain.com',
  credentials: true,
}));
```

**Cookie Settings:**
```javascript
res.cookie('token', jwt, {
  httpOnly: true,
  secure: true, // HTTPS only
  sameSite: 'strict', // Maximum protection
  maxAge: 7 * 24 * 60 * 60 * 1000,
  domain: '.yourdomain.com', // Share across subdomains
});
```

---

## Troubleshooting

### Issue: Cookies Not Being Set

**Check:**
1. ✅ Backend sends `Set-Cookie` header
2. ✅ `withCredentials: true` in axios config
3. ✅ CORS configured with `credentials: true`
4. ✅ Origin matches exactly (no trailing slash)
5. ✅ `Secure` attribute matches protocol (HTTP/HTTPS)

**Debug:**
```javascript
// Check response headers
console.log(response.headers['set-cookie']);
```

### Issue: Cookies Not Being Sent

**Check:**
1. ✅ Cookie exists in browser (DevTools → Application → Cookies)
2. ✅ `withCredentials: true` in axios
3. ✅ Cookie `Path` matches request path
4. ✅ Cookie `Domain` matches request domain
5. ✅ Cookie not expired

**Debug:**
```javascript
// Check request headers
console.log(config.headers['Cookie']);
```

### Issue: CORS Errors

**Error:** `Access to XMLHttpRequest has been blocked by CORS policy`

**Solution:**
```javascript
// Backend must have:
cors({
  origin: 'http://localhost:5173', // Exact match
  credentials: true, // Allow credentials
})

// Frontend must have:
axios.create({
  withCredentials: true, // Send credentials
})
```

### Issue: 401 Unauthorized on Every Request

**Check:**
1. ✅ Cookie is being sent (Network tab → Headers → Cookie)
2. ✅ Backend reads cookie correctly
3. ✅ Token is valid (not expired)
4. ✅ Cookie name matches (frontend expects `token`)

---

## Testing

### Test Cookie Flow

```bash
# 1. Login
curl -c cookies.txt \
  -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"user":{"email":"test@example.com","password":"password"}}'

# 2. Check cookie was set
cat cookies.txt

# 3. Make authenticated request
curl -b cookies.txt \
  -X GET http://localhost:3000/api/auth/current_user

# 4. Logout
curl -b cookies.txt -c cookies.txt \
  -X DELETE http://localhost:3000/api/auth/logout

# 5. Check cookie was cleared
cat cookies.txt
```

### Browser DevTools

1. **Check Cookie:**
   - Open DevTools
   - Application/Storage tab
   - Cookies → http://localhost:3000
   - Look for `token` cookie

2. **Check Request:**
   - Network tab
   - Find request
   - Headers → Cookie header

3. **Check Response:**
   - Network tab
   - Find login response
   - Headers → Set-Cookie header

---

## Comparison: Cookies vs localStorage

| Feature | HTTP-only Cookies | localStorage |
|---------|------------------|--------------|
| XSS Protection | ✅ Yes | ❌ No |
| Automatic Handling | ✅ Yes | ❌ Manual |
| CSRF Risk | ⚠️ Mitigated with SameSite | ✅ No risk |
| Size Limit | 4KB per cookie | 5-10MB |
| Expiration | Server-controlled | Manual |
| Cross-origin | Complex | Simple |
| Security | 🔒 More Secure | ⚠️ Less Secure |

---

## Summary

✅ **HTTP-only cookies** for authentication
✅ **No localStorage** needed
✅ **Automatic** cookie handling by browser
✅ **More secure** against XSS attacks
✅ **withCredentials: true** required
✅ **CORS** must allow credentials
✅ **Server** sets/clears cookies

**Your authentication is secure and follows industry best practices!** 🔒🚀
