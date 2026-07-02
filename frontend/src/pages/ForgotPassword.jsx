import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { Mail, CheckCircle2 } from 'lucide-react';
import axios from 'axios';

const ForgotPassword = () => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setSubmitting(true);

    if (!email.trim()) {
      setError('Please enter your registered email address.');
      setSubmitting(false);
      return;
    }

    try {
      const response = await axios.post('/auth/forgot-password', { email });
      setSuccess(response.data.message);
      setSubmitting(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit request. Please verify email.');
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <div className="brand-logo" style={{ width: '48px', height: '48px', fontSize: '20px' }}>IO</div>
          <h2 className="auth-title">Reset Password</h2>
          <p className="auth-subtitle">IOCL Account Recovery</p>
        </div>

        {success ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', alignItems: 'center', textAlign: 'center' }}>
            <CheckCircle2 size={48} style={{ color: '#22c55e' }} />
            <p style={{ fontSize: '14px', color: 'var(--text-color)', lineHeight: 1.6 }}>{success}</p>
            <Link to="/login" className="btn btn-primary" style={{ width: '100%', marginTop: '10px' }}>
              Back to Login
            </Link>
          </div>
        ) : (
          <>
            {error && (
              <div style={{ padding: '10px 14px', backgroundColor: '#fee2e2', border: '1px solid #fecaca', borderRadius: '8px', color: '#b91c1c', fontSize: '13px', textAlign: 'center' }}>
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              <div className="form-group">
                <label className="required">Corporate Email Address</label>
                <div style={{ position: 'relative' }}>
                  <Mail size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                  <input type="email" placeholder="Enter registered email" value={email} onChange={(e) => setEmail(e.target.value)} style={{ paddingLeft: '38px' }} disabled={submitting} />
                </div>
                <p style={{ fontSize: '11px', color: 'var(--text-muted)', marginTop: '4px' }}>
                  A system alert with reset password credentials will be logged and dispatched.
                </p>
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', padding: '12px' }} disabled={submitting}>
                {submitting ? 'Submitting request...' : 'Request Password Reset'}
              </button>
            </form>
          </>
        )}

        {!success && (
          <div className="auth-footer">
            Remembered password? <Link to="/login" className="auth-link">Sign In</Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
