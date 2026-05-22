import { useEffect, useMemo, useState } from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getActivityLogs } from '../services/api';
import '../components/styles/AdminPages.css';

const ActivityLogs = () => {
  const [logs, setLogs] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const response = await getActivityLogs();
        setLogs(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load activity logs');
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    const term = search.toLowerCase();
    return logs.filter((log) =>
      [log.user, log.action, log.details, log.status].some((value) =>
        String(value || '').toLowerCase().includes(term)
      )
    );
  }, [logs, search]);

  const columns = [
    { key: 'user', label: 'User' },
    { key: 'action', label: 'Action' },
    { key: 'details', label: 'Details' },
    {
      key: 'timestamp',
      label: 'Timestamp',
      render: (timestamp) => (timestamp ? new Date(timestamp).toLocaleString() : ''),
    },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <span className={`status-badge ${status.toLowerCase()}`}>{status}</span>,
    },
  ];

  return (
    <div className="admin-page">
      <Header />
      <div className="page-container">
        <Sidebar />
        <main className="page-content">
          <div className="page-header">
            <h1>Activity Logs</h1>
            <p>Monitor login, task, and user management activity</p>
          </div>

          {loading && <LoadingSpinner />}
          {error && <div className="error-message">{error}</div>}

          {!loading && (
            <Card title="Recent Activities">
              <div className="card-toolbar">
                <input
                  type="text"
                  placeholder="Search logs..."
                  className="search-input"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                />
              </div>
              <Table columns={columns} data={filteredLogs} />
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default ActivityLogs;
