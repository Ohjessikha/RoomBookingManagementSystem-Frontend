# Room Booking Management System – Frontend

A responsive and user-friendly **Room Booking Management System** frontend developed using React and Vite. The application provides separate USER and ADMIN dashboards and integrates with a Spring Boot REST API for authentication, room management, and booking operations.

## Project Links

- **Live Frontend (Vercel):** https://room-booking-management-system-fron.vercel.app/
- **Live Frontend (Render):** https://roombookingmanagementsystem-frontend.onrender.com
- **Live Backend API (Render):** https://roombookingmanagementsystem-api.onrender.com
- **Frontend Repository:** https://github.com/Ohjessikha/RoomBookingManagementSystem-Frontend
- **Backend Repository:** https://github.com/Ohjessikha/RoomBookingManagementSystem-API

## 1. Technologies Used

- React 19
- Vite 8
- JavaScript
- HTML5
- CSS3
- Fetch API
- Session Storage
- Git and GitHub
- Render (Frontend Deployment)
- Vercel (Frontend Deployment)

## 2. Features

### Authentication
- User registration.
- User login.
- Admin login.
- JWT-based authentication.
- Session-based user and token storage.
- Role-based dashboard access.

### USER Dashboard
- View available rooms.
- View room information.
- Book rooms by selecting a time slot.
- Enter booking purpose.
- View personal booking history.
- Cancel existing bookings.

### ADMIN Dashboard
- Admin overview dashboard.
- View total active rooms.
- View total bookings.
- View confirmed and cancelled booking statistics.
- Add new rooms.
- Edit existing room details.
- Deactivate rooms.
- View all bookings.

### User Interface
- Clean and modern dashboard layout.
- Responsive room cards.
- Navigation tabs.
- Booking form modal.
- Admin management interface.
- User-friendly error and success messages.

## 3. Application Architecture

The frontend communicates with the Spring Boot backend using HTTP REST API requests.

### Main Source Files

- `src/App.jsx` – Main React application, authentication state, user dashboard, admin dashboard, room management, and booking functionality.
- `src/api.js` – Centralized API request utility, backend communication, and JWT Authorization header.
- `src/App.css` – Main application styling and dashboard layout.
- `src/index.css` – Global styling and CSS reset.
- `src/main.jsx` – React application entry point.

## 4. Role-Based Access

### USER Dashboard

Users can:

- Register and log in.
- View available rooms.
- Book rooms.
- View their own bookings.
- Cancel bookings.

### ADMIN Dashboard

Administrators can:

- View dashboard statistics.
- Manage rooms.
- Add new rooms.
- Edit room information.
- Deactivate rooms.
- View all user bookings.

The backend independently enforces authentication and authorization. Frontend navigation is not the only security mechanism.

## 5. Backend Integration

The frontend communicates with the deployed Spring Boot backend.

**Backend API Base URL:**

`https://roombookingmanagementsystem-api.onrender.com`

The API utility in `src/api.js`:

- Sends HTTP requests to the backend.
- Attaches the JWT token to authenticated requests.
- Handles JSON responses.
- Handles API errors.

Example Authorization header:

`Authorization: Bearer <your-jwt-token>`

## 6. Project Structure

```text
RoomBookingManagementSystem-Frontend/
│
├── public/
│   ├── favicon.svg
│   └── icons.svg
│
├── src/
│   ├── assets/
│   │   ├── hero.png
│   │   ├── react.svg
│   │   └── vite.svg
│   │
│   ├── App.jsx
│   ├── App.css
│   ├── api.js
│   ├── index.css
│   └── main.jsx
│
├── .gitignore
├── README.md
├── eslint.config.js
├── index.html
├── package.json
├── package-lock.json
└── vite.config.js
```

## 7. Requirements

- Node.js 20+ recommended.
- npm.
- Git.
- Access to the deployed Spring Boot backend.

## 8. Run Locally

### Step 1: Clone the repository

```bash
git clone https://github.com/Ohjessikha/RoomBookingManagementSystem-Frontend.git
```

### Step 2: Open the project folder

```bash
cd RoomBookingManagementSystem-Frontend
```

### Step 3: Install dependencies

```bash
npm install
```

### Step 4: Start the development server

```bash
npm run dev
```

### Step 5: Open the application

Open the local URL displayed in your terminal. The default Vite address is:

`http://localhost:5173`

## 9. Production Build

To generate the production build:

```bash
npm run build
```

To preview the production build locally:

```bash
npm run preview
```

The production files are generated inside the `dist/` directory.

## 10. Deployment

The frontend is deployed using two hosting platforms.

### Vercel

Live application:

https://room-booking-management-system-fron.vercel.app/

### Render

Live application:

https://roombookingmanagementsystem-frontend.onrender.com

Both deployments connect to the same deployed Spring Boot backend.

## 11. Backend API Operations

| Operation | API Endpoint |
|---|---|
| Register | `POST /api/auth/register` |
| Login | `POST /api/auth/login` |
| View rooms | `GET /api/rooms` |
| Get room details | `GET /api/rooms/{id}` |
| Create room | `POST /api/admin/rooms` |
| Update room | `PUT /api/admin/rooms/{id}` |
| Deactivate room | `DELETE /api/admin/rooms/{id}` |
| Create booking | `POST /api/bookings` |
| View bookings | `GET /api/bookings` |
| Cancel booking | `PATCH /api/bookings/{id}/cancel` |
| View all bookings | `GET /api/admin/bookings` |

## 12. Future Enhancements

- Interactive room availability calendar.
- Email booking notifications.
- Advanced search and room filtering.
- Improved dashboard analytics.
- Enhanced booking history and reports.
- Additional mobile UI improvements.

---

**Project:** Room Booking Management System  
**Frontend:** React + Vite  
**Backend Integration:** Spring Boot REST API  
**Deployment:** Vercel and Render