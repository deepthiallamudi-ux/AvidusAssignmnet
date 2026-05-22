import { useEffect, useState } from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import StatCard from '../components/common/StatCard';
import Card from '../components/common/Card';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { getAnalytics } from '../services/api';
import '../components/styles/Analytics.css';

const Analytics = () => {
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        const response = await getAnalytics();
        setAnalytics(response.data);
      } catch (err) {
        setError(err.message || 'Failed to load analytics');
      } finally {
        setLoading(false);
      }
    };

    fetchAnalytics();
  }, []);

  const completionRate = analytics?.totalTasks
    ? ((analytics.completedTasks / analytics.totalTasks) * 100).toFixed(1)
    : '0.0';

  return (
    <div className="admin-page">
      <Header />
      <div className="page-container">
        <Sidebar />
        <main className="page-content">
          <div className="page-header">
            <h1>Analytics & Reports</h1>
            <p>View detailed analytics and system statistics</p>
          </div>

          {loading && <LoadingSpinner />}
          {error && <div className="error-message">{error}</div>}

          {analytics && (
            <>
              <div className="analytics-grid">
                <StatCard title="Total Users" value={analytics.totalUsers} color="blue" />
                <StatCard title="Total Tasks" value={analytics.totalTasks} color="green" />
                <StatCard title="Completed Tasks" value={analytics.completedTasks} color="purple" />
                <StatCard title="Pending Tasks" value={analytics.pendingTasks} color="orange" />
              </div>

              <div className="analytics-row">
                <Card title="Completion Rate" className="health-card">
                  <div className="health-item">
                    <span>Completed Work</span>
                    <p>{completionRate}%</p>
                  </div>
                  <div className="health-bar">
                    <div className="health-fill" style={{ width: `${completionRate}%` }} />
                  </div>
                </Card>

                <Card title="Users" className="growth-card">
                  <div className="growth-stat">
                    <h3>{analytics.activeUsers}</h3>
                    <p>Active Users</p>
                  </div>
                </Card>

                <Card title="Task Load" className="performance-card">
                  <div className="performance-stat">
                    <p>Total Tasks: {analytics.totalTasks}</p>
                    <p>Pending Tasks: {analytics.pendingTasks}</p>
                  </div>
                </Card>
              </div>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default Analytics;
