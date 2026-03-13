import { FaRegCopyright, useTranslation } from '@/deps';

export default function Footer() {
    const { t } = useTranslation();
    return (
        <footer className="app-footer">
            <span>
                <FaRegCopyright /> {new Date().getFullYear()} {t('footer_text')}
            </span>
        </footer>
    );
}
