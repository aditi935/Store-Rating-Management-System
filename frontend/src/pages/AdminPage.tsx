import { Plus } from 'lucide-react';
import { FormEvent, useEffect, useState } from 'react';
import { api, queryString, Role } from '../api';
import { Layout } from '../components/Layout';
import { SortableHeader } from '../components/SortableHeader';

type StoreRow = { id: string; name: string; email: string; address: string; rating: number };
type UserRow = { id: string; name: string; email: string; address: string; role: Role; rating?: number };
type Dashboard = { totalUsers: number; totalStores: number; totalRatings: number };

export function AdminPage() {
  const [dashboard, setDashboard] = useState<Dashboard>({ totalUsers: 0, totalStores: 0, totalRatings: 0 });
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [selectedUser, setSelectedUser] = useState<UserRow | null>(null);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '', sortBy: 'name', sortOrder: 'asc' });
  const [newUser, setNewUser] = useState({ name: '', email: '', address: '', password: '', role: 'user' });
  const [newStore, setNewStore] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [message, setMessage] = useState('');

  async function load() {
    const qs = queryString(filters);
    const [dash, storeRows, userRows] = await Promise.all([
      api<Dashboard>('/users/dashboard'),
      api<StoreRow[]>(`/stores${qs}`),
      api<UserRow[]>(`/users${qs}`),
    ]);
    setDashboard(dash);
    setStores(storeRows);
    setUsers(userRows);
  }

  useEffect(() => { load().catch((err) => setMessage(err.message)); }, [filters]);

  function sort(field: string) {
    setFilters((current) => ({
      ...current,
      sortBy: field,
      sortOrder: current.sortBy === field && current.sortOrder === 'asc' ? 'desc' : 'asc',
    }));
  }

  async function createUser(event: FormEvent) {
    event.preventDefault();
    await api('/users', { method: 'POST', body: JSON.stringify(newUser) });
    setNewUser({ name: '', email: '', address: '', password: '', role: 'user' });
    setMessage('User added');
    load();
  }

  async function createStore(event: FormEvent) {
    event.preventDefault();
    await api('/stores', { method: 'POST', body: JSON.stringify({ ...newStore, ownerId: newStore.ownerId || undefined }) });
    setNewStore({ name: '', email: '', address: '', ownerId: '' });
    setMessage('Store added');
    load();
  }

  async function viewUser(id: string) {
    setSelectedUser(await api<UserRow>(`/users/${id}`));
  }

  return (
    <Layout title="Administrator Dashboard">
      <section className="stats">
        <div><span>{dashboard.totalUsers}</span>Users</div>
        <div><span>{dashboard.totalStores}</span>Stores</div>
        <div><span>{dashboard.totalRatings}</span>Ratings</div>
      </section>

      <section className="grid two">
        <div className="panel">
          <h2>Add User</h2>
          <form className="stack" onSubmit={createUser}>
            <input placeholder="Name" value={newUser.name} onChange={(e) => setNewUser({ ...newUser, name: e.target.value })} required minLength={20} maxLength={60} />
            <input type="email" placeholder="Email" value={newUser.email} onChange={(e) => setNewUser({ ...newUser, email: e.target.value })} required />
            <textarea placeholder="Address" value={newUser.address} onChange={(e) => setNewUser({ ...newUser, address: e.target.value })} required maxLength={400} />
            <input type="password" placeholder="Password" value={newUser.password} onChange={(e) => setNewUser({ ...newUser, password: e.target.value })} required />
            <select value={newUser.role} onChange={(e) => setNewUser({ ...newUser, role: e.target.value })}>
              <option value="user">Normal User</option>
              <option value="admin">Admin</option>
              <option value="owner">Store Owner</option>
            </select>
            <button><Plus size={18} /> Add User</button>
          </form>
        </div>
        <div className="panel">
          <h2>Add Store</h2>
          <form className="stack" onSubmit={createStore}>
            <input placeholder="Store name" value={newStore.name} onChange={(e) => setNewStore({ ...newStore, name: e.target.value })} required minLength={20} maxLength={60} />
            <input type="email" placeholder="Store email" value={newStore.email} onChange={(e) => setNewStore({ ...newStore, email: e.target.value })} required />
            <textarea placeholder="Address" value={newStore.address} onChange={(e) => setNewStore({ ...newStore, address: e.target.value })} required maxLength={400} />
            <select value={newStore.ownerId} onChange={(e) => setNewStore({ ...newStore, ownerId: e.target.value })}>
              <option value="">No owner</option>
              {users.filter((user) => user.role === 'owner').map((owner) => <option key={owner.id} value={owner.id}>{owner.name}</option>)}
            </select>
            <button><Plus size={18} /> Add Store</button>
          </form>
        </div>
      </section>

      <section className="panel">
        <h2>Filters</h2>
        <div className="filters">
          {['name', 'email', 'address'].map((field) => (
            <input key={field} placeholder={field} value={filters[field as keyof typeof filters]} onChange={(e) => setFilters({ ...filters, [field]: e.target.value })} />
          ))}
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
            <option value="">Any role</option>
            <option value="user">User</option>
            <option value="admin">Admin</option>
            <option value="owner">Owner</option>
          </select>
        </div>
      </section>

      {message && <p className="message">{message}</p>}
      {selectedUser && (
        <section className="panel detail-panel">
          <h2>User Details</h2>
          <div className="detail-grid">
            <span>Name</span><strong>{selectedUser.name}</strong>
            <span>Email</span><strong>{selectedUser.email}</strong>
            <span>Address</span><strong>{selectedUser.address}</strong>
            <span>Role</span><strong>{selectedUser.role}</strong>
            {selectedUser.rating !== undefined && <><span>Rating</span><strong>{selectedUser.rating}</strong></>}
          </div>
        </section>
      )}
      <DataTables stores={stores} users={users} sort={sort} sortBy={filters.sortBy} sortOrder={filters.sortOrder} onViewUser={viewUser} />
    </Layout>
  );
}

function DataTables({
  stores,
  users,
  sort,
  sortBy,
  sortOrder,
  onViewUser,
}: {
  stores: StoreRow[];
  users: UserRow[];
  sort: (field: string) => void;
  sortBy: string;
  sortOrder: string;
  onViewUser: (id: string) => void;
}) {
  return (
    <section className="grid two">
      <div className="panel table-panel">
        <h2>Stores</h2>
        <table><thead><tr>
          <th><SortableHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th><SortableHeader label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th><SortableHeader label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th>Rating</th>
        </tr></thead><tbody>{stores.map((store) => <tr key={store.id}><td>{store.name}</td><td>{store.email}</td><td>{store.address}</td><td>{store.rating}</td></tr>)}</tbody></table>
      </div>
      <div className="panel table-panel">
        <h2>Users</h2>
        <table><thead><tr>
          <th><SortableHeader label="Name" field="name" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th><SortableHeader label="Email" field="email" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th><SortableHeader label="Address" field="address" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th><SortableHeader label="Role" field="role" sortBy={sortBy} sortOrder={sortOrder} onSort={sort} /></th>
          <th>Rating</th>
          <th>Details</th>
        </tr></thead><tbody>{users.map((user) => <tr key={user.id}><td>{user.name}</td><td>{user.email}</td><td>{user.address}</td><td>{user.role}</td><td>{user.rating ?? '-'}</td><td><button className="small-button" onClick={() => onViewUser(user.id)}>View</button></td></tr>)}</tbody></table>
      </div>
    </section>
  );
}
