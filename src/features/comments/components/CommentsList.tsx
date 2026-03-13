import type { CommentsListProps } from '@/types';
import { useComments } from '../context/CommentsContext';
import { CommentItem } from './CommentItem';
import { useTranslation } from 'react-i18next';

export const CommentsList = ({ flightIata, flightDate }: CommentsListProps) => {
    const { t } = useTranslation();
    const { getComments } = useComments();

    let comments;
    let hasError = false;

    try {
        comments = getComments(flightIata, flightDate);
    } catch (error) {
        console.error('Error loading comments:', error);
        hasError = true;
    }

    if (hasError) return <p>{t('comment.error_loading')}</p>;
    if (!comments || comments.length === 0) return <p>{t('comment.no_comments')}</p>;

    return (
        <div style={{ marginTop: 16 }}>
            {comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} flightIata={flightIata} flightDate={flightDate} />
            ))}
        </div>
    );
};
