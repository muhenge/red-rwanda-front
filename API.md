# Red Rwanda API Integration Guide

## Base URL

```
http://localhost:3000/api
```

Set in `.env` file:

```env
VITE_API_BASE_URL=http://localhost:3000/api
```

---

## Authentication

This application uses **HTTP-only cookies** for authentication instead of localStorage.

**How it works:**

- Server sets HTTP-only cookie on login/signup
- Browser automatically sends cookie with every request
- No need to manually add Authorization headers
- More secure - JavaScript cannot access the cookie

**Requirements:**

- `withCredentials: true` in axios config ✅ (already configured)
- Backend must set `Set-Cookie` header on login/signup
- Backend CORS must allow credentials from frontend origin

---

## API Endpoints

### 1. Login

**Endpoint**: `POST /api/auth/login`

**Request Body**:

```json
{
  "user": {
    "email": "sandra.irakoze@example.com",
    "password": "DataPower@2025"
  }
}
```

**Response** (200 OK):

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
    "created_at": "2025-11-13T07:05:15.346Z",
    "updated_at": "2025-11-13T07:05:15.346Z",
    "slug": "sandrairakoze",
    "login_token": null,
    "login_token_sent_at": null,
    "jti": null,
    "about": "I love transforming raw data into meaningful insights using Python, machine learning, and visualization tools. Always learning and experimenting with AI."
  }
}
```

**Response Headers**:

```
Set-Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; HttpOnly; Secure; SameSite=Strict; Max-Age=604800; Path=/
```

**Cookie Attributes:**

- `HttpOnly`: Prevents JavaScript access (XSS protection)
- `Secure`: Only sent over HTTPS in production
- `SameSite=Strict`: CSRF protection
- `Max-Age`: Cookie expiration time (in seconds)
- `Path=/`: Available for all routes

**Usage**:

```typescript
import authService from "@/services/auth.service";

const result = await authService.login({
  email: "sandra.irakoze@example.com",
  password: "DataPower@2025",
});

console.log(result.data); // User object
// Cookie automatically set by server and stored by browser
```

---

### 2. Sign Up

**Endpoint**: `POST /api/auth/signup`

**Request Body**:

```json
{
  "user": {
    "firstname": "John",
    "lastname": "Doe",
    "username": "johndoe",
    "email": "john.doe@example.com",
    "password": "SecurePass@2025",
    "bio": "Software developer",
    "about": "Passionate about building great products"
  }
}
```

**Response** (201 Created):

```json
{
  "message": "Account created successfully.",
  "data": {
    "id": 33,
    "email": "john.doe@example.com",
    "firstname": "John",
    "lastname": "Doe",
    "username": "johndoe",
    "bio": "Software developer",
    "created_at": "2025-01-15T10:30:00.000Z",
    "updated_at": "2025-01-15T10:30:00.000Z",
    "slug": "johndoe",
    "login_token": null,
    "login_token_sent_at": null,
    "jti": null,
    "about": "Passionate about building great products"
  }
}
```

**Response Headers**:

```
Set-Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...; HttpOnly; Secure; SameSite=Strict; Max-Age=604800; Path=/
```

**Usage**:

```typescript
import authService from "@/services/auth.service";

const result = await authService.signup({
  firstname: "John",
  lastname: "Doe",
  username: "johndoe",
  email: "john.doe@example.com",
  password: "SecurePass@2025",
  bio: "Software developer",
  about: "Passionate about building great products",
});

console.log(result.data); // User object
// Cookie automatically set by server and stored by browser
```

---

### 3. Get Current User

**Endpoint**: `GET /api/auth/current_user`

**Headers**:

```
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

_Note: Browser automatically includes cookie when `withCredentials: true` is set_

**Response** (200 OK):

