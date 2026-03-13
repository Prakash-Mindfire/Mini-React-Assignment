import type { CommentItemProp } from '@/types';
import { useCommentItem } from '../hooks';
import { useTranslation } from 'react-i18next';

export const CommentItem = (props: CommentItemProp) => {
    const { t } = useTranslation();
    const { comment } = props;

    const { editing, setEditing, text, setText, handleSave, handleDelete, handleKeyDown } = useCommentItem(props);

    return (
        <div className="comment-card">
            <div className="comment-meta">
                <small>
                    Created: {new Date(comment.createdAt).toLocaleString()}
                    {comment.updatedAt && (
                        <>
                            {' • '}
                            {t('comments.edited', {
                                date: new Date(comment.updatedAt).toLocaleString(),
                            })}
                        </>
                    )}
                </small>
            </div>

            <div className="comment-body">
                {editing ? (
                    <div className="edit-mode">
                        <textarea
                            rows={3}
                            value={text}
                            onChange={(e) => setText(e.target.value)}
                            onKeyDown={handleKeyDown}
                            autoFocus
                            className="comment-textarea"
                        />

                        <div className="edit-actions">
                            <button className="btn-primary" onClick={handleSave} disabled={!text.trim()}>
                                {t('comments.save')}
                            </button>

                            <button
                                className="btn-secondary"
                                onClick={() => {
                                    setEditing(false);
                                    setText(comment.text);
                                }}
                            >
                                {t('comments.cancel')}
                            </button>
                        </div>
                    </div>
                ) : (
                    <div className="markdown-content">{comment.text}</div>
                )}
            </div>

            {!editing && (
                <div className="comment-actions">
                    <button className="btn-info" onClick={() => setEditing(true)} aria-label="Edit comment">
                        {t('comments.edit')}
                    </button>

                    <button className="btn-danger" onClick={handleDelete} aria-label="Delete comment">
                        {t('comments.delete')}
                    </button>
                </div>
            )}

            {comment.history.length > 0 && (
                <details className="comment-history">
                    <summary>{t('comments.edit_history')}</summary>

                    {comment.history.map((h, i) => (
                        <div key={i} className="history-item">
                            <small>{new Date(h.updatedAt).toLocaleString()}</small>

                            <div>{h.text}</div>
                        </div>
                    ))}
                </details>
            )}
        </div>
    );
};
