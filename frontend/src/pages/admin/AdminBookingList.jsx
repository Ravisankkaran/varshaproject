import { useEffect, useState } from 'react';
import { Container, Table, Badge, Form } from 'react-bootstrap';
import { bookingAPI } from '../../services/api';

const AdminBookingList = () => {
  const [bookings, setBookings] = useState([]);
  const [statusFilter, setStatusFilter] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, [statusFilter]);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getAll();
      let data = response.data.results || response.data;
      if (statusFilter) {
        data = data.filter((b) => b.status === statusFilter);
      }
      setBookings(data);
    } catch (error) {
      console.error('Error fetching bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusVariant = (status) => {
    switch (status) {
      case 'APPROVED':
        return 'success';
      case 'PENDING':
        return 'warning';
      case 'COMPLETED':
        return 'info';
      case 'CANCELLED':
        return 'danger';
      default:
        return 'secondary';
    }
  };

  if (loading) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
      <div className="d-flex justify-content-between align-items-center mb-4">
        <h2>Booking History</h2>
        <Form.Select
          style={{ width: '200px' }}
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </Form.Select>
      </div>
      <Table striped bordered hover>
        <thead>
          <tr>
            <th>ID</th>
            <th>User</th>
            <th>Car</th>
            <th>Start Date</th>
            <th>End Date</th>
            <th>Pickup</th>
            <th>Drop</th>
            <th>Status</th>
            <th>Total Amount</th>
            <th>Created At</th>
          </tr>
        </thead>
        <tbody>
          {bookings.map((booking) => (
            <tr key={booking.id}>
              <td>{booking.id}</td>
              <td>{booking.user.username}</td>
              <td>{booking.car.brand} {booking.car.name}</td>
              <td>{booking.start_date}</td>
              <td>{booking.end_date}</td>
              <td>{booking.pickup_location}</td>
              <td>{booking.drop_location}</td>
              <td>
                <Badge bg={getStatusVariant(booking.status)}>
                  {booking.status_display}
                </Badge>
              </td>
              <td>₹{booking.total_amount}</td>
              <td>{new Date(booking.created_at).toLocaleDateString()}</td>
            </tr>
          ))}
        </tbody>
      </Table>
    </Container>
  );
};

export default AdminBookingList;

