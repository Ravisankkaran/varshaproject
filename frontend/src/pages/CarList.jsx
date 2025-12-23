import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Row, Col, Card, Button, Form, InputGroup } from 'react-bootstrap';
import { carAPI } from '../services/api';

const CarList = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [fuelFilter, setFuelFilter] = useState('');

  useEffect(() => {
    fetchCars();
  }, [search, fuelFilter]);

  const fetchCars = async () => {
    try {
      const params = { available: 'true' };
      if (search) params.search = search;
      if (fuelFilter) params.fuel = fuelFilter;
      
      const response = await carAPI.getAll(params);
      setCars(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Container fluid className="mt-4" style={{ padding: '0 15px' }}>
      <h2 className="mb-4">Browse Cars</h2>
      
      <Row className="mb-4">
        <Col md={6}>
          <InputGroup>
            <Form.Control
              type="text"
              placeholder="Search by name or brand..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </InputGroup>
        </Col>
        <Col md={6}>
          <Form.Select
            value={fuelFilter}
            onChange={(e) => setFuelFilter(e.target.value)}
          >
            <option value="">All Fuel Types</option>
            <option value="PETROL">Petrol</option>
            <option value="DIESEL">Diesel</option>
            <option value="EV">Electric</option>
            <option value="CNG">CNG</option>
          </Form.Select>
        </Col>
      </Row>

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
                      {car.description && (
                        <>
                          <br />
                          <small className="text-muted">{car.description.substring(0, 100)}...</small>
                        </>
                      )}
                    </Card.Text>
                    <Link to={`/cars/${car.id}`}>
                      <Button variant="primary">View Details</Button>
                    </Link>
                  </Card.Body>
                </Card>
              </Col>
            ))
          ) : (
            <Col>
              <p>No cars found matching your criteria.</p>
            </Col>
          )}
        </Row>
      )}
    </Container>
  );
};

export default CarList;

