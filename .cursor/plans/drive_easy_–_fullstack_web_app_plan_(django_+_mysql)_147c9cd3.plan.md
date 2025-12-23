---
name: Drive Easy – Fullstack Web App Plan (Django + MySQL)
overview: ""
todos:
  - id: project_setup
    content: Create Django project, configure MySQL, create rental app, and set up templates/static with Bootstrap
    status: completed
  - id: models_migrations
    content: Define Car, Booking, Payment models and run migrations; create superuser
    status: completed
    dependencies:
      - project_setup
  - id: auth_user_flows
    content: Implement user registration, login/logout, and user booking history dashboard
    status: completed
    dependencies:
      - models_migrations
  - id: car_user_views
    content: Implement car browsing, search/filter, car details, and booking creation with date-based pricing
    status: completed
    dependencies:
      - auth_user_flows
  - id: payment_flow
    content: Implement simple payment stub linked to bookings and update booking statuses
    status: completed
    dependencies:
      - car_user_views
  - id: admin_panel
    content: Create custom admin panel for managing cars, bookings, and simple reports
    status: completed
    dependencies:
      - payment_flow
  - id: polish_testing
    content: Add validations, permissions, pagination, and polish UI; test full flows
    status: completed
    dependencies:
      - admin_panel
---

# Drive Easy – Fullstack Web App Plan (Django + MySQL)

## Overview

A **Car Rental Management System** called **Drive Easy** with:

- **User panel**: register/login, browse cars, search/filter, book cars, see booking history.
- **Admin panel**: manage cars (add/edit/delete), view all bookings, manage customers, basic status updates (e.g., approved/completed/cancelled).
- Stack: **Django + MySQL backend**, templated frontend (Django templates + Bootstrap) to keep it simple and aligned with your PDF; REST-style views where helpful.

---

## Architecture & Data Flow

### High-level flow

```mermaid
flowchart TD
  user[User Browser] -->|HTTP/HTTPS| djangoServer[Django Server]
  admin[Admin Browser] -->|HTTP/HTTPS| djangoServer

  subgraph backend[Backend]
    djangoServer --> authModule[Auth Module]
    djangoServer --> carModule[Car Management]
    djangoServer --> bookingModule[Booking Management]
    bookingModule --> paymentModule[Payment Stub]
    djangoServer --> mysqlDB[(MySQL DB)]
  end

  authModule <-->|CRUD users| mysqlDB
  carModule <-->|CRUD cars| mysqlDB
  bookingModule <-->|CRUD bookings| mysqlDB
  paymentModule <-->|payments table| mysqlDB
```



- **User panel** uses regular user-facing URLs (e.g., `/`, `/cars/`, `/bookings/`).
- **Admin panel** uses separate URL namespace (e.g., `/admin-panel/`) with role-based access.

---

## Database & Models

We will create a Django app, e.g. `rental`, with these core models:

- **`User` model**
- Leverage Django's `AbstractUser` or default `User` with **`is_staff`/`is_superuser`** for admin users.
- Fields (default) + profile extensions via `UserProfile` if needed.
- **`Car` model**
- **Fields**: `id`, `name`/`model`, `brand`, `registration_number` (unique), `seat_count`, `fuel_type`, `daily_rate`, `image`, `is_available` (bool), `description`.
- **`Booking` model**
- **Relations**: `user` → `User` (FK), `car` → `Car` (FK).
- **Fields**: `start_date`, `end_date`, `pickup_location`, `drop_location`, `status` (choices: `PENDING`, `APPROVED`, `COMPLETED`, `CANCELLED`), `total_amount`, `created_at`.
- **`Payment` model** (simple/fake gateway)
- `booking` (OneToOne FK), `amount`, `method` (e.g., `CASH`, `CARD`, `UPI`), `status` (`PENDING`, `PAID`, `FAILED`), `transaction_id` (dummy), `paid_at`.
- (Optional later) **`CustomerProfile`** if you want extra user details separate from auth user.

---

## Features – User Panel

