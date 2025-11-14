# Global Query Client Usage Guide

## Overview

The `queryClient` is configured globally and can be imported directly in any file without using the `useQueryClient()` hook.

## Configuration

The global query client is configured in `src/lib/queryClient.ts` with:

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

## Benefits

✅ No need to call `useQueryClient()` in every component/hook
✅ Can be used in non-React files (services, utilities)
✅ Centralized configuration
✅ Cleaner, more maintainable code

---

## Usage

### Import the Global Client

```typescript
import { queryClient } from '@/lib/queryClient';
// or
import { queryClient } from '@/lib';
```

### 1. In React Hooks

**Before (using useQueryClient):**
```typescript
import { useMutation, useQueryClient } from "@tanstack/react-query";

export function useCreatePost() {
  const queryClient = useQueryClient(); // ❌ No longer needed
  
  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] });
    },
  });
}
```

**After (using global queryClient):**
```typescript
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function useCreatePost() {
  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['posts'] }); // ✅ Direct import
    },
  });
}
```

### 2. In Service Files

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
    
    // Remove specific post from cache
    queryClient.removeQueries({ queryKey: ['posts', id] });
    
    // Invalidate posts list
    queryClient.invalidateQueries({ queryKey: ['posts', 'list'] });
  },
};

export default postsService;
```

### 3. In Utility Functions

```typescript
// src/utils/auth.ts
import { queryClient } from '@/lib/queryClient';

export function handleLogout() {
  // Clear token
  localStorage.removeItem('access_token');
  
  // Clear all queries
  queryClient.clear();
  
  // Redirect
  window.location.href = '/login';
}

export function refreshUserData() {
  // Refetch current user
  queryClient.invalidateQueries({ queryKey: ['auth', 'currentUser'] });
}
```

### 4. In Event Handlers

```typescript
// src/components/PostActions.tsx
import { queryClient } from '@/lib/queryClient';

function PostActions({ postId }: { postId: number }) {
  const handleOptimisticLike = () => {
    // Optimistically update cache
    queryClient.setQueryData(['posts', postId], (old: any) => ({
      ...old,
      likes_count: old.likes_count + 1,
      liked: true,
    }));
    
    // Then make API call
    api.post(`/posts/${postId}/like`);
  };
  
  return (
    <button onClick={handleOptimisticLike}>
      Like
    </button>
  );
}
```

---

## Helper Functions

Use the provided helper functions from `src/lib/queryClient.ts`:

### 1. invalidateAuth()

Invalidate all authentication-related queries:

```typescript
import { invalidateAuth } from '@/lib/queryClient';

// After updating user profile
await updateProfile(data);
invalidateAuth(); // Refetches current user
```

### 2. clearAllQueries()

Clear all cached queries (useful for logout):

```typescript
import { clearAllQueries } from '@/lib/queryClient';

function logout() {
  localStorage.removeItem('access_token');
  clearAllQueries();
  window.location.href = '/login';
}
```

### 3. setUserInCache()

Update user data in cache without refetching:

```typescript
import { setUserInCache } from '@/lib/queryClient';

// After login
const user = await authService.login(credentials);
setUserInCache(user); // Updates cache immediately
```

### 4. removeUserFromCache()

Remove user from cache:

```typescript
import { removeUserFromCache } from '@/lib/queryClient';

function logout() {
  removeUserFromCache(); // Removes user from cache
  localStorage.removeItem('access_token');
}
```

---

## Common Patterns

### Pattern 1: Mutation with Cache Update

```typescript
import { useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";

export function useUpdatePost() {
  return useMutation({
    mutationFn: ({ id, data }) => postsService.update(id, data),
    onMutate: async ({ id, data }) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['posts', id] });
      
      // Snapshot previous value
      const previous = queryClient.getQueryData(['posts', id]);
      
      // Optimistically update
      queryClient.setQueryData(['posts', id], (old: any) => ({
        ...old,
        ...data,
      }));
      
      return { previous };
    },
    onError: (err, { id }, context) => {
      // Rollback on error
      queryClient.setQueryData(['posts', id], context?.previous);
    },
    onSettled: (data, error, { id }) => {
      // Refetch after mutation
      queryClient.invalidateQueries({ queryKey: ['posts', id] });
    },
  });
}
```

### Pattern 2: Manual Refetch

```typescript
import { queryClient } from '@/lib/queryClient';

