import { FaSatellite } from 'react-icons/fa';
import ThemeToggle from './ThemeToggle';

/**
 * Navbar — top sticky bar with brand, nav links, and theme toggle
 */
export default function Navbar({ theme, toggleTheme, activeSection, onNavClick }) {
  return (
    <nav className="navbar">
      {/* Brand */}
      <div className="navbar-brand">
        <FaSatellite size={22} />
        <span>SpaceDash</span>
      </div>

      {/* Navigation Links */}
      <ul className="navbar-links">
        {['dashboard', 'iss', 'news', 'charts'].map((section) => (
          <li key={section}>
            <a
              href={`#${section}`}
              className={activeSection === section ? 'active' : ''}
              onClick={(e) => {
                e.preventDefault();
                onNavClick(section);
                const element = document.getElementById(section);
                if (element) {
                  const offset = 80; // Navbar height + buffer
                  const bodyRect = document.body.getBoundingClientRect().top;
                  const elementRect = element.getBoundingClientRect().top;
                  const elementPosition = elementRect - bodyRect;
                  const offsetPosition = elementPosition - offset;

                  window.scrollTo({
                    top: offsetPosition,
                    behavior: 'smooth'
                  });
                }
              }}
            >
              {section === 'iss' ? 'ISS Tracker' : section.charAt(0).toUpperCase() + section.slice(1)}
            </a>
          </li>
        ))}
      </ul>

      {/* Theme Toggle */}
      <ThemeToggle theme={theme} toggleTheme={toggleTheme} />
    </nav>
  );
}
