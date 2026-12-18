import { useState } from 'react';
import { api } from '../api.js';
import { useAuth } from '../AuthContext.jsx';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [info, setInfo] = useState({ name: user.name, email: user.email });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '' });
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [infoMsg, setInfoMsg] = useState(null);
  const [pwMsg, setPwMsg] = useState(null);

  async function saveInfo(e) {
    e.preventDefault();
    try {
      setUser(await api('/profile', { method: 'PUT', body: info }));
      setInfoMsg({ ok: true, text: 'Profile updated' });
    } catch (err) {
      setInfoMsg({ ok: false, text: err.message });
    }
  }

  async function savePassword(e) {
    e.preventDefault();
    try {
      await api('/profile/password', { method: 'PUT', body: pw });
      setPw({ currentPassword: '', newPassword: '' });
      setShowCurrent(false);
      setShowNew(false);
      setPwMsg({ ok: true, text: 'Password changed' });
    } catch (err) {
      setPwMsg({ ok: false, text: err.message });
    }
  }

  return (
    <div className="profile">
      <h1>Profile</h1>

      <form className="panel" onSubmit={saveInfo}>
        <h2>Your details</h2>
        <label>Name
          <input value={info.name} onChange={(e) => setInfo({ ...info, name: e.target.value })} required />
        </label>
        <label>Email
          <input type="email" value={info.email} onChange={(e) => setInfo({ ...info, email: e.target.value })} required />
        </label>
        {infoMsg && <p className={infoMsg.ok ? 'success' : 'error'}>{infoMsg.text}</p>}
        <button className="btn primary">Save changes</button>
      </form>

      <form className="panel" onSubmit={savePassword}>
        <h2>Change password</h2>

        <label>Current password
          <div className="pw-row">
            <input
              type={showCurrent ? 'text' : 'password'}
              autoComplete="current-password"
              value={pw.currentPassword}
              onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })}
              required
            />
            <button type="button" onClick={() => setShowCurrent(!showCurrent)}>
              {showCurrent ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        <label>New password (8+ characters)
          <div className="pw-row">
            <input
              type={showNew ? 'text' : 'password'}
              autoComplete="new-password"
              minLength={8}
              value={pw.newPassword}
              onChange={(e) => setPw({ ...pw, newPassword: e.target.value })}
              required
            />
            <button type="button" onClick={() => setShowNew(!showNew)}>
              {showNew ? 'Hide' : 'Show'}
            </button>
          </div>
        </label>

        {pwMsg && <p className={pwMsg.ok ? 'success' : 'error'}>{pwMsg.text}</p>}
        <button className="btn primary">Change password</button>
      </form>
    </div>
  );
}