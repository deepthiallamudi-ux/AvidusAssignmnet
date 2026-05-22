import { useEffect, useState } from 'react';
import Header from '../components/common/Header';
import Sidebar from '../components/common/Sidebar';
import Card from '../components/common/Card';
import Table from '../components/common/Table';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { useAuth } from '../context/AuthContext';
import { createTask, deleteTask, getAllTasks, updateTask } from '../services/api';
import '../components/styles/AdminPages.css';

const emptyTaskForm = {
  title: '',
  description: '',
  status: 'Pending',
  priority: 'Medium',
  assignedTo: '',
  dueDate: '',
};

const TaskMonitoring = () => {
  const { isAdmin, user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [error, setError] = useState('');
  const [taskForm, setTaskForm] = useState(emptyTaskForm);
  const admin = isAdmin();

  const loadTasks = async () => {
    setLoading(true);
    setError('');

    try {
      const response = await getAllTasks();
      setTasks(response.data);
    } catch (err) {
      setError(err.message || 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const filteredTasks = tasks.filter((task) => {
    const term = search.toLowerCase();

    return [task.title, task.status, task.priority, task.assignedTo].some((value) =>
      String(value || '').toLowerCase().includes(term)
    );
  });

  useEffect(() => {
    const nextAssignedTo = admin ? '' : user?.name || '';

    setTaskForm({
      title: '',
      description: '',
      status: 'Pending',
      priority: 'Medium',
      assignedTo: nextAssignedTo,
      dueDate: '',
    });
  }, [admin, user]);

  const handleTaskInputChange = (event) => {
    const { name, value } = event.target;

    setTaskForm((currentForm) => {
      return {
        ...currentForm,
        [name]: value,
      };
    });
  };

  const handleCreateTask = async (event) => {
    event.preventDefault();
    setSaving(true);
    setError('');

    try {
      const payload = {
        title: taskForm.title,
        description: taskForm.description,
        status: taskForm.status,
        priority: taskForm.priority,
        assignedTo: taskForm.assignedTo || user?.name || 'Unassigned',
      };

      if (taskForm.dueDate) {
        payload.dueDate = taskForm.dueDate;
      }

      const response = await createTask(payload);

      setTasks((currentTasks) => {
        return [response.data, ...currentTasks];
      });

      setTaskForm({
        title: '',
        description: '',
        status: 'Pending',
        priority: 'Medium',
        assignedTo: admin ? '' : user?.name || '',
        dueDate: '',
      });
      setShowTaskForm(false);
    } catch (err) {
      setError(err.message || 'Failed to create task');
    } finally {
      setSaving(false);
    }
  };

  const handleAdvanceTask = async (task) => {
    let nextStatus = 'Pending';

    if (task.status === 'Pending') {
      nextStatus = 'In Progress';
    } else if (task.status === 'In Progress') {
      nextStatus = 'Completed';
    }

    try {
      const response = await updateTask(task.id, { status: nextStatus });

      setTasks((currentTasks) => {
        return currentTasks.map((item) => {
          if (item.id === task.id) {
            return response.data;
          }

          return item;
        });
      });
    } catch (err) {
      setError(err.message || 'Failed to update task');
    }
  };

  const handleDeleteTask = async (task) => {
    if (!window.confirm(`Delete "${task.title}"?`)) {
      return;
    }

    try {
      await deleteTask(task.id);

      setTasks((currentTasks) => {
        return currentTasks.filter((item) => item.id !== task.id);
      });
    } catch (err) {
      setError(err.message || 'Failed to delete task');
    }
  };

  const columns = [
    { key: 'title', label: 'Title' },
    {
      key: 'status',
      label: 'Status',
      render: (status) => {
        return (
          <span className={`status-badge ${status.toLowerCase().replace(' ', '-')}`}>
            {status}
          </span>
        );
      },
    },
    { key: 'priority', label: 'Priority' },
    { key: 'assignedTo', label: 'Assigned To' },
    {
      key: 'dueDate',
      label: 'Due Date',
      render: (date) => {
        if (!date) {
          return '';
        }

        return new Date(date).toLocaleDateString();
      },
    },
  ];

  if (admin) {
    columns.push({
      key: 'createdBy',
      label: 'Created By',
      render: (createdBy) => {
        if (!createdBy) {
          return '';
        }

        return createdBy.name || '';
      },
    });
  }

  const actions = [
    {
      label: 'Advance',
      className: 'edit',
      onClick: handleAdvanceTask,
    },
    {
      label: 'Delete',
      className: 'delete',
      onClick: handleDeleteTask,
    },
  ];

  return (
    <div className="admin-page">
      <Header />
      <div className="page-container">
        <Sidebar />
        <main className="page-content">
          <div className="page-header">
            <h1>{admin ? 'Task Monitoring' : 'My Tasks'}</h1>
            <p>{admin ? 'Monitor and manage all user tasks' : 'Create and manage your own tasks'}</p>
          </div>

          {loading && <LoadingSpinner />}
          {error && <div className="error-message">{error}</div>}

          {!loading && (
            <>
              <div className="stats-row">
                <Card className="stat-mini">
                  <div className="stat-mini-content">
                    <p>Total Tasks</p>
                    <h2>{tasks.length}</h2>
                  </div>
                </Card>
                <Card className="stat-mini">
                  <div className="stat-mini-content">
                    <p>Completed</p>
                    <h2>{tasks.filter((task) => task.status === 'Completed').length}</h2>
                  </div>
                </Card>
                <Card className="stat-mini">
                  <div className="stat-mini-content">
                    <p>Pending</p>
                    <h2>{tasks.filter((task) => task.status === 'Pending').length}</h2>
                  </div>
                </Card>
              </div>

              <Card title="Create Task">
                <div className="task-form-header">
                  <div>
                    <h3 className="task-form-title">Task Entry</h3>
                    <p className="task-form-copy">
                      Add a task with full details so it is tracked properly in the dashboard and activity logs.
                    </p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setShowTaskForm((currentValue) => !currentValue)}
                  >
                    {showTaskForm ? 'Hide Form' : 'New Task'}
                  </button>
                </div>

                {showTaskForm && (
                  <form className="task-form-grid" onSubmit={handleCreateTask}>
                    <div className="task-form-field task-form-field-wide">
                      <label htmlFor="title">Title</label>
                      <input
                        id="title"
                        name="title"
                        type="text"
                        value={taskForm.title}
                        onChange={handleTaskInputChange}
                        placeholder="Enter task title"
                        required
                      />
                    </div>

                    <div className="task-form-field task-form-field-wide">
                      <label htmlFor="description">Description</label>
                      <textarea
                        id="description"
                        name="description"
                        value={taskForm.description}
                        onChange={handleTaskInputChange}
                        placeholder="Describe the work clearly"
                        rows="4"
                        required
                      />
                    </div>

                    <div className="task-form-field">
                      <label htmlFor="status">Status</label>
                      <select
                        id="status"
                        name="status"
                        value={taskForm.status}
                        onChange={handleTaskInputChange}
                      >
                        <option value="Pending">Pending</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Completed">Completed</option>
                      </select>
                    </div>

                    <div className="task-form-field">
                      <label htmlFor="priority">Priority</label>
                      <select
                        id="priority"
                        name="priority"
                        value={taskForm.priority}
                        onChange={handleTaskInputChange}
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>

                    <div className="task-form-field">
                      <label htmlFor="assignedTo">Assigned To</label>
                      <input
                        id="assignedTo"
                        name="assignedTo"
                        type="text"
                        value={taskForm.assignedTo}
                        onChange={handleTaskInputChange}
                        placeholder="Enter assignee name"
                      />
                    </div>

                    <div className="task-form-field">
                      <label htmlFor="dueDate">Due Date</label>
                      <input
                        id="dueDate"
                        name="dueDate"
                        type="date"
                        value={taskForm.dueDate}
                        onChange={handleTaskInputChange}
                      />
                    </div>

                    <div className="task-form-actions task-form-field-wide">
                      <button type="submit" className="btn btn-primary" disabled={saving}>
                        {saving ? 'Saving...' : 'Create Task'}
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary"
                        onClick={() => {
                          setTaskForm({
                            title: '',
                            description: '',
                            status: 'Pending',
                            priority: 'Medium',
                            assignedTo: admin ? '' : user?.name || '',
                            dueDate: '',
                          });
                          setShowTaskForm(false);
                        }}
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}
              </Card>

              <Card title={admin ? 'All Tasks' : 'Own Tasks'}>
                <div className="card-toolbar">
                  <input
                    type="text"
                    placeholder="Search tasks..."
                    className="search-input"
                    value={search}
                    onChange={(event) => setSearch(event.target.value)}
                  />
                </div>
                <Table columns={columns} data={filteredTasks} actions={actions} />
              </Card>
            </>
          )}
        </main>
      </div>
    </div>
  );
};

export default TaskMonitoring;
