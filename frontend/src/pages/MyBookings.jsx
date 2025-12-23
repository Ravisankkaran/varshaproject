import { useEffect, useState } from 'react';
import { Container, Table, Badge, Alert } from 'react-bootstrap';
import { bookingAPI } from '../services/api';

const MyBookings = () => {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      const response = await bookingAPI.getAll();
      setBookings(response.data.results || response.data);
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
      <h2 className="mb-4">My Bookings</h2>
      {bookings.length === 0 ? (
        <Alert variant="info">You have no bookings yet.</Alert>
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Car</th>
              <th>Start Date</th>
              <th>End Date</th>
              <th>Pickup</th>
              <th>Drop</th>
              <th>Status</th>
              <th>Total Amount</th>
            </tr>
          </thead>
          <tbody>
            {bookings.map((booking) => (
              <tr key={booking.id}>
                <td>{booking.id}</td>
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
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default MyBookings;

