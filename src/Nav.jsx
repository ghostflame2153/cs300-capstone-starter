import { NavLink } from 'react-router';
export default function Nav() {
  return (
    <nav className="nav" aria-label="Main navigation">
      <ul>
        <li>
          <NavLink to="/" end>Main</NavLink>
        </li>
        <li>
          <NavLink to="/books">Books</NavLink>
        </li>
        <li>
          <NavLink to="/plan">Plan</NavLink>
        </li>
      </ul>
    </nav>
  );
}

//Recheck later that I dont want others. 