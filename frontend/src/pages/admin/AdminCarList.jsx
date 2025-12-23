import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Container, Table, Button, Badge, Alert } from 'react-bootstrap';
import { carAPI } from '../../services/api';

const AdminCarList = () => {
  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchCars();
  }, []);

  const fetchCars = async () => {
    try {
      const response = await carAPI.getAll();
      setCars(response.data.results || response.data);
    } catch (error) {
      console.error('Error fetching cars:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this car?')) {
      try {
        await carAPI.delete(id);
        fetchCars();
      } catch (error) {
        alert('Failed to delete car');
      }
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
        <h2>Cars Management</h2>
        <Link to="/admin/cars/new">
          <Button variant="primary">Add New Car</Button>
        </Link>
      </div>
      {cars.length === 0 ? (
        <Alert variant="info">No cars found.</Alert>
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Brand</th>
              <th>Name</th>
              <th>Registration</th>
              <th>Daily Rate</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {cars.map((car) => (
              <tr key={car.id}>
                <td>{car.id}</td>
                <td>{car.brand}</td>
                <td>{car.name}</td>
                <td>{car.registration_number}</td>
                <td>₹{car.daily_rate}</td>
                <td>
                  <Badge bg={car.is_available ? 'success' : 'danger'}>
                    {car.is_available ? 'Available' : 'Not Available'}
                  </Badge>
                </td>
                <td>
                  <Link to={`/admin/cars/${car.id}/edit`}>
                    <Button variant="sm" size="sm" className="me-2">
                      Edit
                    </Button>
                  </Link>
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleDelete(car.id)}
                  >
                    Delete
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default AdminCarList;

