import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import CarList from './pages/CarList';
import CarDetail from './pages/CarDetail';
import BookingCreate from './pages/BookingCreate';
import BookingPayment from './pages/BookingPayment';
import MyBookings from './pages/MyBookings';
import Login from './pages/Login';
import Register from './pages/Register';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminCarList from './pages/admin/AdminCarList';
import AdminCarForm from './pages/admin/AdminCarForm';
import AdminBookingList from './pages/admin/AdminBookingList';
import AdminUserList from './pages/admin/AdminUserList';
import 'bootstrap/dist/css/bootstrap.min.css';
import './App.css';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="text-center p-5">Loading...</div>;
  return user ? children : <Navigate to="/login" />;
};

const AdminRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="text-center p-5">Loading...</div>;
  return user?.is_staff ? children : <Navigate to="/" />;
};

function AppRoutes() {
  return (
    <Router>
      <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
        <Navbar />
        <div style={{ flex: 1 }}>
          <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/cars" element={<CarList />} />
        <Route path="/cars/:id" element={<CarDetail />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        
        <Route
          path="/cars/:id/book"
          element={
            <PrivateRoute>
              <BookingCreate />
            </PrivateRoute>
          }
        />
        <Route
          path="/bookings/:id/pay"
          element={
            <PrivateRoute>
              <BookingPayment />
            </PrivateRoute>
          }
        />
        <Route
          path="/my-bookings"
          element={
            <PrivateRoute>
              <MyBookings />
            </PrivateRoute>
          }
        />
        
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminDashboard />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/cars"
          element={
            <AdminRoute>
              <AdminCarList />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/cars/new"
          element={
            <AdminRoute>
              <AdminCarForm />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/cars/:id/edit"
          element={
            <AdminRoute>
              <AdminCarForm />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/bookings"
          element={
            <AdminRoute>
              <AdminBookingList />
            </AdminRoute>
          }
        />
        <Route
          path="/admin/users"
          element={
            <AdminRoute>
              <AdminUserList />
            </AdminRoute>
          }
        />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  );
}

export default App;
