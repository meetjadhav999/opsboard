import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { api, message, useFetch } from '../api';

const NEXT = { open: ['investigating'], investigating: ['resolved', 'open'], resolved: ['open'] };

export default function Incident() {
  const { id } = useParams();
  const { data, error, reload } = useFetch(`/incidents/${id}`);
  const [note, setNote] = useState('');
  const [failure, setFailure] = useState('');

  async function move(status) {
    if (!note.trim()) return setFailure('Add a note first');
    try {
      await api.patch(`/incidents/${id}/status`, { status, note });
      setNote(''); setFailure('');
    } catch (err) { setFailure(message(err)); }
    reload();
  }

  if (!data) return <p>{error || 'Loading…'}</p>;
  return (
    <>
      <h1>{data.title}</h1>
      <p>{data.service?.name}, {data.severity}, {data.status}. Owner: {data.owner?.name}</p>
      <textarea aria-label="note" value={note} maxLength="500" onChange={(e) => setNote(e.target.value)} placeholder="What happened or what did you try?" />
      <div className="row">{NEXT[data.status].map((s) => <button key={s} onClick={() => move(s)}>Mark as {s}</button>)}</div>
      {failure && <p className="error">{failure}</p>}
      <h2>Timeline</h2>
      <ol>
        {data.timeline.map((t) => (
          <li key={t._id}><b>{t.status}</b> by {t.author?.name}, {new Date(t.createdAt).toLocaleString()}<br />{t.note}</li>
        ))}
      </ol>
    </>
  );
}
