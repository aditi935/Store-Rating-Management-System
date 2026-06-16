import { useEffect, useState } from 'react';
import { api } from '../api';
import { Layout } from '../components/Layout';
import { PasswordPanel } from '../components/PasswordPanel';

type OwnerDashboard = {
  averageRating: number;
  store?: { name: string; address: string; ratingCount: number };
  ratings: Array<{ id: string; value: number; user: { name: string; email: string; address: string } }>;
};

export function OwnerPage() {
  const [dashboard, setDashboard] = useState<OwnerDashboard>({ averageRating: 0, ratings: [] });
  const [message, setMessage] = useState('');

  useEffect(() => {
    api<OwnerDashboard>('/stores/owner/dashboard').then(setDashboard).catch((err) => setMessage(err.message));
  }, []);

  return (
    <Layout title="Store Owner Dashboard">
      <PasswordPanel />
      <section className="stats">
        <div><span>{dashboard.averageRating}</span>Average Rating</div>
        <div><span>{dashboard.ratings.length}</span>Submitted Ratings</div>
      </section>
      {dashboard.store && (
        <section className="panel">
          <h2>{dashboard.store.name}</h2>
          <p className="muted">{dashboard.store.address}</p>
        </section>
      )}
      {message && <p className="message">{message}</p>}
      <section className="panel table-panel">
        <h2>Users Who Rated Your Store</h2>
        <table>
          <thead><tr><th>Name</th><th>Email</th><th>Address</th><th>Rating</th></tr></thead>
          <tbody>
            {dashboard.ratings.map((rating) => (
              <tr key={rating.id}>
                <td>{rating.user.name}</td>
                <td>{rating.user.email}</td>
                <td>{rating.user.address}</td>
                <td>{rating.value}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Layout>
  );
}
