# Global Query Client Setup - Red Rwanda

## ✅ What's Been Configured

The React Query client has been set up globally, eliminating the need to use `useQueryClient()` hook in components and custom hooks.

---

## 📁 File Structure

```
src/
├── lib/
│   ├── queryClient.ts       # ✅ Global queryClient instance
│   ├── axios.ts             # ✅ Axios instance with JWT handling
│   ├── utils.ts             # Utility functions
│   └── index.ts             # ✅ Central exports
├── hooks/
│   ├── useAuthQuery.ts      # ✅ Auth hooks using global client
│   └── useAuth.ts           # ✅ Main auth hook
├── services/
│   └── auth.service.ts      # ✅ Auth API service
└── App.tsx                  # ✅ Uses global queryClient
```

---

## 🎯 Global Query Client Configuration

### Location: `src/lib/queryClient.ts`

```typescript
import { QueryClient } from "@tanstack/react-query";

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
      gcTime: 10 * 60 * 1000, // 10 minutes
    },
    mutations: {
      retry: 0,
    },
  },
});
```

### Helper Functions Available

```typescript
// Invalidate all auth queries
invalidateAuth()

// Clear all queries from cache
clearAllQueries()

// Set user data in cache
setUserInCache(user)

// Remove user data from cache
removeUserFromCache()
```

---

## 🚀 Usage Examples

### ❌ OLD WAY (Don't do this)

```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreatePost() {
  const queryClient = useQueryClient(); // ❌ Not needed!
  
  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}
```

### ✅ NEW WAY (Global queryClient)

```typescript
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function useCreatePost() {
  // No useQueryClient() needed!
  
  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}
```

---

## 📝 Authentication Example

### Login Hook (useAuthQuery.ts)

```typescript
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { setUserInCache } from "../lib/queryClient";
import authService from "../services/auth.service";

export function useLogin() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: authService.login,
    onSuccess: (data) => {
      // Direct use of helper function
      setUserInCache(data.data);
      navigate("/");
    },
  });
}
```

### Logout Hook

```typescript
import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router";
import { clearAllQueries } from "../lib/queryClient";
import authService from "../services/auth.service";

export function useLogout() {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: () => {
      authService.logout();
      return Promise.resolve();
    },
    onSuccess: () => {
      // Clear all cache using global function
      clearAllQueries();
      navigate("/login");
    },
  });
}
```

---

## 🔧 Using in Services

You can also use the global queryClient directly in service files:

```typescript
// src/services/posts.service.ts
import api from '../lib/axios';
import { queryClient } from '../lib/queryClient';

const postsService = {
  async create(data: CreatePostData) {
    const response = await api.post('/posts', { post: data });
    
    // Invalidate cache directly from service
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    
    return response.data.data;
  },
  
  async delete(id: number) {
    await api.delete(`/posts/${id}`);
    
    // Update cache directly
    queryClient.removeQueries({ queryKey: ['posts', id] });
    queryClient.invalidateQueries({ queryKey: ['posts', 'list'] });
  },
};

export default postsService;
```

---

## 💡 Benefits

✅ **No Hook Dependency**: Don't need `useQueryClient()` in every hook
✅ **Use Anywhere**: Services, utilities, non-React files
✅ **Cleaner Code**: Less boilerplate
✅ **Type Safe**: Full TypeScript support
✅ **Consistent**: Single source of truth for cache operations
✅ **Testable**: Easy to mock in tests

---

## 🎨 Common Patterns

### Pattern 1: Mutation with Cache Update

```typescript
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function useUpdatePost() {
  return useMutation({
    mutationFn: ({ id, data }) => postsService.update(id, data),
    onSuccess: (updatedPost) => {
      // Update specific post in cache
      queryClient.setQueryData(['posts', updatedPost.id], updatedPost);
      
      // Invalidate lists
      queryClient.invalidateQueries({ queryKey: ['posts', 'list'] });
    },
  });
}
```

### Pattern 2: Optimistic Updates

```typescript
export function useLikePost() {
  return useMutation({
    mutationFn: (postId: number) => api.post(`/posts/${postId}/like`),
    onMutate: async (postId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['posts', postId] });
      
      // Snapshot previous value
      const previous = queryClient.getQueryData(['posts', postId]);
      
      // Optimistically update
      queryClient.setQueryData(['posts', postId], (old: any) => ({
        ...old,
        likes_count: old.likes_count + 1,
        liked: true,
      }));
      
      return { previous };
    },
    onError: (err, postId, context) => {
      // Rollback on error
      queryClient.setQueryData(['posts', postId], context?.previous);
    },
    onSettled: (data, error, postId) => {
      // Refetch after mutation
      queryClient.invalidateQueries({ queryKey: ['posts', postId] });
    },
  });
}
```

