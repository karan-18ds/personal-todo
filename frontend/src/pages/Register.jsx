import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../AuthContext.jsx';


export default function Register() {
  const { register } = useAuth();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    try {
      await register(name, email, password);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
  <form className="auth-card" onSubmit={handleSubmit}>
      <h1>Create account</h1>
      <p><input placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required /></p>
      <p><input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required /></p>
     <p>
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
      <button>Create account</button>
      <p>Already have an account? <Link to="/login">Log in</Link></p>
    </form>
  );
}