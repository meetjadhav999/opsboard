import { useState } from 'react';
import { api, message, useFetch } from '../api';

export default function Services() {
  const { data, error, reload } = useFetch('/services');
  const [failure, setFailure] = useState('');
  const isAdmin = localStorage.getItem('role') === 'admin';

  async function run(action) {
    try { await action(); setFailure(''); reload(); }
    catch (err) { setFailure(message(err)); }
  }
  function add(e) {
    e.preventDefault();
    const form = e.target;
    run(async () => { await api.post('/services', Object.fromEntries(new FormData(form))); form.reset(); });
  }

  return (
    <>
      <h1>Services</h1>
      {isAdmin && (
        <form onSubmit={add} className="row">
          <input name="name" placeholder="Service name" minLength="2" required />
          <button>Add service</button>
        </form>
      )}
      {(failure || error) && <p className="error">{failure || error}</p>}
      {data?.map((s) => (
        <div key={s._id} className="item">
          <b>{s.name}</b>
          {isAdmin && <button onClick={() => run(() => api.delete(`/services/${s._id}`))}>Delete</button>}
        </div>
      ))}
    </>
  );
}
