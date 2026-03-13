import { useTranslation } from 'react-i18next';
import { useEffect } from 'react';

export const LanguageToggle = () => {
    const { i18n } = useTranslation();

    // Load persisted language on mount
    useEffect(() => {
        const savedLang = localStorage.getItem('lang');
        if (savedLang && savedLang !== i18n.language) {
            i18n.changeLanguage(savedLang);
        }
    }, [i18n]);

    const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const lang = e.target.value;

        i18n.changeLanguage(lang);
        localStorage.setItem('lang', lang);
    };

    return (
        <select className="translation" value={i18n.language} onChange={handleChange}>
            <option value="en">English</option>
            <option value="fr">Français</option>
        </select>
    );
};
