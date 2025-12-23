import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert } from 'react-bootstrap';
import { bookingAPI, paymentAPI } from '../services/api';

const BookingPayment = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [booking, setBooking] = useState(null);
  const [method, setMethod] = useState('CASH');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchBooking();
  }, [id]);

  const fetchBooking = async () => {
    try {
      const response = await bookingAPI.getById(id);
      setBooking(response.data);
    } catch (error) {
      console.error('Error fetching booking:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await paymentAPI.create({
        booking_id: parseInt(id),
        method: method,
      });
      navigate('/my-bookings');
    } catch (error) {
      setError(error.response?.data?.error || 'Payment failed');
    } finally {
      setLoading(false);
    }
  };

  if (!booking) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4" style={{ padding: '0 15px', maxWidth: '600px', margin: '2rem auto' }}>
      <Card>
        <Card.Body>
          <Card.Title>Complete Payment</Card.Title>
          {error && <Alert variant="danger">{error}</Alert>}
          
          <div className="mb-4">
            <h5>Booking Summary</h5>
            <p><strong>Car:</strong> {booking.car.brand} {booking.car.name}</p>
            <p><strong>Dates:</strong> {booking.start_date} to {booking.end_date}</p>
            <p><strong>Pickup:</strong> {booking.pickup_location}</p>
            <p><strong>Drop:</strong> {booking.drop_location}</p>
            <p><strong>Total Amount:</strong> ₹{booking.total_amount}</p>
          </div>

          <Form onSubmit={handleSubmit}>
            <Form.Group className="mb-3">
              <Form.Label>Payment Method</Form.Label>
              <Form.Select value={method} onChange={(e) => setMethod(e.target.value)}>
                <option value="CASH">Cash</option>
                <option value="CARD">Card</option>
                <option value="UPI">UPI</option>
              </Form.Select>
            </Form.Group>
            <Button variant="success" type="submit" className="w-100" disabled={loading}>
              {loading ? 'Processing...' : `Pay ₹${booking.total_amount}`}
            </Button>
          </Form>
        </Card.Body>
      </Card>
    </Container>
  );
};

export default BookingPayment;

