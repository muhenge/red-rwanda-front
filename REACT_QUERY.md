# React Query Integration Guide

## Overview

This project uses **TanStack React Query (v5)** for all API data fetching, caching, and state management.

## Why React Query?

- ✅ Automatic caching and background refetching
- ✅ Optimistic updates
- ✅ Request deduplication
- ✅ Pagination and infinite scroll support
- ✅ Loading and error states built-in
- ✅ Automatic retry on failure
- ✅ Cache invalidation strategies

---

## Setup

React Query is already configured in `src/App.tsx`:

```tsx
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
      staleTime: 5 * 60 * 1000, // 5 minutes
    },
  },
});

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  );
}
```

---

## Authentication with React Query

### Using the Hooks

#### 1. Get Current User

```tsx
import { useCurrentUser } from '@/hooks/useAuthQuery';

function Profile() {
  const { data: user, isLoading, error } = useCurrentUser();

  if (isLoading) return <div>Loading...</div>;
  if (error) return <div>Error loading user</div>;

  return (
    <div>
      <h1>{user.firstname} {user.lastname}</h1>
      <p>@{user.username}</p>
    </div>
  );
}
```

#### 2. Login

```tsx
import { useLogin } from '@/hooks/useAuthQuery';

function LoginForm() {
  const loginMutation = useLogin();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await loginMutation.mutateAsync({ email, password });
      // User automatically redirected to home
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
        placeholder="Email"
      />
      <input
        type="password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        placeholder="Password"
      />
      <button type="submit" disabled={loginMutation.isPending}>
        {loginMutation.isPending ? 'Logging in...' : 'Login'}
      </button>
      {loginMutation.isError && (
        <div className="error">
          {loginMutation.error?.message || 'Login failed'}
        </div>
      )}
    </form>
  );
}
```

#### 3. Signup

```tsx
import { useSignup } from '@/hooks/useAuthQuery';

function SignupForm() {
  const signupMutation = useSignup();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    try {
      await signupMutation.mutateAsync({
        firstname: 'John',
        lastname: 'Doe',
        username: 'johndoe',
        email: 'john@example.com',
        password: 'SecurePass@2025',
        bio: 'Developer',
        about: 'Love coding'
      });
    } catch (error) {
      console.error('Signup failed:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      {/* Form fields */}
      <button type="submit" disabled={signupMutation.isPending}>
        {signupMutation.isPending ? 'Creating account...' : 'Sign Up'}
      </button>
    </form>
  );
}
```

#### 4. Logout

```tsx
import { useLogout } from '@/hooks/useAuthQuery';

function Header() {
  const logoutMutation = useLogout();

  return (
    <button onClick={() => logoutMutation.mutate()}>
      {logoutMutation.isPending ? 'Logging out...' : 'Logout'}
    </button>
  );
}
```

#### 5. Use the Main Auth Hook

```tsx
import { useAuth } from '@/hooks/useAuth';

function MyComponent() {
  const { 
    user, 
    isAuthenticated, 
    isLoading, 
    login, 
    signup, 
    logout,
    isLoginLoading,
    isSignupLoading 
  } = useAuth();

  if (isLoading) return <div>Loading...</div>;

  if (!isAuthenticated) {
    return <div>Please log in</div>;
  }

  return (
    <div>
      <h1>Welcome {user.firstname}!</h1>
      <button onClick={logout}>Logout</button>
    </div>
  );
}
```

---

## Creating Custom Query Hooks

### Example: Posts

#### 1. Create Service File

```tsx
// src/services/posts.service.ts
import api from '../lib/axios';

export interface Post {
  id: number;
  title: string;
  content: string;
  author_id: number;
  created_at: string;
  updated_at: string;
}

export interface CreatePostData {
  title: string;
  content: string;
}

const postsService = {
  async getAll(): Promise<Post[]> {
    const response = await api.get('/posts');
    return response.data.data;
  },

  async getById(id: number): Promise<Post> {
    const response = await api.get(`/posts/${id}`);
    return response.data.data;
  },

  async create(data: CreatePostData): Promise<Post> {
    const response = await api.post('/posts', { post: data });
    return response.data.data;
  },

  async update(id: number, data: Partial<CreatePostData>): Promise<Post> {
    const response = await api.put(`/posts/${id}`, { post: data });
    return response.data.data;
  },

  async delete(id: number): Promise<void> {
    await api.delete(`/posts/${id}`);
  },
};

export default postsService;
```

#### 2. Create Query Hooks

