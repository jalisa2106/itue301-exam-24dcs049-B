import { useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { modules } from '../../lib/modules';
import { Button } from '../ui';

export default function NavBar() {
  const [open, setOpen] = useState(false);
  const { token, role, logout } = useAuth();
  const navigate = useNavigate();
  const links = modules.filter((m) => (token ? !m.guestOnly && m.roles?.includes(role) : m.guestOnly));
  return (
    <header>
      <div className="bar">
        <span className="brand">MediSlot</span>
        <button className="btn secondary menu" aria-expanded={open} onClick={() => setOpen(!open)}>Menu</button>
        <nav className={open ? 'open' : ''} onClick={() => setOpen(false)}>
          {links.map((m) => <NavLink key={m.path} to={m.path}><span aria-hidden="true">{m.icon} </span>{m.label}</NavLink>)}
          {token && <Button variant="secondary" onClick={() => { logout(); navigate('/'); }}>Log out</Button>}
        </nav>
      </div>
    </header>
  );
}
