
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL;

interface LoginResponse {
  message: string;
  token: string;
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
}

function StudentLogin() {
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleLogin(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    setError('');
    setLoading(true);

    try {
      const response = await fetch(`${API_URL}/api/auth/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
        }),
      });

      const data: LoginResponse = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Login failed');
      }

      if (!data.token || !data.user) {
        throw new Error('Invalid login response from server.');
      }

      if (data.user.role !== 'STUDENT') {
        throw new Error('Please use the student login account.');
      }

      // Save JWT authentication token
      localStorage.setItem('campusbite_token', data.token);

      // Save student information
      localStorage.setItem(
        'campusbite_user',
        JSON.stringify(data.user)
      );

      // Navigate to student dashboard
      navigate('/');
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : 'Something went wrong. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-container">
      <section className="cart-box">
        <h1>CampusBite Student Login</h1>

        <p>Login to your student account to continue.</p>

        <form className="order-form" onSubmit={handleLogin}>
          <input
            type="email"
            className="order-input"
            placeholder="Student email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            autoComplete="username"
            required
          />

          <input
            type="password"
            className="order-input"
            placeholder="Password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            autoComplete="current-password"
            required
          />

          {error && (
            <p className="order-error">
              {error}
            </p>
          )}

          <button
            type="submit"
            className="order-btn"
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>
      </section>
    </div>
  );
}

export default StudentLogin;
