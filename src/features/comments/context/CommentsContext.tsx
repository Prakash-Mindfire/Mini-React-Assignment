import { useToast } from '@/shared';
import type { CommentsContextType, CommentsStore, FlightComment } from '@/types';
import { createContext, useContext, useEffect, useState } from 'react';
import { FaRegCommentDots, FiEdit, FiTrash2, useTranslation } from '@/deps';

const CommentsContext = createContext<CommentsContextType | undefined>(undefined);

export const CommentsProvider = ({ children }: { children: React.ReactNode }) => {
    const { t } = useTranslation();

    const [store, setStore] = useState(() => {
        const saved = localStorage.getItem('comments_v2');
        try {
            return saved ? JSON.parse(saved) : {};
        } catch {
            return {};
        }
    });
    const { showToast } = useToast();

    useEffect(() => {
        localStorage.setItem('comments_v2', JSON.stringify(store));
    }, [store]);

    const keyOf = (iata: string, date: string) => `${iata}_${date}`;

    const getComments = (iata: string, date: string) => {
        const comments = store[keyOf(iata, date)];
        return Array.isArray(comments) ? comments : [];
    };

    const addComment = (iata: string, date: string, text: string, createdAt?: string, id?: string) => {
        const trimmedText = text.trim();
        if (!trimmedText) {
            showToast(t('comment.comment_cannot_empty'), 'error');
            return;
        }
        const key = keyOf(iata, date);

        const newComment: FlightComment = {
            id: id ?? crypto.randomUUID(),
            flightIata: iata,
            flightDate: date,
            text,
            createdAt: createdAt ?? new Date().toISOString(),
            history: [],
        };

        setStore((prev: CommentsStore) => ({
            ...prev,
            [key]: [...(prev[key] || []), newComment],
        }));

        showToast(
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FaRegCommentDots /> {t('comment.comment_added')}
            </span>,
        );
    };

    const updateComment = (iata: string, date: string, id: string, newText: string) => {
        const key = keyOf(iata, date);

        setStore((prev: CommentsStore) => ({
            ...prev,
            [key]: prev[key].map((c) =>
                c.id === id
                    ? {
                          ...c,
                          history: [...c.history, { text: c.text, updatedAt: new Date().toISOString() }],
                          text: newText,
                          updatedAt: new Date().toISOString(),
                      }
                    : c,
            ),
        }));

        showToast(
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiEdit />
                {t('comment.comment_updated')}
            </span>,
        );
    };

    const deleteComment = (iata: string, date: string, id: string) => {
        const key = keyOf(iata, date);

        setStore((prev: CommentsStore) => ({
            ...prev,
            [key]: prev[key].filter((c) => c.id !== id),
        }));

        showToast(
            <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <FiTrash2 /> {t('comment.comment_deleted')}
            </span>,
            'error',
        );
    };

    return (
        <CommentsContext.Provider value={{ getComments, addComment, updateComment, deleteComment }}>
            {children}
        </CommentsContext.Provider>
    );
};

// eslint-disable-next-line react-refresh/only-export-components
export const useComments = () => {
    const { t } = useTranslation();
    const ctx = useContext(CommentsContext);
    if (!ctx) throw new Error(t('comment.comment_provider_error'));
    return ctx;
};
