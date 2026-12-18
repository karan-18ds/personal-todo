import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';


export default function Login() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await login(email, password);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
   <form className="auth-card" onSubmit={handleSubmit}>
      <h1>Log in</h1>
      <p><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required /></p>
      <p className="pw-row"> 
  <input
    type={showPassword ? 'text' : 'password'}
    placeholder="Password (8+ characters)"
    minLength={8}
    value={password}
    onChange={(e) => setPassword(e.target.value)}
    required
  />
  <button type="button" onClick={() => setShowPassword(!showPassword)}>
    {showPassword ? 'Hide' : 'Show'}
  </button>
</p>
      {error && <p className="error">{error}</p>}
      <button>Log in</button>
      <p>New here? <Link to="/register">Create an account</Link></p>
    </form>
  );
}