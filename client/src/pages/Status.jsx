import { useFetch } from '../api';

export default function Status() {
  const { data, error } = useFetch('/status');
  return (
    <>
      <h1>Service status</h1>
      {!data && <p>{error || 'Loading…'}</p>}
      {data?.map((s) => (
        <div key={s.name} className={`item ${s.healthy ? 'ok' : 'critical'}`}>
          <b>{s.name}</b><span>{s.healthy ? 'Working' : 'Has an active incident'}</span>
        </div>
      ))}
    </>
  );
}
