import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { getAllTasks, getAnalytics } from '../services/api';
import '../components/styles/AdminDashboard.css';

const AdminDashboard = () => {
  const { isAdmin } = useAuth();
  const [analytics, setAnalytics] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const admin = isAdmin();

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        if (admin) {
          const response = await getAnalytics();
          setAnalytics(response.data);
        } else {
          const response = await getAllTasks();
          setTasks(response.data);
        }
      } catch (err) {
        setError(err.message || 'Failed to load dashboard');
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, [admin]);

  const userAnalytics = {
    totalTasks: tasks.length,
    completedTasks: tasks.filter((task) => task.status === 'Completed').length,
    pendingTasks: tasks.filter((task) => task.status === 'Pending').length,
    inProgressTasks: tasks.filter((task) => task.status === 'In Progress').length,
  };

  const stats = admin ? analytics : userAnalytics;

  return (
    <div className="admin-dashboard">
      <Header />
      <div className="dashboard-container">
        <Sidebar />
        <main className="dashboard-content">
          <div className="page-header">
            <h1>{admin ? 'Dashboard Overview' : 'My Dashboard'}</h1>
            <p>{admin ? 'Monitor users, tasks, and activity' : 'Manage your assigned task work'}</p>
          </div>

          {loading && <LoadingSpinner />}
          {error && <div className="error-message">{error}</div>}

          {stats && !loading && (
            <>
              <div className="stats-grid">
                {admin && (
                  <StatCard title="Total Users" value={stats.totalUsers} color="blue" />
                )}
                <StatCard title="Total Tasks" value={stats.totalTasks} color="green" />
                <StatCard title="Completed Tasks" value={stats.completedTasks} color="purple" />
                <StatCard title="Pending Tasks" value={stats.pendingTasks} color="orange" />
              </div>

              <div className="dashboard-cards">
                <Card title="Quick Actions">
                  <div className="quick-actions">
                    {admin && (
                      <Link to="/admin/users" className="action-button">
                        Manage Users
                      </Link>
                    )}
                    <Link to={admin ? '/admin/tasks' : '/tasks'} className="action-button">
                      View Tasks
                    </Link>
                    {admin && (
                      <Link to="/admin/logs" className="action-button">
                        Activity Logs
                      </Link>
                    )}
                  </div>
                </Card>

                <Card title={admin ? 'Active Users' : 'Task Progress'}>
                  {admin ? (
                    <p className="active-users-info">{stats.activeUsers} users are active</p>
                  ) : (
                    <p className="active-users-info">{userAnalytics.inProgressTasks} tasks are in progress</p>
                  )}
                </Card>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
