import { NavLink, FiMoon, FiSun, useTranslation } from '@/deps';
import { useTheme } from '@/shared';
import siteLogo from '@/assets/images/flight.jpg';

export default function Header() {
    const { dark, toggle } = useTheme();

    const { t } = useTranslation();

    return (
        <header className="app-header">
            <span>
                <a href="https://react.dev" target="_blank">
                    <img src={siteLogo} className="logo" alt="sitelogo" />
                </a>
            </span>

            <nav className="nav-left">
                <NavLink to="/" end className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    {t('pages.dashboard')}
                </NavLink>

                <NavLink to="/favorites" className={({ isActive }) => (isActive ? 'nav-link active' : 'nav-link')}>
                    {t('pages.favorites')}
                </NavLink>
            </nav>

            <div className="nav-right">
                <button onClick={toggle}>
                    {dark ? (
                        <>
                            <FiMoon /> {t('theme.dark')}
                        </>
                    ) : (
                        <>
                            <FiSun /> {t('theme.light')}
                        </>
                    )}
                </button>
            </div>
        </header>
    );
}
