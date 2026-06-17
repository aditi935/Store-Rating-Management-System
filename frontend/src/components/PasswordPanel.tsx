import { FormEvent, useState } from 'react';
import { api } from '../api';

export function PasswordPanel() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setMessage('');
    try {
      await api('/users/me/password', { method: 'PATCH', body: JSON.stringify({ currentPassword, newPassword }) });
      setCurrentPassword('');
      setNewPassword('');
      setMessage('Password updated');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to update password');
    }
  }

  return (
    <section className="panel">
      <h2>Update Password</h2>
      <form className="form-row" onSubmit={submit}>
        <input type="password" placeholder="Current password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} required />
        <input type="password" placeholder="New password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required />
        <button>Update</button>
      </form>
      {message && <p className="message">{message}</p>}
    </section>
  );
}
