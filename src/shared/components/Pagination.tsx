import type { PaginationProps } from '@/types';
import { FiArrowLeft, FiArrowRight, useTranslation } from '@/deps';

const Pagination = ({ page, totalPages, onChange }: PaginationProps) => {
    const { t } = useTranslation();
    if (totalPages <= 1) return null;

    return (
        <div className="pagination">
            <button disabled={page === 1} onClick={() => onChange(page - 1)}>
                <FiArrowLeft style={{ verticalAlign: 'middle' }} /> {t('pagination.prev')}
            </button>

            <span className="paginate-count">{t('pagination.page_of', { page, totalPages })}</span>

            <button disabled={page === totalPages} onClick={() => onChange(page + 1)}>
                {t('pagination.next')} <FiArrowRight style={{ verticalAlign: 'middle' }} />
            </button>
        </div>
    );
};

export default Pagination;
