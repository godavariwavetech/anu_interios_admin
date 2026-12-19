# ANU Interiors & Furnishings — Admin App

Mobile app (React Native + Expo + TypeScript, Expo Router) implementing the
Figma design. **Phase 1 = Admin, static views with mock data.** Employee views
and the Node.js/Express backend come later.

## Screens (built)

| Route | Screen | Notes |
|-------|--------|-------|
| `app/index.tsx` | **Login** | Brand header, role auto-detected at sign-in. `Login` → tabs. |
| `app/(tabs)/index.tsx` | **Dashboard (Home)** | Stats grid, Today's Assignments, Quick Actions, Recent Activity. |
| `app/(tabs)/customers.tsx` | **My Customers** | Search + status filter chips over assignments. |
| `app/(tabs)/completed.tsx` | **Completed** | Read-only list; admin-can-reopen notice. |

## Run

```bash
npm install
npx expo start          # press 'w' for web, or scan QR with Expo Go
```

> Expo SDK 58 recommends **Node 22+**. It builds on Node 20 (current machine),
> but upgrading Node is advised before shipping.

## Project structure

```
app/                 # Expo Router routes (each file = a screen)
  _layout.tsx        # root stack: login -> (tabs)
  index.tsx          # login
  (tabs)/            # bottom tab navigator (Home / My Customers / Completed)
components/           # reusable UI (Card, Badge, StatCard, CustomerCard, ...)
constants/
  theme.ts           # design tokens (colors, spacing, radius, fonts)
  mockData.ts        # static data — shaped like the future API response
```

## Next steps

1. **Backend** — Node.js + Express API (auth, customers, assignments,
   requirements). `constants/mockData.ts` types mirror the planned responses,
   so screens swap `import` → `fetch` with minimal churn.
2. **Employee views** — reuse the same components; role gates which data/actions
   show (employee = own customers only; admin = all + reopen).
3. Auth/session, customer detail screen, requirements capture form.
