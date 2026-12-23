import { useState } from 'react';
import { api, message } from '../api';

export default function Login() {
  const [isNew, setNew] = useState(false);
  const [error, setError] = useState('');

  async function submit(e) {
    e.preventDefault();
    try {
      const body = Object.fromEntries(new FormData(e.target));
      const { data } = await api.post(`/auth/${isNew ? 'register' : 'login'}`, body);
      localStorage.setItem('token', data.token);
      localStorage.setItem('role', data.user.role);
      window.location.assign('/');
    } catch (err) { setError(message(err)); }
  }

  return (
    <form onSubmit={submit} className="stack">
      <h1>{isNew ? 'Create account' : 'Log in'}</h1>
      {isNew && <input name="name" placeholder="Name" minLength="2" required />}
      <input name="email" type="email" placeholder="Email" required />
      <input name="password" type="password" placeholder="Password" minLength={isNew ? 8 : 1} required />
      {error && <p className="error">{error}</p>}
      <button>{isNew ? 'Create account' : 'Log in'}</button>
      <button type="button" onClick={() => setNew(!isNew)}>{isNew ? 'I have an account' : 'I am new here'}</button>
    </form>
  );
}