```json
{
  "message": "Current user retrieved successfully.",
  "data": {
    "id": 32,
    "email": "sandra.irakoze@example.com",
    "firstname": "Sandra",
    "lastname": "Irakoze",
    "username": "sandrairakoze",
    "bio": "Data scientist passionate about insights and AI.",
    "created_at": "2025-11-13T07:05:15.346Z",
    "updated_at": "2025-11-13T07:05:15.346Z",
    "slug": "sandrairakoze",
    "login_token": null,
    "login_token_sent_at": null,
    "jti": null,
    "about": "I love transforming raw data into meaningful insights using Python, machine learning, and visualization tools. Always learning and experimenting with AI."
  }
}
```

**Usage**:

```typescript
import authService from "@/services/auth.service";

const user = await authService.getCurrentUser();
console.log(user); // User object
```

---

### 4. Logout

**Endpoint**: `DELETE /api/auth/logout`

**Headers**:

```
Cookie: token=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Response** (200 OK):

```json
{
  "message": "Logged out successfully."
}
```

**Response Headers**:

```
Set-Cookie: token=; Max-Age=0; Path=/
```

**Usage**:

```typescript
import authService from "@/services/auth.service";

await authService.logout();
// Cookie automatically cleared by server
// React Query cache cleared
// Redirected to login page
```

---

## User Object Structure

```typescript
interface User {
  id: number;
  email: string;
  firstname: string;
  lastname: string;
  username: string;
  bio: string;
  about: string;
  slug: string;
  created_at: string;
  updated_at: string;
  login_token: string | null;
  login_token_sent_at: string | null;
  jti: string | null;
}
```

---

## Error Responses

### 400 Bad Request

```json
{
  "message": "Validation failed",
  "errors": {
    "email": ["Email is required", "Email must be valid"],
    "password": ["Password is required"]
  }
}
```

### 401 Unauthorized

```json
{
  "message": "Invalid credentials"
}
```

### 422 Unprocessable Entity

```json
{
  "message": "Email has already been taken",
  "errors": {
    "email": ["has already been taken"]
  }
}
```

### 500 Internal Server Error

```json
{
  "message": "Something went wrong"
}
```

---

## Authentication Flow

### Login Flow

```
1. User submits email and password
   ↓
2. POST /api/auth/login
   ↓
3. Server validates credentials
   ↓
4. Server sets HTTP-only cookie in response headers
   Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict
   ↓
5. Browser automatically stores cookie
   ↓
6. React Query caches user data
   ↓
7. Nav component shows authenticated UI
```

### Signup Flow

```
1. User submits registration data
   ↓
2. POST /api/auth/signup
   ↓
3. Server validates data and creates user
   ↓
4. Server sets HTTP-only cookie in response headers
   Set-Cookie: token=xxx; HttpOnly; Secure; SameSite=Strict
   ↓
5. Browser automatically stores cookie
   ↓
6. React Query caches user data
   ↓
7. User redirected to home/dashboard
```

### Protected Route Flow

```
1. User navigates to protected page
   ↓
2. Browser automatically includes cookie in request
   Cookie: token=xxx
   ↓
3. GET /api/auth/current_user (or any protected endpoint)
   ↓
4. Server reads cookie and validates token
   ↓
5. If valid: Returns data
   If invalid: Returns 401
   ↓
