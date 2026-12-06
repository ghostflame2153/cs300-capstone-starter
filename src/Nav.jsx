import { useState, useEffect } from 'react';
import { NavLink } from 'react-router';

export default function Nav() {
  const [darkMode, setDarkMode] = useState(() => {
    if (typeof window !== 'undefined' && typeof window.localStorage?.getItem === 'function') {
      return window.localStorage.getItem('darkMode') === 'true';
    }
    return false;
  });

  useEffect(() => {
    document.body.classList.toggle('dark-mode', darkMode);
    if (typeof window !== 'undefined' && typeof window.localStorage?.setItem === 'function') {
      window.localStorage.setItem('darkMode', String(darkMode));
    }
  }, [darkMode]);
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
        <li>
        <button type="button"
        className="theme-toggle-btn"
        aria-label={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        onClick={() => setDarkMode((prev) => !prev)}
      >
        <img
          src={`${import.meta.env.BASE_URL}${darkMode ? 'images/light_mode.png' : 'images/dark_mode.png'}`}
          alt={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        />
        </button>
        </li>
      </ul>
    </nav>
  );
}

//Recheck later that I dont want others. 