function RefreshButton() {
  const handleRefresh = () => {
    // Refetch specific query
    queryClient.invalidateQueries({ queryKey: ['posts'] });
    
    // Or force refetch immediately
    queryClient.refetchQueries({ queryKey: ['posts'] });
  };
  
  return <button onClick={handleRefresh}>Refresh</button>;
}
```

### Pattern 3: Prefetch Data

```typescript
import { queryClient } from '@/lib/queryClient';

function PostCard({ postId }: { postId: number }) {
  const handleMouseEnter = () => {
    // Prefetch post details on hover
    queryClient.prefetchQuery({
      queryKey: ['posts', postId],
      queryFn: () => postsService.getById(postId),
      staleTime: 60 * 1000, // 1 minute
    });
  };
  
  return (
    <div onMouseEnter={handleMouseEnter}>
      <Link to={`/posts/${postId}`}>View Post</Link>
    </div>
  );
}
```

### Pattern 4: Get Cached Data

```typescript
import { queryClient } from '@/lib/queryClient';

function getCurrentUser() {
  // Get user from cache without triggering refetch
  const user = queryClient.getQueryData(['auth', 'currentUser']);
  return user;
}

function isUserLoggedIn() {
  const user = queryClient.getQueryData(['auth', 'currentUser']);
  return !!user;
}
```

---

## Direct queryClient Methods

All React Query methods are available on the global client:

### Cache Management

```typescript
// Get query data
const data = queryClient.getQueryData(['posts', 1]);

// Set query data
queryClient.setQueryData(['posts', 1], newData);

// Invalidate queries
queryClient.invalidateQueries({ queryKey: ['posts'] });

// Refetch queries
queryClient.refetchQueries({ queryKey: ['posts'] });

// Remove queries
queryClient.removeQueries({ queryKey: ['posts', 1] });

// Clear all cache
queryClient.clear();

// Cancel queries
queryClient.cancelQueries({ queryKey: ['posts'] });
```

### Prefetch

```typescript
// Prefetch query
await queryClient.prefetchQuery({
  queryKey: ['posts'],
  queryFn: postsService.getAll,
});

// Prefetch infinite query
await queryClient.prefetchInfiniteQuery({
  queryKey: ['posts', 'infinite'],
  queryFn: ({ pageParam }) => postsService.getPaginated(pageParam),
});
```

### Query State

```typescript
// Get query state
const state = queryClient.getQueryState(['posts', 1]);
console.log(state?.status); // 'loading' | 'error' | 'success'

// Check if query is fetching
const isFetching = queryClient.isFetching(['posts']);
```

---

## Best Practices

### ✅ DO

- Use global queryClient for cache manipulation
- Import directly in services and utilities
- Use helper functions (invalidateAuth, clearAllQueries, etc.)
- Keep query keys consistent across the app
- Use TypeScript for query key constants

### ❌ DON'T

- Don't use `useQueryClient()` hook unless you need React context
- Don't manipulate cache in components (use mutations instead)
- Don't create multiple QueryClient instances
- Don't forget to invalidate related queries after mutations

---

## Example: Complete Feature with Global Query Client

```typescript
// src/hooks/usePostsQuery.ts
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import postsService from "@/services/posts.service";

export const POSTS_KEYS = {
  all: ['posts'] as const,
  list: () => [...POSTS_KEYS.all, 'list'] as const,
  detail: (id: number) => [...POSTS_KEYS.all, id] as const,
};

export function usePosts() {
  return useQuery({
    queryKey: POSTS_KEYS.list(),
    queryFn: postsService.getAll,
  });
}

export function usePost(id: number) {
  return useQuery({
    queryKey: POSTS_KEYS.detail(id),
    queryFn: () => postsService.getById(id),
  });
}

export function useCreatePost() {
  return useMutation({
    mutationFn: postsService.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.list() });
    },
  });
}

export function useDeletePost() {
  return useMutation({
    mutationFn: (id: number) => postsService.delete(id),
    onSuccess: (_, id) => {
      queryClient.removeQueries({ queryKey: POSTS_KEYS.detail(id) });
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.list() });
    },
  });
}
```

---

## Summary

✅ Global `queryClient` eliminates need for `useQueryClient()` hook
✅ Can be used in services, utilities, and non-React files
✅ Cleaner code with direct imports
✅ All React Query methods available
✅ Helper functions for common operations

**Use the global queryClient for all cache operations!** 🚀
