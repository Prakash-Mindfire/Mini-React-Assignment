import type { ThemeContextType } from '@/types';
import { createContext, useContext, useEffect, useState, useMemo, useCallback } from 'react';

const ThemeContext = createContext<ThemeContextType>({
    dark: false,
    toggle: () => {},
});

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
    const [dark, setDark] = useState(localStorage.getItem('theme') === 'dark');

    useEffect(() => {
        document.documentElement.dataset.theme = dark ? 'dark' : 'light';
        localStorage.setItem('theme', dark ? 'dark' : 'light');
    }, [dark]);

    const toggle = useCallback(() => {
        setDark((prev) => !prev);
    }, []);

    const value = useMemo(
        () => ({
            dark,
            toggle,
        }),
        [dark, toggle],
    );

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export const useTheme = () => useContext(ThemeContext);
