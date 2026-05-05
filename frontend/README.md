# Product Management V2 Frontend

Modern, humanized React dashboard for **ProductManagement V2** (ASP.NET Core backend) with authentication, product lifecycle control, user and role visibility, activity tracking, and theme personalization.

## Added Features

- Humanized dashboard welcome: **"Welcome back, [User Name]"** with role hint and a friendly intro sentence.
- Product health system: supports `Available`, `Low Stock`, `OutOfStock`, `Discontinued`.  
  `Low Stock` is derived on frontend when quantity is `<= 5`.
- Product controls: search by name, filter by status, sort by name/price/quantity (frontend state).
- Custom delete confirmation modal before calling `DELETE /products/{id}`.
- Reusable toast notifications for login, create, delete, status update, and API errors.
- Friendly empty state with CTA to add products.
- Recent activity timeline stored in `localStorage` (last 5 shown on dashboard).
- Dark/Light mode toggle with persisted user preference in `localStorage`.
- Protected routes for dashboard and all management pages when token is missing.
- Logout flow clears token/user data, redirects to login, and shows a toast.
- Robust response handling for:
  - `response.data`
  - `response.data.data`
  - `response.data.data.items`

## Tech Stack

- React + Vite
- React Router DOM
- Axios
- CSS (custom design system with gradients, cards, hover effects, responsive layout)
- React hooks: `useState`, `useEffect`, `useMemo`

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend URL (default): `http://localhost:5173`

## Backend URL

- Base URL: `http://localhost:5044/api`
- Swagger: `http://localhost:5044/swagger/index.html`

## API Routes Used

| Area | Method | Route |
| --- | --- | --- |
| Auth | POST | `/auth/login` |
| Products | GET | `/products` |
| Products | POST | `/products` |
| Products | GET | `/products/{id}` |
| Products | PATCH | `/products/{id}/status` |
| Products | DELETE | `/products/{id}` |
| Users | GET | `/users` |
| Users | POST | `/users` |
| Users | GET | `/users/{id}` |
| Roles | GET | `/roles` |
| Roles | GET | `/roles/{id}/claims` |
| Statistics | GET | `/statistics` |

## Default Login

- Email: `admin@system.com`
- Password: `Admin@123`

## Project Structure

```text
src/
├── components/
│   ├── Sidebar.jsx
│   ├── Topbar.jsx
│   ├── Toast.jsx
│   ├── ConfirmModal.jsx
│   ├── StatCard.jsx
│   ├── StatusBadge.jsx
│   ├── EmptyState.jsx
│   ├── ProtectedRoute.jsx
│   └── Loading.jsx
├── pages/
│   ├── Home.jsx
│   ├── Login.jsx
│   ├── Dashboard.jsx
│   ├── Products.jsx
│   ├── AddProduct.jsx
│   ├── ProductDetails.jsx
│   ├── Users.jsx
│   └── Roles.jsx
├── services/
│   └── api.js
├── utils/
│   ├── responseHelpers.js
│   ├── activity.js
│   └── appContext.js
├── App.jsx
├── main.jsx
└── index.css
```

## Screenshots (Placeholders)

1. `docs/screenshots/home.png` - Home page
2. `docs/screenshots/login.png` - Login page
3. `docs/screenshots/dashboard.png` - Dashboard + timeline
4. `docs/screenshots/products.png` - Product filters + modal
5. `docs/screenshots/details.png` - Product details + status update

## Notes

- In dev, frontend defaults to `/api` and uses Vite proxy to reduce CORS issues.
- You can force direct backend calls by setting `VITE_USE_PROXY=0`.
- If backend login response uses a non-standard token property, extend `extractTokenFromLoginResponse()` in `src/services/api.js`.
