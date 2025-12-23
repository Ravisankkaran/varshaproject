import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button } from 'react-bootstrap';
import { carAPI } from '../services/api';

const Home = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carAPI.getAll({ available: 'true' });
      setCars(response.data.results?.slice(0, 6) || response.data.slice(0, 6));
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ width: '100%' }}>
      <div className="jumbotron p-5 mb-4" style={{ width: '100%', margin: 0, borderRadius: 0 }}>
        <Container>
          <h1 className="display-4" style={{ color: 'white' }}>Welcome to Drive Easy</h1>
          <p className="lead" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Book your car quickly and easily with our online car rental system.</p>
          <Link to="/cars">
            <Button variant="primary" size="lg">
              Browse Cars
            </Button>
          </Link>
        </Container>
      </div>

      <Container className="mt-4">
        <h3 className="mb-4">Available Cars</h3>
      {loading ? (
        <div className="text-center">Loading...</div>
      ) : (
        <Row>
          {cars.length > 0 ? (
            cars.map((car) => (
              <Col md={4} key={car.id} className="mb-4">
                <Card className="h-100">
                  {car.image && (
                    <Card.Img
                      variant="top"
                      src={`http://127.0.0.1:8000${car.image}`}
                      style={{ height: '200px', objectFit: 'cover' }}
                    />
                  )}
                  <Card.Body>
                    <Card.Title>{car.brand} {car.name}</Card.Title>
                    <Card.Text>
                      ₹{car.daily_rate} / day<br />
                      Seats: {car.seat_count} | Fuel: {car.fuel_type_display}
                    </Card.Text>
                    <Link to={`/cars/${car.id}`}>
                      <Button variant="outline-primary">View & Book</Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col>
              <p>No cars available right now.</p>
            </Col>
          )}
        </Row>
      )}
      </Container>
    </div>
  );
};

export default Home;

