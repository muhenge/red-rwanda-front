# API Configuration

This directory contains utility functions and API configuration for the Red Rwanda frontend application.

## Axios Instance (`axios.ts`)

The axios instance is pre-configured with:

- **Base URL**: Automatically reads from `VITE_API_BASE_URL` environment variable
- **Authentication**: Automatically adds Bearer token to all requests
- **Token Refresh**: Handles 401 errors and attempts to refresh the access token
- **Request/Response Interceptors**: Global error handling and token management

### Usage

```typescript
import api from '@/lib/axios';

// GET request
const response = await api.get('/posts');

// POST request
const response = await api.post('/posts', {
  title: 'My Post',
  content: 'Post content...'
});

// PUT request
const response = await api.put('/posts/123', {
  title: 'Updated Title'
});

// DELETE request
const response = await api.delete('/posts/123');
```

### Environment Variables

Create a `.env` file in the root of your project:

```env
VITE_API_BASE_URL=http://localhost:8000/api
```

### Authentication Flow

1. **Login/Register**: Tokens are stored in localStorage
   - `access_token`: Used for API authentication
   - `refresh_token`: Used to obtain new access tokens

2. **Automatic Token Refresh**: When a request receives a 401 error:
   - The interceptor attempts to refresh the token
   - If successful, the original request is retried with the new token
   - If failed, tokens are cleared and user is redirected to login

3. **Logout**: Tokens are removed from localStorage

### Token Storage

Tokens are stored in `localStorage`:
- `access_token`: Short-lived token for API requests
- `refresh_token`: Long-lived token for obtaining new access tokens

### Error Handling

The axios instance automatically handles common errors:
- **401 Unauthorized**: Attempts token refresh
- **Network Errors**: Returns rejected promise with error details
- **Validation Errors**: Returns error response from API

### Example with React Query

```typescript
import { useQuery } from '@tanstack/react-query';
import api from '@/lib/axios';

function MyComponent() {
  const { data, isLoading, error } = useQuery({
    queryKey: ['posts'],
    queryFn: async () => {
      const response = await api.get('/posts');
      return response.data;
    },
  });

  // Your component logic
}
```

## Utils (`utils.ts`)

### `cn()` - Class Name Helper

Utility function to merge Tailwind CSS classes with proper conflict resolution.

```typescript
import { cn } from '@/lib/utils';

// Basic usage
<div className={cn('px-4 py-2', 'text-red-600')} />

// Conditional classes
<div className={cn(
  'px-4 py-2',
  isActive && 'bg-red-600',
  isDisabled ? 'opacity-50' : 'opacity-100'
)} />

// Overriding classes (later classes override earlier ones)
<div className={cn('px-2 py-1', 'px-4')} />
// Results in: px-4 py-1
```

## Best Practices

1. **Always use the configured axios instance** instead of creating new instances
2. **Don't store sensitive data** in localStorage in production (consider httpOnly cookies)
3. **Handle loading states** in your components when making API calls
4. **Use React Query** for data fetching, caching, and synchronization
5. **Implement proper error boundaries** to catch and display API errors gracefully

## Security Considerations

- The current setup uses localStorage for token storage (simple but less secure)
- For production, consider:
  - Using httpOnly cookies for token storage
  - Implementing CSRF protection
  - Using secure, SameSite cookies
  - Implementing proper CORS configuration on the backend
  - Rate limiting on the API
  - Input validation and sanitization
