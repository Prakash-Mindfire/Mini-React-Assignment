import { renderHook, act } from '@testing-library/react';
import { useCommentItem } from '@/features/comments/hooks/useCommentItem';
import type { CommentItemProp } from '@/types';

const mockUpdateComment = jest.fn();
const mockDeleteComment = jest.fn();
const mockAddComment = jest.fn();
const mockShowToast = jest.fn();

jest.mock('@/features/comments/context/CommentsContext', () => ({
    useComments: () => ({
        addComment: mockAddComment,
        updateComment: mockUpdateComment,
        deleteComment: mockDeleteComment,
        getComments: () => [],
    }),
}));

jest.mock('@/shared', () => ({
    ...jest.requireActual('@/shared'),
    useToast: () => ({ showToast: mockShowToast }),
}));

jest.mock('@/deps', () => ({
    ...jest.requireActual('@/deps'),
    useEffect: jest.requireActual('react').useEffect,
}));

const baseProps: CommentItemProp = {
    comment: {
        id: 'c1',
        text: 'Original text',
        createdAt: '2026-02-10T08:00:00Z',
        history: [],
    },
    flightIata: 'AI101',
    flightDate: '2026-02-10',
};

describe('useCommentItem', () => {
    beforeEach(() => {
        mockUpdateComment.mockClear();
        mockDeleteComment.mockClear();
        mockAddComment.mockClear();
        mockShowToast.mockClear();
    });

    it('initializes with editing=false', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));
        expect(result.current.editing).toBe(false);
    });

    it('initializes text with comment.text', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));
        expect(result.current.text).toBe('Original text');
    });

    it('setEditing toggles editing state', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setEditing(true));
        expect(result.current.editing).toBe(true);

        act(() => result.current.setEditing(false));
        expect(result.current.editing).toBe(false);
    });

    it('syncs text when comment.text changes', () => {
        const { result, rerender } = renderHook((props: CommentItemProp) => useCommentItem(props), {
            initialProps: baseProps,
        });

        rerender({ ...baseProps, comment: { ...baseProps.comment, text: 'New text' } });
        expect(result.current.text).toBe('New text');
    });

    it('handleSave calls updateComment with trimmed text', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setText('  Updated text  '));
        act(() => result.current.handleSave());

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Updated text');
    });

    it('handleSave sets editing to false after saving', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setEditing(true));
        act(() => result.current.setText('Updated text'));
        act(() => result.current.handleSave());

        expect(result.current.editing).toBe(false);
    });

    it('handleSave does not call updateComment when text is empty', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setText(''));
        act(() => result.current.handleSave());

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(mockShowToast).toHaveBeenCalledWith('Comment cannot be empty');
    });

    it('handleSave does not call updateComment when text is unchanged', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.handleSave());

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(result.current.editing).toBe(false);
    });

    it('handleDelete calls deleteComment with correct args', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.handleDelete());

        expect(mockDeleteComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1');
    });

    it('handleDelete shows toast with undo action', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.handleDelete());

        expect(mockShowToast).toHaveBeenCalledWith(
            'Comment deleted',
            'error',
            expect.objectContaining({
                id: 'delete-c1',
                action: expect.objectContaining({ label: 'Undo Delete' }),
            }),
        );
    });

    it('undo action calls addComment with original comment data', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.handleDelete());

        const toastOptions = mockShowToast.mock.calls[0][2];
        act(() => toastOptions.action.onClick());

        expect(mockAddComment).toHaveBeenCalledWith(
            'AI101',
            '2026-02-10',
            'Original text',
            '2026-02-10T08:00:00Z',
            'c1',
        );
    });

    it('handleKeyDown Escape resets text and exits editing', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setEditing(true));
        act(() => result.current.setText('Changed'));
        act(() =>
            result.current.handleKeyDown({
                key: 'Escape',
            } as React.KeyboardEvent<HTMLTextAreaElement>),
        );

        expect(result.current.editing).toBe(false);
        expect(result.current.text).toBe('Original text');
    });

    it('handleKeyDown Ctrl+Enter calls handleSave', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setText('Ctrl saved'));
        act(() =>
            result.current.handleKeyDown({
                key: 'Enter',
                ctrlKey: true,
            } as React.KeyboardEvent<HTMLTextAreaElement>),
        );

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Ctrl saved');
    });

    it('handleKeyDown Meta+Enter calls handleSave', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() => result.current.setText('Meta saved'));
        act(() =>
            result.current.handleKeyDown({
                key: 'Enter',
                metaKey: true,
            } as React.KeyboardEvent<HTMLTextAreaElement>),
        );

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Meta saved');
    });

    it('handleKeyDown other keys do nothing', () => {
        const { result } = renderHook(() => useCommentItem(baseProps));

        act(() =>
            result.current.handleKeyDown({
                key: 'Tab',
            } as React.KeyboardEvent<HTMLTextAreaElement>),
        );

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(result.current.editing).toBe(false);
    });
});