```tsx
// src/hooks/usePostsQuery.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import postsService, { CreatePostData } from '../services/posts.service';

// Query keys
export const POSTS_KEYS = {
  all: ['posts'] as const,
  lists: () => [...POSTS_KEYS.all, 'list'] as const,
  list: (filters?: any) => [...POSTS_KEYS.lists(), filters] as const,
  details: () => [...POSTS_KEYS.all, 'detail'] as const,
  detail: (id: number) => [...POSTS_KEYS.details(), id] as const,
};

// Get all posts
export function usePosts() {
  return useQuery({
    queryKey: POSTS_KEYS.lists(),
    queryFn: postsService.getAll,
    staleTime: 2 * 60 * 1000, // 2 minutes
  });
}

// Get single post
export function usePost(id: number) {
  return useQuery({
    queryKey: POSTS_KEYS.detail(id),
    queryFn: () => postsService.getById(id),
    enabled: !!id,
  });
}

// Create post
export function useCreatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: CreatePostData) => postsService.create(data),
    onSuccess: () => {
      // Invalidate and refetch posts list
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.lists() });
    },
  });
}

// Update post
export function useUpdatePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, data }: { id: number; data: Partial<CreatePostData> }) =>
      postsService.update(id, data),
    onSuccess: (updatedPost) => {
      // Update single post in cache
      queryClient.setQueryData(
        POSTS_KEYS.detail(updatedPost.id),
        updatedPost
      );
      // Invalidate posts list
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.lists() });
    },
  });
}

// Delete post
export function useDeletePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: number) => postsService.delete(id),
    onSuccess: () => {
      // Invalidate posts list
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.lists() });
    },
  });
}
```

#### 3. Use in Components

```tsx
import { usePosts, useCreatePost } from '@/hooks/usePostsQuery';

function PostsList() {
  const { data: posts, isLoading, error } = usePosts();
  const createPostMutation = useCreatePost();

  if (isLoading) return <div>Loading posts...</div>;
  if (error) return <div>Error: {error.message}</div>;

  return (
    <div>
      <button 
        onClick={() => createPostMutation.mutate({
          title: 'New Post',
          content: 'Post content'
        })}
      >
        Create Post
      </button>

      {posts?.map(post => (
        <div key={post.id}>
          <h2>{post.title}</h2>
          <p>{post.content}</p>
        </div>
      ))}
    </div>
  );
}
```

---

## Advanced Patterns

### 1. Optimistic Updates

```tsx
export function useLikePost() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (postId: number) => api.post(`/posts/${postId}/like`),
    onMutate: async (postId) => {
      // Cancel outgoing refetches
      await queryClient.cancelQueries({ queryKey: POSTS_KEYS.detail(postId) });

      // Snapshot previous value
      const previousPost = queryClient.getQueryData(POSTS_KEYS.detail(postId));

      // Optimistically update
      queryClient.setQueryData(POSTS_KEYS.detail(postId), (old: any) => ({
        ...old,
        likes_count: old.likes_count + 1,
        liked_by_user: true,
      }));

      // Return context with snapshot
      return { previousPost };
    },
    onError: (err, postId, context) => {
      // Rollback on error
      queryClient.setQueryData(
        POSTS_KEYS.detail(postId),
        context?.previousPost
      );
    },
    onSettled: (data, error, postId) => {
      // Refetch after success or error
      queryClient.invalidateQueries({ queryKey: POSTS_KEYS.detail(postId) });
    },
  });
}
```

### 2. Pagination

```tsx
export function usePaginatedPosts(page: number, limit: number = 10) {
  return useQuery({
    queryKey: POSTS_KEYS.list({ page, limit }),
    queryFn: () => api.get(`/posts?page=${page}&limit=${limit}`),
    keepPreviousData: true,
  });
}

function PostsList() {
  const [page, setPage] = useState(1);
  const { data, isLoading, isPreviousData } = usePaginatedPosts(page);

  return (
    <div>
      {/* Posts list */}
      <button 
        onClick={() => setPage(old => Math.max(old - 1, 1))}
        disabled={page === 1}
      >
        Previous
      </button>
      <button
        onClick={() => setPage(old => old + 1)}
        disabled={isPreviousData || !data?.hasMore}
      >
        Next
      </button>
    </div>
  );
}
```

### 3. Infinite Scroll

```tsx
import { useInfiniteQuery } from '@tanstack/react-query';

export function useInfinitePosts() {
  return useInfiniteQuery({
    queryKey: POSTS_KEYS.lists(),
    queryFn: ({ pageParam = 1 }) =>
      api.get(`/posts?page=${pageParam}&limit=10`),
    getNextPageParam: (lastPage, pages) => {
      return lastPage.hasMore ? pages.length + 1 : undefined;
    },
  });
}

function InfinitePostsList() {
  const {
    data,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useInfinitePosts();

  return (
    <div>
      {data?.pages.map((page, i) => (
        <div key={i}>
          {page.data.map((post: any) => (
            <div key={post.id}>{post.title}</div>
          ))}
        </div>
      ))}
      
      {hasNextPage && (
        <button onClick={() => fetchNextPage()} disabled={isFetchingNextPage}>
          {isFetchingNextPage ? 'Loading more...' : 'Load More'}
        </button>
      )}
    </div>
  );
}
```

