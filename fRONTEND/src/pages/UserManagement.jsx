import { useEffect, useMemo, useState } from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { deleteUser, getAllUsers, updateUserStatus } from '../services/api';
import '../components/styles/AdminPages.css';

const UserManagement = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadUsers = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getAllUsers();
      setUsers(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load users');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const filteredUsers = useMemo(() => {
    const term = search.toLowerCase();
    return users.filter((user) =>
      [user.name, user.email, user.role, user.status].some((value) =>
        String(value || '').toLowerCase().includes(term)
      )
    );
  }, [search, users]);

  const handleToggleStatus = async (user) => {
    const status = user.status === 'Active' ? 'Inactive' : 'Active';

    try {
      const response = await updateUserStatus(user.id, status);
      setUsers((currentUsers) =>
        currentUsers.map((item) => (item.id === user.id ? response.data : item))
      );
    } catch (err) {
      setError(err.message || 'Failed to update user status');
    }
  };

  const handleDeleteUser = async (user) => {
    if (!window.confirm(`Delete ${user.name}?`)) {
      return;
    }

    try {
      await deleteUser(user.id);
      setUsers((currentUsers) => currentUsers.filter((item) => item.id !== user.id));
    } catch (err) {
      setError(err.message || 'Failed to delete user');
    }
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'role', label: 'Role' },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>,
    },
    {
      key: 'createdAt',
      label: 'Joined',
      render: (date) => (date ? new Date(date).toLocaleDateString() : ''),
    },
  ];

  const actions = [
    {
      label: 'Toggle Status',
      className: 'edit',
      onClick: handleToggleStatus,
    },
    {
      label: 'Delete',
      className: 'delete',
      onClick: handleDeleteUser,
    },
  ];

  return (
    <div className="admin-page">
      <Header />
      <div className="page-container">
        <Sidebar />
        <main className="page-content">
          <div className="page-header">
            <h1>User Management</h1>
            <p>Manage all system users and account status</p>
          </div>

          {loading && <LoadingSpinner />}
          {error && <div className="error-message">{error}</div>}

          {!loading && (
            <Card title="All Users">
              <div className="card-toolbar">
                <input
                  type="text"
                  placeholder="Search users..."
                  className="search-input"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <Table columns={columns} data={filteredUsers} actions={actions} />
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default UserManagement;
