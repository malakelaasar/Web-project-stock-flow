# StockFlow - Product Management System

## Application Description

StockFlow is a full-stack product management web application.
It provides a secured admin experience for managing products, monitoring stock status, reviewing dashboard statistics, and viewing users and role claims.

Main features:
- Secure login with JWT-based authentication
- Dashboard with product and stock overview
- Product management (list, add, view/edit, delete, status updates)
- User listing and role/claims viewer
- Responsive UI with dark/light mode support

## Setup Instructions

### Prerequisites
- Node.js and npm
- .NET 8 SDK

### Backend Setup (ASP.NET Core)

From the project root:

```powershell
npm run backend
```

Backend endpoints:
- API base URL: `http://localhost:5044/api`
- Swagger UI: `http://localhost:5044/swagger/index.html`

### Frontend Setup (React + Vite)

Open another terminal in the same project root:

```powershell
npm run dev
```

Frontend URL:
- `http://localhost:5173`

### Default Login Account

- Email: `admin@system.com`
- Password: `Admin@123`

## API Routes Used

### Authentication
- `POST /api/auth/login`

### Products
- `GET /api/products`
- `POST /api/products`
- `GET /api/products/{id}`
- `PATCH /api/products/{id}/status`
- `DELETE /api/products/{id}`

### Users
- `GET /api/users`
- `POST /api/users`
- `GET /api/users/{id}`

### Roles and Claims
- `GET /api/roles`
- `GET /api/roles/{id}/claims`

### Statistics
- `GET /api/statistics`

## Application Screenshots

### Login Page
![Login Page](docs/screenshots/login-page.png)

### Dashboard
![Dashboard](docs/screenshots/dashboard-page.png)

### Products Page
![Products Page](docs/screenshots/products-page.png)

### Add Product Page
![Add Product Page](docs/screenshots/add-product-page.png)

### Roles and Claims Page
![Roles and Claims Page](docs/screenshots/roles-page.png)

## Presentation Note

Bring your laptop and present the working application in the lab as required.

