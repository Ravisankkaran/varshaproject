import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { Container, Card, Button, Row, Col, Alert } from 'react-bootstrap';
import { carAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

const CarDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const [car, setCar] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCar();
  }, [id]);

  const fetchCar = async () => {
    try {
      const response = await carAPI.getById(id);
      setCar(response.data);
    } catch (error) {
      console.error('Error fetching car:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleBookNow = () => {
    if (!user) {
      navigate('/login');
    } else {
      navigate(`/cars/${id}/book`);
    }
  };

  if (loading) {
    return (
      <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
        <div className="text-center">Loading...</div>
      </Container>
    );
  }

  if (!car) {
    return (
      <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
        <Alert variant="danger">Car not found.</Alert>
      </Container>
    );
  }

  return (
    <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
      <Row>
        <Col md={6}>
          {car.image && (
            <Card.Img
              src={`http://127.0.0.1:8000${car.image}`}
              style={{ width: '100%', height: '400px', objectFit: 'cover' }}
            />
          )}
        </Col>
        <Col md={6}>
          <Card>
            <Card.Body>
              <Card.Title className="h2">{car.brand} {car.name}</Card.Title>
              <Card.Text>
                <strong>Registration:</strong> {car.registration_number}<br />
                <strong>Seats:</strong> {car.seat_count}<br />
                <strong>Fuel Type:</strong> {car.fuel_type_display}<br />
                <strong>Daily Rate:</strong> ₹{car.daily_rate}<br />
                <strong>Status:</strong>{' '}
                {car.is_available ? (
                  <span className="text-success">Available</span>
                ) : (
                  <span className="text-danger">Not Available</span>
                )}
              </Card.Text>
              {car.description && (
                <Card.Text>
                  <strong>Description:</strong><br />
                  {car.description}
                </Card.Text>
              )}
              {car.is_available ? (
                <Button variant="primary" size="lg" onClick={handleBookNow}>
                  Book Now
                </Button>
              ) : (
                <Alert variant="warning">This car is currently not available.</Alert>
              )}
            </Card.Body>
          </Card>
        </Col>
      </Row>
    </Container>
  );
};

export default CarDetail;

