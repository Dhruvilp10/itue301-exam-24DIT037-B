import { useState } from 'react';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  function handleSubmit(event) {
    event.preventDefault();
  }

  return (
    <section className="form-panel">
      <p className="eyebrow">SwiftParcel account</p>
      <h1>Log in</h1>
      <p className="muted">Sign in to book and track your parcels.</p>
      <form className="stack-form" onSubmit={handleSubmit}>
        <label>
          Email
          <input
            autoComplete="email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            required
          />
        </label>
        <label>
          Password
          <input
            autoComplete="current-password"
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            required
          />
        </label>
        <button className="button button-primary" type="submit">Log in</button>
      </form>
      <p className="form-note">Login will connect to the Express API in checkpoint 2.</p>
    </section>
  );
}