### 4. Dependent Queries

```tsx
function PostWithAuthor({ postId }: { postId: number }) {
  // First query
  const { data: post } = usePost(postId);
  
  // Second query depends on first
  const { data: author } = useQuery({
    queryKey: ['user', post?.author_id],
    queryFn: () => api.get(`/users/${post?.author_id}`),
    enabled: !!post?.author_id, // Only run if we have author_id
  });

  return (
    <div>
      <h2>{post?.title}</h2>
      <p>By: {author?.name}</p>
    </div>
  );
}
```

### 5. Parallel Queries

```tsx
function Dashboard() {
  const postsQuery = usePosts();
  const userQuery = useCurrentUser();
  const statsQuery = useQuery({
    queryKey: ['stats'],
    queryFn: () => api.get('/stats'),
  });

  if (postsQuery.isLoading || userQuery.isLoading || statsQuery.isLoading) {
    return <div>Loading...</div>;
  }

  return (
    <div>
      <h1>Welcome {userQuery.data?.firstname}</h1>
      <p>Posts: {postsQuery.data?.length}</p>
      <p>Stats: {JSON.stringify(statsQuery.data)}</p>
    </div>
  );
}
```

---

## Query Keys Best Practices

Organize your query keys hierarchically:

```tsx
export const QUERY_KEYS = {
  // Posts
  posts: {
    all: ['posts'] as const,
    lists: () => [...QUERY_KEYS.posts.all, 'list'] as const,
    list: (filters?: any) => [...QUERY_KEYS.posts.lists(), filters] as const,
    details: () => [...QUERY_KEYS.posts.all, 'detail'] as const,
    detail: (id: number) => [...QUERY_KEYS.posts.details(), id] as const,
  },
  
  // Users
  users: {
    all: ['users'] as const,
    details: () => [...QUERY_KEYS.users.all, 'detail'] as const,
    detail: (id: number) => [...QUERY_KEYS.users.details(), id] as const,
  },
  
  // Comments
  comments: {
    all: ['comments'] as const,
    byPost: (postId: number) => [...QUERY_KEYS.comments.all, 'post', postId] as const,
  },
};
```

---

## Cache Management

### Invalidate Queries

```tsx
// Invalidate all posts queries
queryClient.invalidateQueries({ queryKey: POSTS_KEYS.all });

// Invalidate specific post
queryClient.invalidateQueries({ queryKey: POSTS_KEYS.detail(1) });
```

### Update Cache Manually

```tsx
// Set specific query data
queryClient.setQueryData(POSTS_KEYS.detail(1), newPostData);

// Update query data
queryClient.setQueryData(POSTS_KEYS.detail(1), (old: Post) => ({
  ...old,
  title: 'Updated Title',
}));
```

### Prefetch Data

```tsx
const queryClient = useQueryClient();

// Prefetch on hover
const handleMouseEnter = () => {
  queryClient.prefetchQuery({
    queryKey: POSTS_KEYS.detail(postId),
    queryFn: () => postsService.getById(postId),
  });
};
```

### Remove Queries

```tsx
// Remove specific query
queryClient.removeQueries({ queryKey: POSTS_KEYS.detail(1) });

// Clear all queries
queryClient.clear();
```

---

## Error Handling

### Global Error Handler

```tsx
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      onError: (error: any) => {
        console.error('Query error:', error);
        // Show toast notification
        toast.error(error.message);
      },
    },
    mutations: {
      onError: (error: any) => {
        console.error('Mutation error:', error);
        toast.error(error.message);
      },
    },
  },
});
```

### Per-Query Error Handling

```tsx
const { data, error, isError } = usePosts();

if (isError) {
  return <div>Error: {error.message}</div>;
}
```

---

## DevTools

Enable React Query DevTools in development:

```tsx
import { ReactQueryDevtools } from '@tanstack/react-query-devtools';

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}
```

---

## Testing

```tsx
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { renderHook, waitFor } from '@testing-library/react';
import { usePosts } from './usePostsQuery';

test('should fetch posts', async () => {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
    },
  });

  const wrapper = ({ children }) => (
    <QueryClientProvider client={queryClient}>
      {children}
    </QueryClientProvider>
  );

  const { result } = renderHook(() => usePosts(), { wrapper });

  await waitFor(() => expect(result.current.isSuccess).toBe(true));

  expect(result.current.data).toBeDefined();
});
```

---

## Summary

✅ All authentication uses React Query
✅ Custom hooks for API operations
✅ Automatic caching and refetching
✅ Loading and error states built-in
✅ Optimistic updates support
✅ Cache invalidation strategies
✅ TypeScript support

**React Query handles all data fetching in this application!** 🚀
