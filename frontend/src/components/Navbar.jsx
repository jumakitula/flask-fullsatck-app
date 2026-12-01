import { NavLink } from 'react-router-dom';

const links = [
  ['/', 'Dashboard'],
  ['/sentiment', 'Sentiment'],
  ['/image', 'Image'],
  ['/history', 'History'],
];

export default function Navbar() {
  return (
    <header className="nav">
      <span className="brand">Intelligent Dashboard</span>
      <nav>
        {links.map(([to, label]) => (
          <NavLink key={to} to={to} end={to === '/'}>{label}</NavLink>
        ))}
      </nav>
    </header>
  );
}