6. On 401: User redirected to /login
```

---

## Using the Auth Service

### Import

```typescript
import authService from "@/services/auth.service";
```

### Login

```typescript
try {
  const response = await authService.login({
    email: "user@example.com",
    password: "password123",
  });
  console.log("Logged in:", response.data);
  // Token automatically stored
} catch (error) {
  console.error("Login failed:", error);
}
```

### Sign Up

```typescript
try {
  const response = await authService.signup({
    firstname: "John",
    lastname: "Doe",
    username: "johndoe",
    email: "john@example.com",
    password: "SecurePass@2025",
    bio: "Developer",
    about: "Love coding",
  });
  console.log("Signed up:", response.data);
} catch (error) {
  console.error("Signup failed:", error);
}
```

### Get Current User

```typescript
try {
  const user = await authService.getCurrentUser();
  console.log("Current user:", user);
} catch (error) {
  console.error("Not authenticated:", error);
}
```

### Check Authentication

```typescript
if (authService.isAuthenticated()) {
  console.log("User is logged in");
} else {
  console.log("User is not logged in");
}
```

### Logout

```typescript
authService.logout();
// Token removed from localStorage
// Redirect user to login page
```

---

## Using the useAuth Hook

### Import

```typescript
import { useAuth } from "@/hooks/useAuth";
```

### In Component

```typescript
function MyComponent() {
  const { user, isAuthenticated, isLoading, login, signup, logout } = useAuth();

  if (isLoading) {
    return <div>Loading...</div>;
  }

  if (isAuthenticated) {
    return (
      <div>
        <h1>Welcome {user.firstname} {user.lastname}!</h1>
        <p>@{user.username}</p>
        <button onClick={logout}>Logout</button>
      </div>
    );
  }

  return <div>Please log in</div>;
}
```

### Login Form Example

```typescript
function LoginForm() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const result = await login({ email, password });

    if (result.success) {
      // Redirect or show success
      window.location.href = '/';
    } else {
      setError(result.error || 'Login failed');
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {error && <div className="error">{error}</div>}
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email"
        required
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
        required
      />
      <button type="submit">Login</button>
    </form>
  );
}
```

---

## Axios Configuration

The axios instance is configured in `src/lib/axios.ts`:

### Features

- ✅ Base URL from environment variables
- ✅ Automatic token injection in request headers
- ✅ Token extraction from response headers
- ✅ 401 error handling (auto-redirect to login)
- ✅ CORS support with credentials

### Request Interceptor

```typescript
// Automatically adds token to requests
config.headers.Authorization = `Bearer ${token}`;
```

### Response Interceptor

```typescript
// Automatically extracts token from login/signup responses
const authHeader = response.headers["authorization"];
if (authHeader && authHeader.startsWith("Bearer ")) {
  const token = authHeader.substring(7);
  localStorage.setItem("access_token", token);
}
```

---

## Security Notes

### Current Implementation

- ✅ HTTP-only cookies (secure)
- ✅ Automatic cookie handling by browser
- ✅ CORS enabled with credentials
- ✅ XSS protection (JavaScript cannot access cookies)
- ✅ CSRF protection (SameSite attribute)

### Best Practices (Already Implemented)

1. ✅ HTTP-only cookies (more secure than localStorage)
2. ✅ withCredentials: true (axios sends cookies)
3. ✅ CORS configured for credentials
4. ✅ SameSite cookie attribute (CSRF protection)

### Additional Recommendations

1. ⚠️ Use HTTPS in production (required for Secure cookies)
2. ⚠️ Validate all user inputs on backend
3. ⚠️ Implement rate limiting on API endpoints
4. ⚠️ Use strong password requirements
5. ⚠️ Set appropriate cookie expiration
6. ⚠️ Monitor for suspicious activity

---

## Testing API Calls

### Using curl

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "user": {
      "email": "sandra.irakoze@example.com",
      "password": "DataPower@2025"
    }
  }' \
  -i

# Get Current User
curl -X GET http://localhost:3000/api/auth/current_user \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

### Using Postman

1. Create new request
2. Set method to POST
3. URL: `http://localhost:3000/api/auth/login`
4. Headers: `Content-Type: application/json`
5. Body (raw JSON):

```json
{
  "user": {
    "email": "sandra.irakoze@example.com",
    "password": "DataPower@2025"
  }
}
```

6. Send request
7. Copy token from `Authorization` header
8. Use token for subsequent requests

---

## Troubleshooting

### Cookie not being set

- Check `Set-Cookie` header in response (Network tab)
- Verify `withCredentials: true` in axios config
- Check backend CORS allows credentials
- Ensure frontend origin matches backend CORS config exactly
- Verify cookie attributes (HttpOnly, SameSite, Secure)

