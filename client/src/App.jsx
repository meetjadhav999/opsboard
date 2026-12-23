import { Link, Navigate, Route, Routes } from 'react-router-dom';
import { logout } from './api';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Incident from './pages/Incident';
import Services from './pages/Services';
import Status from './pages/Status';

const Private = ({ children }) => (localStorage.getItem('token') ? children : <Navigate to="/login" />);

export default function App() {
  return (
    <>
      <nav>
        <strong>OpsBoard</strong>
        <Link to="/">Incidents</Link>
        <Link to="/services">Services</Link>
        <Link to="/status">Status page</Link>
        {localStorage.getItem('token') && <button onClick={logout}>Log out</button>}
      </nav>
      <main>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/status" element={<Status />} />
          <Route path="/" element={<Private><Dashboard /></Private>} />
          <Route path="/incidents/:id" element={<Private><Incident /></Private>} />
          <Route path="/services" element={<Private><Services /></Private>} />
          <Route path="*" element={<Navigate to="/" />} />
        </Routes>
      </main>
    </>
  );
}