### Pattern 3: Manual Refetch

```typescript
import { queryClient } from '@/lib/queryClient';

function RefreshButton() {
  const handleRefresh = () => {
    // Invalidate to trigger refetch
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    
    // Or force immediate refetch
    queryClient.refetchQueries({ queryKey: ['posts'] });
  };
  
  return <button onClick={handleRefresh}>Refresh</button>;
}
```

### Pattern 4: Prefetch on Hover

```typescript
import { queryClient } from '@/lib/queryClient';

function PostCard({ postId }: { postId: number }) {
  const handleMouseEnter = () => {
    queryClient.prefetchQuery({
      queryKey: ['posts', postId],
      queryFn: () => postsService.getById(postId),
      staleTime: 60 * 1000,
    });
  };
  
  return (
    <div onMouseEnter={handleMouseEnter}>
      <Link to={`/posts/${postId}`}>View Post</Link>
    </div>
  );
}
```

---

## 📦 Central Exports

Import from `src/lib/index.ts`:

```typescript
import { 
  api,                    // Axios instance
  queryClient,            // Global query client
  invalidateAuth,         // Helper: invalidate auth queries
  clearAllQueries,        // Helper: clear all cache
  setUserInCache,         // Helper: update user in cache
  removeUserFromCache,    // Helper: remove user from cache
  cn,                     // Utility: className merger
} from '@/lib';
```

---

## 🧪 Testing

Mock the global queryClient in tests:

```typescript
import { queryClient } from '@/lib/queryClient';

beforeEach(() => {
  queryClient.clear();
});

test('should update cache', async () => {
  const user = { id: 1, name: 'John' };
  
  queryClient.setQueryData(['auth', 'currentUser'], user);
  
  const cached = queryClient.getQueryData(['auth', 'currentUser']);
  expect(cached).toEqual(user);
});
```

---

## 🎯 Query Key Conventions

Use consistent query key structures:

```typescript
export const QUERY_KEYS = {
  // Auth
  auth: {
    currentUser: ['auth', 'currentUser'] as const,
  },
  
  // Posts
  posts: {
    all: ['posts'] as const,
    lists: () => [...QUERY_KEYS.posts.all, 'list'] as const,
    detail: (id: number) => [...QUERY_KEYS.posts.all, id] as const,
  },
  
  // Users
  users: {
    all: ['users'] as const,
    detail: (id: number) => [...QUERY_KEYS.users.all, id] as const,
    posts: (id: number) => [...QUERY_KEYS.users.all, id, 'posts'] as const,
  },
};
```

---

## ⚠️ Important Notes

1. **Don't use `useQueryClient()`** - Use global `queryClient` instead
2. **Import from `@/lib/queryClient`** or `@/lib`
3. **Use helper functions** for common operations
4. **Keep query keys consistent** across the app
5. **Clear cache on logout** using `clearAllQueries()`

---

## 📚 Available Methods

All React Query methods available on global client:

```typescript
// Cache operations
queryClient.getQueryData(key)
queryClient.setQueryData(key, data)
queryClient.invalidateQueries({ queryKey })
queryClient.refetchQueries({ queryKey })
queryClient.removeQueries({ queryKey })
queryClient.clear()
queryClient.cancelQueries({ queryKey })

// Prefetch
queryClient.prefetchQuery({ queryKey, queryFn })
queryClient.prefetchInfiniteQuery({ queryKey, queryFn })

// State
queryClient.getQueryState(key)
queryClient.isFetching(key)
```

---

## ✅ Summary

- ✅ Global `queryClient` configured in `src/lib/queryClient.ts`
- ✅ Import directly without using `useQueryClient()` hook
- ✅ Use in hooks, services, utilities, anywhere
- ✅ Helper functions for common operations
- ✅ Cleaner, more maintainable code
- ✅ Full TypeScript support

**No more `useQueryClient()` hook needed!** 🚀

---

## 📖 Documentation

- **Full Query Usage**: `src/lib/QUERY_CLIENT_USAGE.md`
- **React Query Guide**: `REACT_QUERY.md`
- **API Integration**: `API.md`
- **Quick Start**: `QUICKSTART.md`
