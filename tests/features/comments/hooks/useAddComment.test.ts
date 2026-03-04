import { renderHook, act } from '@testing-library/react';
import { useAddComment } from '@/features/comments/hooks/useAddComment';

const mockAddComment = jest.fn();

jest.mock('@/features/comments/context/CommentsContext', () => ({
    useComments: () => ({
        addComment: mockAddComment,
        getComments: () => [],
        updateComment: jest.fn(),
        deleteComment: jest.fn(),
    }),
}));

const IATA = 'AI101';
const DATE = '2026-02-10';

describe('useAddComment', () => {
    beforeEach(() => {
        mockAddComment.mockClear();
    });

    it('initializes with empty text', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));
        expect(result.current.text).toBe('');
    });

    it('updates text via setText', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.setText('Hello');
        });

        expect(result.current.text).toBe('Hello');
    });

    it('calls addComment with correct args on handleAdd', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.setText('My comment');
        });

        act(() => {
            result.current.handleAdd();
        });

        expect(mockAddComment).toHaveBeenCalledWith(IATA, DATE, 'My comment');
    });

    it('clears text after handleAdd', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.setText('My comment');
        });

        act(() => {
            result.current.handleAdd();
        });

        expect(result.current.text).toBe('');
    });

    it('does not call addComment when text is empty', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.handleAdd();
        });

        expect(mockAddComment).not.toHaveBeenCalled();
    });

    it('does not call addComment when text is only whitespace', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.setText('   ');
        });

        act(() => {
            result.current.handleAdd();
        });

        expect(mockAddComment).not.toHaveBeenCalled();
    });

    it('does not clear text when handleAdd is blocked by empty input', () => {
        const { result } = renderHook(() => useAddComment(IATA, DATE));

        act(() => {
            result.current.setText('   ');
        });

        act(() => {
            result.current.handleAdd();
        });

        expect(result.current.text).toBe('   ');
    });
});
