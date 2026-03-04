import { renderHook, act } from '@testing-library/react';
import { useEditComment } from '@/features/comments/hooks/useEditComment';
import type { CommentItemProp } from '@/types';

const mockUpdateComment = jest.fn();
const mockDeleteComment = jest.fn();

jest.mock('@/features/comments/context/CommentsContext', () => ({
    useComments: () => ({
        updateComment: mockUpdateComment,
        deleteComment: mockDeleteComment,
        addComment: jest.fn(),
        getComments: () => [],
    }),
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

describe('useEditComment', () => {
    beforeEach(() => {
        mockUpdateComment.mockClear();
        mockDeleteComment.mockClear();
    });

    it('initializes with editing=false', () => {
        const { result } = renderHook(() => useEditComment(baseProps));
        expect(result.current.editing).toBe(false);
    });

    it('initializes text with comment.text', () => {
        const { result } = renderHook(() => useEditComment(baseProps));
        expect(result.current.text).toBe('Original text');
    });

    it('setEditing updates editing state', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setEditing(true));
        expect(result.current.editing).toBe(true);
    });

    it('setText updates text state', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('New text'));
        expect(result.current.text).toBe('New text');
    });

    it('handleSave calls updateComment and returns true', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('Updated text'));

        let returnValue: boolean | undefined;
        act(() => {
            returnValue = result.current.handleSave();
        });

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Updated text');
        expect(returnValue).toBe(true);
    });

    it('handleSave sets editing to false after saving', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setEditing(true));
        act(() => result.current.setText('Updated text'));
        act(() => result.current.handleSave());

        expect(result.current.editing).toBe(false);
    });

    it('handleSave returns false and does not call updateComment when text is empty', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText(''));

        let returnValue: boolean | undefined;
        act(() => {
            returnValue = result.current.handleSave();
        });

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(returnValue).toBe(false);
    });

    it('handleSave returns false for whitespace-only text', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('   '));

        let returnValue: boolean | undefined;
        act(() => {
            returnValue = result.current.handleSave();
        });

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(returnValue).toBe(false);
    });

    it('handleSave returns true and exits editing when text is unchanged', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setEditing(true));

        let returnValue: boolean | undefined;
        act(() => {
            returnValue = result.current.handleSave();
        });

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(returnValue).toBe(true);
        expect(result.current.editing).toBe(false);
    });

    it('handleCancel resets text to original', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('Changed'));
        act(() => result.current.handleCancel());

        expect(result.current.text).toBe('Original text');
    });

    it('handleCancel sets editing to false', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setEditing(true));
        act(() => result.current.handleCancel());

        expect(result.current.editing).toBe(false);
    });

    it('handleDelete calls deleteComment with correct args', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.handleDelete());

        expect(mockDeleteComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1');
    });

    it('handleKeyDown Escape calls handleCancel', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setEditing(true));
        act(() => result.current.setText('Changed'));
        act(() => result.current.handleKeyDown({ key: 'Escape' } as React.KeyboardEvent));

        expect(result.current.editing).toBe(false);
        expect(result.current.text).toBe('Original text');
    });

    it('handleKeyDown Ctrl+Enter calls handleSave', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('Ctrl saved'));
        act(() => result.current.handleKeyDown({ key: 'Enter', ctrlKey: true } as React.KeyboardEvent));

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Ctrl saved');
    });

    it('handleKeyDown Meta+Enter calls handleSave', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.setText('Meta saved'));
        act(() => result.current.handleKeyDown({ key: 'Enter', metaKey: true } as React.KeyboardEvent));

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Meta saved');
    });

    it('handleKeyDown other keys do nothing', () => {
        const { result } = renderHook(() => useEditComment(baseProps));

        act(() => result.current.handleKeyDown({ key: 'Tab' } as React.KeyboardEvent));

        expect(mockUpdateComment).not.toHaveBeenCalled();
        expect(result.current.editing).toBe(false);
    });
});
