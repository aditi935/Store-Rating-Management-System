import { Search, Star } from 'lucide-react';
import { useEffect, useState } from 'react';
import { api, queryString } from '../api';
import { Layout } from '../components/Layout';
import { PasswordPanel } from '../components/PasswordPanel';
import { SortableHeader } from '../components/SortableHeader';

type StoreRow = {
  id: string;
  name: string;
  address: string;
  rating: number;
  ratingCount: number;
  userRating: number | null;
};

export function UserPage() {
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [filters, setFilters] = useState({ name: '', address: '', sortBy: 'name', sortOrder: 'asc' });
  const [message, setMessage] = useState('');

  async function load() {
    setStores(await api<StoreRow[]>(`/stores${queryString(filters)}`));
  }

  useEffect(() => { load().catch((err) => setMessage(err.message)); }, [filters]);

  async function rate(storeId: string, value: number) {
    await api(`/ratings/${storeId}`, { method: 'PUT', body: JSON.stringify({ value }) });
    setMessage('Rating saved');
    load();
  }

  function sort(field: string) {
    setFilters((current) => ({
      ...current,
      sortBy: field,
      sortOrder: current.sortBy === field && current.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  }

  return (
    <Layout title="Stores">
      <PasswordPanel />
      <section className="panel">
        <h2>Search Stores</h2>
        <div className="filters">
          <label><Search size={18} /><input placeholder="Name" value={filters.name} onChange={(e) => setFilters({ ...filters, name: e.target.value })} /></label>
          <input placeholder="Address" value={filters.address} onChange={(e) => setFilters({ ...filters, address: e.target.value })} />
        </div>
      </section>
      {message && <p className="message">{message}</p>}
      <section className="panel table-panel">
        <table>
          <thead>
            <tr>
              <th><SortableHeader label="Store" field="name" sortBy={filters.sortBy} sortOrder={filters.sortOrder} onSort={sort} /></th>
              <th><SortableHeader label="Address" field="address" sortBy={filters.sortBy} sortOrder={filters.sortOrder} onSort={sort} /></th>
              <th>Overall</th>
              <th>Your Rating</th>
              <th>Submit</th>
            </tr>
          </thead>
          <tbody>
            {stores.map((store) => (
              <tr key={store.id}>
                <td>{store.name}</td>
                <td>{store.address}</td>
                <td>{store.rating} ({store.ratingCount})</td>
                <td>{store.userRating ?? '-'}</td>
                <td><RatingButtons value={store.userRating} onRate={(value) => rate(store.id, value)} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </Layout>
  );
}

function RatingButtons({ value, onRate }: { value: number | null; onRate: (value: number) => void }) {
  return (
    <div className="rating-buttons">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} className={value && star <= value ? 'active' : ''} onClick={() => onRate(star)} title={`${star} star`}>
          <Star size={16} fill="currentColor" />
        </button>
      ))}
    </div>
  );
}
