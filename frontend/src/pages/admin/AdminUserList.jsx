import { useEffect, useState } from 'react';
import { Container, Table, Alert } from 'react-bootstrap';
import { adminAPI } from '../../services/api';
import { bookingAPI } from '../../services/api';

const AdminUserList = () => {
  const [users, setUsers] = useState([]);
  const [userBookings, setUserBookings] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const usersResponse = await adminAPI.getUsers();
      const usersData = usersResponse.data.results || usersResponse.data;
      setUsers(usersData);

      // Fetch booking counts for each user
      const bookingsResponse = await bookingAPI.getAll();
      const bookings = bookingsResponse.data.results || bookingsResponse.data;
      const counts = {};
      bookings.forEach((booking) => {
        counts[booking.user.id] = (counts[booking.user.id] || 0) + 1;
      });
      setUserBookings(counts);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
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
      <h2 className="mb-4">Users Management</h2>
      {users.length === 0 ? (
        <Alert variant="info">No users found.</Alert>
      ) : (
        <Table striped bordered hover>
          <thead>
            <tr>
              <th>ID</th>
              <th>Username</th>
              <th>Email</th>
              <th>First Name</th>
              <th>Last Name</th>
              <th>Is Staff</th>
              <th>Total Bookings</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id}>
                <td>{user.id}</td>
                <td>{user.username}</td>
                <td>{user.email}</td>
                <td>{user.first_name || '-'}</td>
                <td>{user.last_name || '-'}</td>
                <td>{user.is_staff ? 'Yes' : 'No'}</td>
                <td>{userBookings[user.id] || 0}</td>
              </tr>
            ))}
          </tbody>
        </Table>
      )}
    </Container>
  );
};

export default AdminUserList;

