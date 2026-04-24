## Claude Codebase Overview

### Latest Changes
- Refactored dashboard layout into separated Server Components (Header, Sidebar)
- Moved tab state management to `TabContext` for shared access
- Removed duplicate components from root `components/` folder
- Organized all dashboard-related components under `components/dashboard/`
- Consolidated type definitions in `lib/dashboard/constants.ts` and `lib/types.ts`
- Fixed authentication context provider wrapping at root layout level
- Implemented proper client/server boundary separation with `"use client"` directives
