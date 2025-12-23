import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Container, Card, Form, Button, Alert, Row, Col } from 'react-bootstrap';
import { carAPI, bookingAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const BookingCreate = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [formData, setFormData] = useState({
    start_date: '',
    end_date: '',
    pickup_location: '',
    drop_location: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchCar();
  }, [id]);

  const fetchCar = async () => {
    try {
      const response = await carAPI.getById(id);
      setCar(response.data);
    } catch (error) {
      console.error('Error fetching car:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!user) {
      setError('You must be logged in to create a booking.');
      navigate('/login');
      return;
    }
    
    setLoading(true);

    try {
      console.log('Creating booking with data:', { ...formData, car_id: parseInt(id) });
      const response = await bookingAPI.create({
        ...formData,
        car_id: parseInt(id),
      });
      console.log('Booking created successfully:', response.data);
      navigate(`/bookings/${response.data.id}/pay`);
    } catch (error) {
      console.error('Booking creation error:', error);
      console.error('Error response:', error.response);
      const errorMsg = error.response?.data?.error || 
                      error.response?.data?.non_field_errors?.[0] || 
                      error.response?.data?.detail ||
                      'Failed to create booking. Please check console for details.';
      setError(errorMsg);
    } finally {
      setLoading(false);
    }
  };

  if (!car) {
    return (
      <Container className="mt-4">
        <div className="text-center">Loading...</div>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
      <Row>
        <Col md={8}>
          <Card>
            <Card.Body>
              <Card.Title>Create Booking</Card.Title>
              {error && <Alert variant="danger">{error}</Alert>}
              <Form onSubmit={handleSubmit}>
                <Form.Group className="mb-3">
                  <Form.Label>Start Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                    required
                    min={new Date().toISOString().split('T')[0]}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>End Date</Form.Label>
                  <Form.Control
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    required
                    min={formData.start_date || new Date().toISOString().split('T')[0]}
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Pickup Location</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.pickup_location}
                    onChange={(e) => setFormData({ ...formData, pickup_location: e.target.value })}
                    required
                  />
                </Form.Group>
                <Form.Group className="mb-3">
                  <Form.Label>Drop Location</Form.Label>
                  <Form.Control
                    type="text"
                    value={formData.drop_location}
                    onChange={(e) => setFormData({ ...formData, drop_location: e.target.value })}
                    required
                  />
                </Form.Group>
                <Button variant="primary" type="submit" disabled={loading}>
                  {loading ? 'Creating...' : 'Create Booking'}
                </Button>
              </Form>
            </Card.Body>
          </Card>
        </Col>
        <Col md={4}>
          <Card>
            <Card.Body>
              <Card.Title>Car Details</Card.Title>
              <p><strong>{car.brand} {car.name}</strong></p>
              <p>Daily Rate: ₹{car.daily_rate}</p>
              {formData.start_date && formData.end_date && (
                <p>
                  Total Days:{' '}
                  {Math.ceil(
                    (new Date(formData.end_date) - new Date(formData.start_date)) /
                      (1000 * 60 * 60 * 24)
                  )}
                </p>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default BookingCreate;

