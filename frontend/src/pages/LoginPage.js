import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '../components/Navbar';
import { postRequest } from '../services/api';

const LoginPage = ({ onLogin }) => {
  const [isSignup, setIsSignup] = useState(false);
  const [formData, setFormData] = useState({ name: '', email: '', password: '', confirmPassword: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isSignup) {
        // Signup
        if (!formData.name || !formData.email || !formData.password || !formData.confirmPassword) {
          setError('All fields are required.');
          setLoading(false);
          return;
        }
        if (formData.password !== formData.confirmPassword) {
          setError('Passwords do not match.');
          setLoading(false);
          return;
        }
        const result = await postRequest('/auth/signup', { name: formData.name, email: formData.email, password: formData.password });
        if (result.error) {
          setError(result.error);
        } else {
          localStorage.setItem('token', result.token);
          localStorage.setItem('user', JSON.stringify(result.user));
          onLogin();
          navigate('/dashboard');
        }
      } else {
        // Login
        if (!formData.email || !formData.password) {
          setError('Please enter both email and password.');
          setLoading(false);
          return;
        }
        const result = await postRequest('/auth/login', { email: formData.email, password: formData.password });
        if (result.error) {
          setError(result.error);
        } else {
          localStorage.setItem('token', result.token);
          localStorage.setItem('user', JSON.stringify(result.user));
          onLogin();
          navigate('/dashboard');
        }
      }
    } catch (err) {
      setError('An error occurred. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="container py-5">
        <section className="row justify-content-center">
          <div className="col-md-8 col-lg-5">
            <div className="card shadow-sm border-0 p-4">
              <h2 className="fw-bold mb-3">{isSignup ? 'Create Account' : 'Login to PharmaPredict'}</h2>
              <p className="text-muted">{isSignup ? 'Sign up to get started.' : 'Enter your email and password to access the pharmacy dashboard.'}</p>
              <form onSubmit={handleSubmit}>
                {isSignup && (
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input type="text" name="name" className="form-control" value={formData.name} onChange={handleChange} required />
                  </div>
                )}
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input type="email" name="email" className="form-control" value={formData.email} onChange={handleChange} required />
                </div>
                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input type="password" name="password" className="form-control" value={formData.password} onChange={handleChange} required />
                </div>
                {isSignup && (
                  <div className="mb-3">
                    <label className="form-label">Confirm Password</label>
                    <input type="password" name="confirmPassword" className="form-control" value={formData.confirmPassword} onChange={handleChange} required />
                  </div>
                )}
                {error && <div className="alert alert-danger">{error}</div>}
                <button type="submit" className="btn btn-primary w-100" disabled={loading}>{loading ? 'Processing...' : (isSignup ? 'Create Account' : 'Login')}</button>
                <div className="mt-3 text-center">
                  <p className="text-muted mb-2">
                    {isSignup ? 'Already have an account?' : "Don't have an account?"}{' '}
                    <button type="button" className="btn btn-link p-0" onClick={() => { setIsSignup(!isSignup); setError(''); setFormData({ name: '', email: '', password: '', confirmPassword: '' }); }}>
                      {isSignup ? 'Login' : 'Sign Up'}
                    </button>
                  </p>
                  {!isSignup && <a href="#" className="text-muted d-block">Forgot Password?</a>}
                </div>
              </form>
            </div>
          </div>
        </section>
      </main>
    </>
  );
};

export default LoginPage;
