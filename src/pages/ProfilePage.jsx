//ProfilePage.jsx
import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext.jsx';

function ProfilePage() {
  const { email, token } = useAuth();

  const [totalTodos, setTotalTodos] = useState(0);
  const [completedTodos, setCompletedTodos] = useState(0);
  const [activeTodos, setActiveTodos] = useState(0);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    async function fetchStats() {
      try {
        setLoading(true);
        setError('');

        const response = await fetch('/api/tasks', {
          method: 'GET',
          headers: {
            'X-CSRF-TOKEN': token,
          },
          credentials: 'include',
        });

        if (response.status === 401) {
          throw new Error('Unauthorized');
        }

        if (!response.ok) {
          throw new Error('Failed to fetch todos');
        }

        const data = await response.json();
        const todos = data.tasks;

        setTotalTodos(todos.length);

        setCompletedTodos(
          todos.filter(todo => todo.isCompleted === true).length
        );

        setActiveTodos(
          todos.filter(todo => todo.isCompleted === false).length
        );

      } catch (err) {
        setError(`Error loading statistics: ${err.message}`);
      } finally {
        setLoading(false);
      }
    }

    if (token) {
      fetchStats();
    }
  }, [token]);

  const completionPercentage =
    totalTodos > 0
      ? ((completedTodos / totalTodos) * 100).toFixed(2)
      : 0;

  return (
    <div>
      <h1>Profile Page</h1>

      {loading ? (
        <p>Loading...</p>
      ) : error ? (
        <p>{error}</p>
      ) : !token ? (
        <p>Log in to view your profile.</p>
      ) : (
        <>
          <h2>User Profile</h2>

          <p>Email: {email}</p>

          <h2>Todo Statistics</h2>

          <p>Total: {totalTodos}</p>
          <p>Completed: {completedTodos}</p>
          <p>Active: {activeTodos}</p>

          <h2>Percentages</h2>

          {totalTodos !== 0 ? (
            <p>Completion: {completionPercentage}%</p>
          ) : (
            <p>No todos yet.</p>
          )}
        </>
      )}
    </div>
  );
}

export default ProfilePage;
