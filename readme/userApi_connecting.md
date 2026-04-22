# User API Integration Plan

## Overview

After login, users can view a list of all users and add them as conversation participants to send messages.

## API Endpoint

- **GET** `http://localhost:8080/api/v1/users` - Fetch all users

---

## Step 1: Create User API Module

**File:** `lib/api/users.ts` (new)

```typescript
const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";

export interface UserResponse {
  _id?: string;
  id?: string;
  name: string;
  email: string;
  avatar?: string;
  bio?: string;
  createdAt?: string;
}

export async function getUsers(accessToken: string): Promise<UserResponse[]> {
  const response = await fetch(`${API_BASE_URL}/api/v1/users`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
  });

  if (!response.ok) {
    throw new Error("Failed to fetch users");
  }

  const json = await response.json();
  return json.data || json;
}
```

---

## Step 2: Create UsersContext

**File:** `contexts/UsersContext.tsx` (new)

Purpose:

- Fetch and cache user list after login
- Provide `users`, `isLoading`, `error` states
- Only fetch when user is authenticated

```typescript
interface UsersContextType {
  users: User[];
  isLoading: boolean;
  error: string | null;
  refreshUsers: () => Promise<void>;
}
```

---

## Step 3: Create UserList Component

**File:** `components/UserList.tsx` (new)

Features:

- Search/filter users by name
- Display user avatar, name, and online status
- "Start Chat" button on each user row

---

## Step 4: Create New Conversation Modal

**File:** `components/NewConversationModal.tsx` (new)

Flow:

1. User clicks "New Chat" button
2. Modal opens with searchable user list
3. User selects one or more participants
4. Click "Start Conversation"
5. Call `createConversation({ participantIds: [...] })`
6. Modal closes, navigate to new conversation

---

## Step 5: Integration with Dashboard

**File:** `app/dashboard/page.tsx`

Changes:

- Add "New Chat" button to header
- Add modal state management
- Pass `onStartConversation` handler

---

## Data Flow

```
Login → AuthContext accessToken set
        ↓
UsersContext mounts → getUsers(accessToken)
        ↓
UserList component → displays all users
        ↓
User clicks "Start Chat" → createConversation()
        ↓
Navigate to new conversation
```

---

## Key Files

| Action | File Path                                               |
| ------ | ------------------------------------------------------- |
| Create | `lib/api/users.ts`                                      |
| Create | `contexts/UsersContext.tsx`                             |
| Create | `components/UserList.tsx`                               |
| Create | `components/NewConversationModal.tsx`                   |
| Modify | `app/dashboard/page.tsx`                                |
| Modify | `components/ConversationList.tsx` (add New Chat button) |

---

## Notes

- Use `useAuth()` hook to get `accessToken` for API calls
- Filter out current user from the list (can't chat with yourself)
- Handle loading/error states in UI
- The `createConversation` function already exists in `lib/api/conversations.ts`
