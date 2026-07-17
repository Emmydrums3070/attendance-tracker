import { useState } from 'react';
import { supabase } from './supabaseClient';
import './App.css';

function App() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [activeRecord, setActiveRecord] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');

  const handleSignIn = async () => {
    if (!name.trim()) {
      setMessage('Please enter your full name.');
      return;
    }
    setLoading(true);
    setMessage('');

    const result = await supabase
      .from('attendance')
      .insert([{ employee_name: name.trim() }])
      .select()
      .single();

    const data = result.data;
    const error = result.error;

    if (error) {
      setMessage('Error signing in: ' + error.message);
    } else {
      setActiveRecord(data);
      const time = new Date(data.sign_in_time).toLocaleTimeString();
      setMessage('Signed in at ' + time);
    }
    setLoading(false);
  };

  const handleSignOut = async () => {
    if (!activeRecord) return;
    setLoading(true);
    setMessage('');

    const result = await supabase
      .from('attendance')
      .update({ sign_out_time: new Date().toISOString() })
      .eq('id', activeRecord.id)
      .select()
      .single();

    const data = result.data;
    const error = result.error;

    if (error) {
      setMessage('Error signing out: ' + error.message);
    } else {
      const time = new Date(data.sign_out_time).toLocaleTimeString();
      setMessage('Signed out at ' + time);
      setActiveRecord(null);
      setName('');
      setEmail('');
      setPassword('');
    }
    setLoading(false);
  };

  return (
    <div className="App">
      <div className="clock-card">
        <div className="clock-tag">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path d="M12 7v5l3 3" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
          EMPLOYEE CHECK-IN SYSTEM
        </div>

        {!activeRecord && (
          <div>
            <h1>Sign In</h1>
            <p className="clock-subtext">
              Sign in to clock in or out. The time is recorded automatically and cannot be edited.
            </p>

            <label className="field-label">Full name</label>
            <input
              type="text"
              placeholder="e.g. Jane Doe"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />

            <label className="field-label">Employee email</label>
            <input
              type="email"
              placeholder="jane@company.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />

            <label className="field-label">Employee password</label>
            <input
              type="password"
              placeholder="****"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />

            <button onClick={handleSignIn} disabled={loading}>
              {loading ? 'Signing In...' : 'Sign In'}
            </button>

            <div className="divider-row">
              <div className="line"></div>
              <span>OR USE FINGERPRINT</span>
              <div className="line"></div>
            </div>

            <div className="fingerprint-wrap">
              <div className="fingerprint-circle">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <path d="M12 11c0 3-1 5-1 7" strokeLinecap="round" />
                  <path d="M8 12c0 2.5-.5 4.5-1.5 6" strokeLinecap="round" />
                  <path d="M16 11.5c0 3-.5 5-1 6.5" strokeLinecap="round" />
<path d="M4.5 10c0-4.1 3.4-7.5 7.5-7.5s7.5 3.4 7.5 7.5c0 1.3-.1 2.5-.3 3.5" strokeLinecap="round" />
                  <path d="M12 6.5c-2 0-3.5 1.5-3.5 3.5 0 3-1 6-2.5 8" strokeLinecap="round" />
                  <path d="M15.5 10c0-2-1.5-3.5-3.5-3.5" strokeLinecap="round" />
                </svg>
              </div>
              <span className="fingerprint-label">Tap to scan (coming soon)</span>
            </div>
          </div>
        )}

        {activeRecord && (
          <div>
            <h1>Welcome</h1>
            <p className="signed-in-name">
              Signed in as <strong>{activeRecord.employee_name}</strong>
            </p>
            <button onClick={handleSignOut} disabled={loading}>
              {loading ? 'Signing Out...' : 'Sign Out'}
            </button>
          </div>
        )}

        {message && <div className="status-message">{message}</div>}
      </div>
    </div>
  );
}

export default App;