- **Authentication**
- Use Django built-in auth views or custom forms for **register**, **login**, **logout**.
- Basic validation and error messages.
- **Browse & Search Cars**
- Public pages:
    - `/` – homepage with featured/available cars.
    - `/cars/` – list all available cars with pagination.
    - Filters: brand, price range, fuel type, seat count.
    - Car detail page `/cars/<id>/` with book button.
- **Booking Flow**
- Only logged-in users can book.
- On car detail page, "Book Now" leads to booking form:
    - `start_date`, `end_date`, `pickup_location`, `drop_location`.
    - On submit: compute `total_amount` from `daily_rate * num_days`.
    - Create `Booking` with `status = PENDING`.
- **Payments (Fake)**
- After booking created, show a "Proceed to Payment" screen.
- Simulate payment (no real gateway): choose `method`, click "Pay" → mark `Payment` as `PAID`, update `Booking` status to `APPROVED`.
- **User Dashboard**
- `/my-bookings/` – list of user bookings with:
    - status badges, booking dates, car info, amount.
    - basic actions like cancel (if still pending/approved and before start_date).

---

## Features – Admin Panel

- **Access control**
- Use Django `staff_required`/`login_required` decorators or custom `is_admin` check.
- Admin log in with same auth system but `is_staff=True`.
- **Admin Dashboard**
- `/admin-panel/` – summary cards:
    - total cars, total active bookings, pending bookings, total revenue (sum of paid payments).
- **Car Management**
- List view: all cars with search/filter.
- Create/edit/delete car entries (`Car` model) with forms.
- Toggle availability (e.g., `is_available` checkbox).
- **Booking Management**
- List all bookings with filters by status/date/user/car.
- Booking detail page to see full info & payment status.
- Actions: change status (approve, complete, cancel), maybe adjust total amount.
- **Customer Management (lightweight)**
- View list of users with count of their bookings.
- Optional: deactivate users.
- **Reports (basic)**
- Simple date-range filter view listing bookings and total revenue.

---

## URLs & Views Structure

- **App structure** (inside Django project):
- `rental/`
    - `models.py` – `Car`, `Booking`, `Payment` (and optional profiles).
    - `views_user.py` – user-facing views.
    - `views_admin.py` – admin panel views.
    - `urls_user.py` – routes for user panel.
    - `urls_admin.py` – routes for admin panel.
    - `forms.py` – Django forms for auth, cars, bookings.
    - `templates/rental/user/*` – user templates.
    - `templates/rental/admin/*` – admin templates.
    - `static/rental/*` – CSS/JS/images.
- **Main URL conf**
- Include:
    - `path('', include('rental.urls_user'))`
    - `path('admin-panel/', include('rental.urls_admin'))`
    - Optionally keep Django default `/admin/` for superuser.

---

## UI/UX Plan

- Use **Bootstrap 5** for quick responsive, modern UI.
- **Layouts**:
- Base template `base.html` with navbar (logo, links: Home, Cars, My Bookings, Login/Logout) and footer.
- Separate `admin_base.html` with sidebar/topbar for admin navigation.
- User flows kept simple, suitable for demonstration and academic project submission.

---

## Non-Functional Requirements

- **Security**
- Use Django CSRF protection, secure password hashing, login required for protected routes.
- Only admins can access `/admin-panel/*` routes.
- **Validation**
- Server-side validation for all forms (dates, availability, overlapping bookings).
- **Performance & Scalability (basic)**
- Use query `select_related`/`prefetch_related` for bookings lists.
- Pagination for car/booking lists.

---

## Implementation Todos

1. **project_setup**

- Create Django project, configure MySQL connection, create `rental` app, set up static/templates, install Bootstrap.

2. **models_migrations**

- Implement `Car`, `Booking`, `Payment` models, migrate DB, create superuser.

3. **auth_user_flows**

- Implement registration, login/logout, user dashboard and booking history.

4. **car_user_views**

- Implement car listing, details, filters, and booking creation with amount calculation.

5. **payment_flow**

- Implement simple fake payment model & views, integrate with booking status updates.

6. **admin_panel**

- Build admin panel routes, views, and templates for cars, bookings, and basic reports.