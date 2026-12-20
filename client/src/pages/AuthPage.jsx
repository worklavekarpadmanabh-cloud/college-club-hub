import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();

  const [mode, setMode] = useState('login'); // 'login' | 'register'
  const [form, setForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'student',
    department: 'AI & ML',
    year: '4',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  function updateField(field, value) {
    setForm((prev) => ({ ...prev, [field]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      let user;
      if (mode === 'login') {
        user = await login(form.email, form.password);
      } else {
        user = await register({
          name: form.name,
          email: form.email,
          password: form.password,
          role: form.role,
          department: form.department,
          year: form.year ? Number(form.year) : undefined,
        });
      }

      navigate(user.role === 'club_admin' ? '/admin' : '/');
    } catch (err) {
      setError(err.message || 'Authentication failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="card auth-card">
      <div className="tabs">
        <button
          type="button"
          className={mode === 'login' ? 'active' : ''}
          onClick={() => {
            setMode('login');
            setError('');
          }}
        >
          Login
        </button>
        <button
          type="button"
          className={mode === 'register' ? 'active' : ''}
          onClick={() => {
            setMode('register');
            setError('');
          }}
        >
          Register
        </button>
      </div>

      <form onSubmit={handleSubmit} className="form-grid">
        {mode === 'register' && (
          <>
            <label>
              Full Name
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => updateField('name', e.target.value)}
                placeholder="Padmanabh Lavekar"
              />
            </label>

            <label>
              Role
              <select
                value={form.role}
                onChange={(e) => updateField('role', e.target.value)}
              >
                <option value="student">Student</option>
                <option value="club_admin">Club Admin</option>
              </select>
            </label>

            <label>
              Department
              <input
                type="text"
                value={form.department}
                onChange={(e) => updateField('department', e.target.value)}
                placeholder="AI & ML"
              />
            </label>

            <label>
              Year
              <input
                type="number"
                min="1"
                max="5"
                value={form.year}
                onChange={(e) => updateField('year', e.target.value)}
              />
            </label>
          </>
        )}

        <label>
          College Email
          <input
            type="email"
            required
            value={form.email}
            onChange={(e) => updateField('email', e.target.value)}
            placeholder="name@college.edu"
          />
        </label>

        <label>
          Password
          <input
            type="password"
            required
            minLength={6}
            value={form.password}
            onChange={(e) => updateField('password', e.target.value)}
            placeholder="At least 6 characters"
          />
        </label>

        {error && <p className="error-text">{error}</p>}

        <button type="submit" disabled={submitting}>
          {submitting ? 'Please wait...' : mode === 'login' ? 'Sign In' : 'Create Account'}
        </button>
      </form>
    </section>
  );
}