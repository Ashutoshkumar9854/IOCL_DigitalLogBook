import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Lock, User, Mail } from 'lucide-react';
import axios from 'axios';

const Register = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [regAllowed, setRegAllowed] = useState(true);

  const { register } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    axios.get('/settings')
      .then(res => {
        const allowRegSetting = res.data.find(s => s.setting_key === 'allow_user_registration');
        setRegAllowed(allowRegSetting?.setting_value === 'true');
      })
      .catch(err => {
        console.warn('Unable to query registration status. Assuming allowed.', err.message);
      });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    if (!regAllowed) {
      setError('Registration is disabled. Please contact the administrator.');
      setSubmitting(false);
      return;
    }

    if (!username.trim() || !email.trim() || !password || !confirmPassword) {
      setError('All fields are mandatory.');
      setSubmitting(false);
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      setSubmitting(false);
      return;
    }

    if (password.length < 6) {
      setError('Password must contain at least 6 characters.');
      setSubmitting(false);
      return;
    }

    const result = await register(username, email, password);
    setSubmitting(false);

    if (result.success) {
      navigate('/');
    } else {
      setError(result.message);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-logo" style={{ width: '48px', height: '48px', fontSize: '20px' }}>IO</div>
          <h2 className="auth-title">Register Account</h2>
          <p className="auth-subtitle">IOCL Operations Portal Access</p>
        </div>

        {!regAllowed ? (
          <div style={{ padding: '16px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', textAlign: 'center' }}>
            User self-registration is currently disabled by system administrator. Please contact IT support for logging credentials.
          </div>
        ) : (
          <>
            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', textAlign: 'center' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              <div className="form-group">
                <label className="required">Username</label>
                <div style={{ position: 'relative' }}>
                  <User size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="text" placeholder="Create username" value={username} onChange={(e) => setUsername(e.target.value)} style={{ paddingLeft: '38px' }} disabled={submitting} />
                </div>
              </div>

              <div className="form-group">
                <label className="required">Corporate Email</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="email" placeholder="Enter iocl.co.in email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: '38px' }} disabled={submitting} />
                </div>
              </div>

              <div className="form-group">
                <label className="required">Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="password" placeholder="At least 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} style={{ paddingLeft: '38px' }} disabled={submitting} />
                </div>
              </div>

              <div className="form-group">
                <label className="required">Confirm Password</label>
                <div style={{ position: 'relative' }}>
                  <Lock size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="password" placeholder="Re-enter password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} style={{ paddingLeft: '38px' }} disabled={submitting} />
                </div>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px', marginTop: '8px' }} disabled={submitting}>
                {submitting ? 'Registering...' : 'Register'}
              </button>
            </form>
          </>
        )}

        <div className="auth-footer">
          Already have an account? <Link to="/login" className="auth-link">Sign In</Link>
        </div>
      </div>
    </div>
  );
};

export default Register;
