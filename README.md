# Drive Easy - Car Rental Management System

A full-stack car rental management system with Django REST API backend and React frontend.

## Features

### User Features
- Browse and search cars
- View car details
- Book cars with date selection
- Make payments (simulated)
- View booking history

### Admin Features
- Dashboard with statistics
- Add, edit, and delete cars
- View all bookings
- View users and their booking counts
- Manage booking statuses

## Project Structure

```
varshaproject/
├── drive_easy/          # Django project
├── rental/              # Django app
│   ├── models.py        # Database models
│   ├── serializers.py   # DRF serializers
│   ├── views_api.py     # API views
│   └── urls_api.py      # API URLs
├── frontend/            # React app
│   └── src/
│       ├── components/  # React components
│       ├── pages/       # Page components
│       ├── services/    # API service
│       └── context/     # React context
└── templates/           # Django templates (legacy)
```

## Setup Instructions

### Prerequisites
- Python 3.8+
- Node.js 20+
- MySQL (or SQLite for development)

### Backend Setup (Django)

1. **Navigate to project directory:**
   ```bash
   cd varshaproject
   ```

2. **Activate virtual environment:**
   ```bash
   # Windows
   venv\Scripts\Activate.ps1
   
   # Linux/Mac
   source venv/bin/activate
   ```

3. **Install dependencies:**
   ```bash
   pip install -r requirements.txt
   ```

4. **Configure database:**
   - Edit `drive_easy/settings.py` if using MySQL
   - Or keep SQLite for development (default)

5. **Run migrations:**
   ```bash
   python manage.py migrate
   ```

6. **Create superuser:**
   ```bash
   python manage.py createsuperuser
   ```

7. **Run Django server:**
   ```bash
   python manage.py runserver
   ```
   Backend will run on `http://127.0.0.1:8000`

### Frontend Setup (React)

1. **Navigate to frontend directory:**
   ```bash
   cd frontend
   ```

2. **Install dependencies:**
   ```bash
   npm install
   ```

3. **Start React development server:**
   ```bash
   npm run dev
   ```
   Frontend will run on `http://localhost:3000`

## API Endpoints

### Authentication
- `POST /api/auth/register/` - Register new user
- `POST /api/auth/login/` - Login
- `POST /api/auth/logout/` - Logout
- `GET /api/auth/me/` - Get current user

### Cars
- `GET /api/cars/` - List all cars (with filters)
- `GET /api/cars/{id}/` - Get car details
- `POST /api/cars/` - Create car (admin only)
- `PUT /api/cars/{id}/` - Update car (admin only)
- `DELETE /api/cars/{id}/` - Delete car (admin only)

### Bookings
- `GET /api/bookings/` - List bookings (user's own or all for admin)
- `GET /api/bookings/{id}/` - Get booking details
- `POST /api/bookings/` - Create booking

### Payments
- `GET /api/payments/` - List payments
- `POST /api/payments/` - Create payment

### Admin
- `GET /api/admin/dashboard/` - Get dashboard statistics

## Usage

1. Start Django backend: `python manage.py runserver`
2. Start React frontend: `cd frontend && npm run dev`
3. Open browser: `http://localhost:3000`
4. Register/Login as user or admin
5. Browse cars, make bookings, and manage system

## Notes

- CORS is configured for `localhost:3000`
- Session authentication is used
- Media files are served from `/media/` in development
- The old Django template-based views are still available for backward compatibility