### 401 Unauthorized

- Cookie expired or invalid
- Check cookie is being sent in request (Network tab → Headers → Cookie)
- Verify backend reads cookie correctly
- Check cookie Path and Domain settings

### CORS errors

- Backend must set specific origin (not `*`) when using credentials
- Check `withCredentials: true` in axios config ✅
- Backend CORS must have `credentials: true`
- Ensure no trailing slashes in origin URLs

### API not reachable

- Check API is running on correct port
- Verify `VITE_API_BASE_URL` in `.env`
- Test with curl or Postman first

---

## Next Steps

### Recommended API Endpoints to Implement

#### Posts

- `GET /api/posts` - Get all posts (feed)
- `GET /api/posts/:id` - Get single post
- `POST /api/posts` - Create post
- `PUT /api/posts/:id` - Update post
- `DELETE /api/posts/:id` - Delete post

#### Users

- `GET /api/users/:username` - Get user profile
- `PUT /api/users/:id` - Update user profile
- `GET /api/users/:username/posts` - Get user's posts

#### Interactions

- `POST /api/posts/:id/like` - Like post
- `DELETE /api/posts/:id/like` - Unlike post
- `POST /api/posts/:id/bookmark` - Bookmark post
- `DELETE /api/posts/:id/bookmark` - Remove bookmark
- `POST /api/posts/:id/comments` - Add comment

#### Follow System

- `POST /api/users/:id/follow` - Follow user
- `DELETE /api/users/:id/follow` - Unfollow user
- `GET /api/users/:id/followers` - Get followers
- `GET /api/users/:id/following` - Get following

---

## Summary

✅ Authentication fully configured
✅ Token management automated
✅ Auth service created
✅ useAuth hook ready
✅ Nav component integrated
✅ Error handling implemented

**Ready to build your Twitter-like application!** 🚀

---

## Backend Requirements for Cookie Auth

Your Rails backend must:

### 1. Set Cookie on Login/Signup

```ruby
# app/controllers/auth_controller.rb
def login
  # Validate credentials
  user = User.find_by(email: params[:user][:email])

  if user&.authenticate(params[:user][:password])
    # Generate JWT token
    token = encode_token(user_id: user.id)

    # Set HTTP-only cookie
    cookies.signed[:token] = {
      value: token,
      httponly: true,
      secure: Rails.env.production?,
      same_site: :strict,
      expires: 7.days.from_now
    }

    render json: { message: 'Logged in successfully.', data: user }, status: :ok
  else
    render json: { message: 'Invalid credentials' }, status: :unauthorized
  end
end
```

### 2. Read Cookie on Requests

```ruby
# app/controllers/application_controller.rb
before_action :authenticate_user

private

def authenticate_user
  token = cookies.signed[:token]

  if token
    begin
      decoded = decode_token(token)
      @current_user = User.find(decoded[:user_id])
    rescue ActiveRecord::RecordNotFound, JWT::DecodeError
      render json: { message: 'Invalid token' }, status: :unauthorized
    end
  else
    render json: { message: 'No token provided' }, status: :unauthorized
  end
end
```

### 3. Clear Cookie on Logout

```ruby
def logout
  cookies.delete(:token)
  render json: { message: 'Logged out successfully.' }, status: :ok
end
```

### 4. Configure CORS

```ruby
# config/initializers/cors.rb
Rails.application.config.middleware.insert_before 0, Rack::Cors do
  allow do
    origins 'http://localhost:5173' # Your frontend URL

    resource '*',
      headers: :any,
      methods: [:get, :post, :put, :patch, :delete, :options, :head],
      credentials: true # ← CRITICAL for cookies
  end
end
```

**Important:** With `credentials: true`, you CANNOT use `origins '*'` - must specify exact frontend URL.
