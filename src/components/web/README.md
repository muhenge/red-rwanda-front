# Web Components

This directory contains web-facing components for the Red Rwanda application.

## Nav Component

A responsive navigation bar inspired by dev.to, with support for both authenticated and non-authenticated states.

### Features

- **Responsive Design**: Mobile-friendly with hamburger menu
- **Search Functionality**: Integrated search bar with form submission
- **Authentication States**: Different UI for logged-in and guest users
- **User Menu**: Dropdown menu with profile, settings, and logout options
- **Notifications**: Bell icon with notification indicator
- **Mobile Menu**: Collapsible sidebar menu for mobile devices
- **Sticky Positioning**: Stays at top of viewport while scrolling

### Props

```typescript
interface NavProps {
  isAuthenticated?: boolean;  // Whether user is logged in
  user?: {                    // User data (required if authenticated)
    name: string;             // User's display name
    username: string;         // User's username (without @)
    avatar?: string;          // URL to user's avatar image
  };
}
```

### Usage

#### With Authentication (using useAuth hook)

```tsx
import Nav from '@/components/web/Nav';
import { useAuth } from '@/hooks/useAuth';

function App() {
  const { user, isAuthenticated } = useAuth();

  return (
    <div>
      <Nav isAuthenticated={isAuthenticated} user={user || undefined} />
      {/* Rest of your app */}
    </div>
  );
}
```

#### Without Authentication

```tsx
import Nav from '@/components/web/Nav';

function App() {
  return (
    <div>
      <Nav isAuthenticated={false} />
      {/* Rest of your app */}
    </div>
  );
}
```

#### Authenticated State

```tsx
import Nav from '@/components/web/Nav';

function App() {
  const user = {
    name: 'John Doe',
    username: 'johndoe',
    avatar: 'https://example.com/avatar.jpg'
  };

  return (
    <div>
      <Nav isAuthenticated={true} user={user} />
      {/* Rest of your app */}
    </div>
  );
}
```

### Navigation Links

#### Authenticated Users

- **Write Button**: Link to create new post (`/new`)
- **Notifications**: Access notifications
- **User Menu**:
  - Profile (`/@username`)
  - Dashboard (`/dashboard`)
  - Bookmarks (`/bookmarks`)
  - Settings (`/settings`)
  - Sign Out (clears tokens and redirects to `/login`)

#### Non-Authenticated Users

- **Log in**: Link to login page (`/login`)
- **Create account**: Link to registration page (`/register`)

### Mobile Menu Links

The hamburger menu shows different links based on authentication state:

**Authenticated:**
- Write Post
- Home
- Trending
- Bookmarks

**Non-Authenticated:**
- Home
- About

### Search Functionality

The search form submits to `/search?q={query}` when:
- User presses Enter in the search input
- User clicks the search icon (mobile only)

### Styling

The component uses Tailwind CSS classes with a clean, minimal design:
- Primary color: `red-600` (#dc2626)
- Background: White with gray border
- Hover states: Gray background (`gray-100`)
- Sticky positioning at top of viewport

### Icons

Uses `lucide-react` for all icons:
- Search: `Search`
- Bell: `Bell`
- Menu: `Menu` / `X`
- Edit: `Edit`
- User: `User`
- Settings: `Settings`
- Logout: `LogOut`
- Home: `Home`
- Bookmark: `Bookmark`
- Hash: `Hash`

### State Management

Internal state includes:
- `searchQuery`: Current search input value
- `showMobileMenu`: Mobile menu visibility
- `showUserMenu`: User dropdown menu visibility

### Accessibility

- All interactive elements use semantic HTML
- Buttons include `type="button"` to prevent form submission
- ARIA labels provided for icon-only buttons
- Keyboard navigation supported
- Screen reader friendly

### Responsive Breakpoints

- **Mobile** (< 768px): Hamburger menu, mobile search bar
- **Tablet** (768px - 1024px): Visible search bar, some menu items hidden
- **Desktop** (> 1024px): Full navigation with all elements visible

### Customization

To customize the logo, edit the logo section:

```tsx
<Link to="/" className="flex items-center gap-2">
  <div className="w-10 h-10 bg-red-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
    R
  </div>
  <span className="hidden sm:block font-bold text-xl text-gray-900">
    Red Rwanda
  </span>
</Link>
```

Replace the `div` with an `img` tag for a custom logo:

```tsx
<Link to="/" className="flex items-center gap-2">
  <img src="/logo.svg" alt="Red Rwanda" className="w-10 h-10" />
  <span className="hidden sm:block font-bold text-xl text-gray-900">
    Red Rwanda
  </span>
</Link>
```

### Dependencies

- `react-router`: For navigation and routing
- `lucide-react`: For icons
- `tailwindcss`: For styling
- `@/lib/utils`: For utility functions (cn)

### Notes

- The component automatically closes dropdowns when clicking outside
- User menu includes a notification badge (red dot) on the bell icon
- Logout clears both `access_token` and `refresh_token` from localStorage
- Search query is URL-encoded before navigation
