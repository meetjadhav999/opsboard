import { useState } from 'react';
import { Link } from 'react-router-dom';
import { api, message, useFetch } from '../api';

const SEVERITIES = ['critical', 'high', 'medium', 'low'];

export default function Dashboard() {
  const [filter, setFilter] = useState({ status: '', severity: '' });
  const [page, setPage] = useState(1);
  const [error, setError] = useState('');
  const query = new URLSearchParams({ page });
  Object.entries(filter).forEach(([key, value]) => value && query.set(key, value));
  const list = useFetch(`/incidents?${query}`);
  const stats = useFetch('/incidents/stats');
  const services = useFetch('/services');

  async function create(e) {
    e.preventDefault();
    const form = e.target;
    try {
      await api.post('/incidents', Object.fromEntries(new FormData(form)));
      form.reset(); setError(''); list.reload(); stats.reload();
    } catch (err) { setError(message(err)); }
  }

  const select = (key, options) => (
    <select aria-label={key} value={filter[key]} onChange={(e) => { setFilter({ ...filter, [key]: e.target.value }); setPage(1); }}>
      <option value="">Any {key}</option>
      {options.map((o) => <option key={o}>{o}</option>)}
    </select>
  );
  const average = stats.data?.averageResolutionMs;

  return (
    <>
      <h1>Incidents</h1>
      <p>
        {SEVERITIES.map((s) => <span key={s} className={`tag ${s}`}>{stats.data?.bySeverity.find((x) => x._id === s)?.count || 0} {s}</span>)}
        {average != null && <span>Average resolution: {Math.round(average / 60000)} min</span>}
      </p>
      <form onSubmit={create} className="row">
        <input name="title" placeholder="What is broken?" minLength="3" required />
        <select name="service" aria-label="service" required>
          <option value="">Service</option>
          {services.data?.map((s) => <option key={s._id} value={s._id}>{s.name}</option>)}
        </select>
        <select name="severity" aria-label="severity">{SEVERITIES.map((s) => <option key={s}>{s}</option>)}</select>
        <button>Report incident</button>
      </form>
      {error && <p className="error">{error}</p>}
      <div className="row">{select('status', ['open', 'investigating', 'resolved'])}{select('severity', SEVERITIES)}</div>
      {list.error && <p className="error">{list.error}</p>}
      {!list.data && !list.error && <p>Loading…</p>}
      {list.data?.items.length === 0 && <p>No incidents here. Report one using the form.</p>}
      {list.data?.items.map((i) => (
        <Link key={i._id} to={`/incidents/${i._id}`} className={`item ${i.severity}`}>
          <b>{i.title}</b><span>{i.service?.name}, {i.severity}, {i.status}</span>
        </Link>
      ))}
      <div className="row">
        <button disabled={page === 1} onClick={() => setPage(page - 1)}>Previous</button>
        <button disabled={!list.data || page * 10 >= list.data.total} onClick={() => setPage(page + 1)}>Next</button>
      </div>
    </>
  );
}
