import { render, screen, act, renderHook } from '@testing-library/react';
import { CommentsProvider, useComments } from '@/features/comments/context/CommentsContext';
import type { ReactNode } from 'react';

const mockShowToast = jest.fn();

jest.mock('@/shared', () => ({
    ...jest.requireActual('@/shared'),
    useToast: () => ({ showToast: mockShowToast }),
}));

jest.mock('@/deps', () => ({
    ...jest.requireActual('@/deps'),
    FaRegCommentDots: () => null,
    FiEdit: () => null,
    FiTrash2: () => null,
}));

const wrapper = ({ children }: { children: ReactNode }) => <CommentsProvider>{children}</CommentsProvider>;

const IATA = 'AI101';
const DATE = '2026-02-10';

describe('CommentsContext', () => {
    beforeEach(() => {
        localStorage.clear();
        mockShowToast.mockClear();
    });

    it('throws when useComments is used outside provider', () => {
        const consoleSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
        expect(() => renderHook(() => useComments())).toThrow('useComments must be used inside provider');
        consoleSpy.mockRestore();
    });

    it('returns empty array when no comments exist', () => {
        const { result } = renderHook(() => useComments(), { wrapper });
        expect(result.current.getComments(IATA, DATE)).toEqual([]);
    });

    it('adds a comment and returns it via getComments', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Hello world');
        });

        const comments = result.current.getComments(IATA, DATE);
        expect(comments).toHaveLength(1);
        expect(comments[0].text).toBe('Hello world');
        expect(comments[0].flightIata).toBe(IATA);
        expect(comments[0].flightDate).toBe(DATE);
    });

    it('does not add comment when text is empty', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, '   ');
        });

        expect(result.current.getComments(IATA, DATE)).toHaveLength(0);
        expect(mockShowToast).toHaveBeenCalledWith('Comment cannot be empty', 'error');
    });

    it('shows toast after adding a comment', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Test');
        });

        expect(mockShowToast).toHaveBeenCalled();
    });

    it('uses provided id and createdAt when given', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Fixed id', '2026-01-01T00:00:00Z', 'fixed-id');
        });

        const comment = result.current.getComments(IATA, DATE)[0];
        expect(comment.id).toBe('fixed-id');
        expect(comment.createdAt).toBe('2026-01-01T00:00:00Z');
    });

    it('updates a comment text and adds to history', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Original', undefined, 'c1');
        });

        act(() => {
            result.current.updateComment(IATA, DATE, 'c1', 'Updated');
        });

        const comment = result.current.getComments(IATA, DATE)[0];
        expect(comment.text).toBe('Updated');
        expect(comment.history).toHaveLength(1);
        expect(comment.history[0].text).toBe('Original');
        expect(comment.updatedAt).toBeDefined();
    });

    it('shows toast after updating a comment', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Original', undefined, 'c1');
        });

        mockShowToast.mockClear();

        act(() => {
            result.current.updateComment(IATA, DATE, 'c1', 'Updated');
        });

        expect(mockShowToast).toHaveBeenCalled();
    });

    it('deletes a comment by id', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'To delete', undefined, 'c1');
        });

        act(() => {
            result.current.deleteComment(IATA, DATE, 'c1');
        });

        expect(result.current.getComments(IATA, DATE)).toHaveLength(0);
    });

    it('shows toast after deleting a comment', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'To delete', undefined, 'c1');
        });

        mockShowToast.mockClear();

        act(() => {
            result.current.deleteComment(IATA, DATE, 'c1');
        });

        expect(mockShowToast).toHaveBeenCalled();
    });

    it('only deletes the targeted comment, leaving others intact', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Keep me', undefined, 'c1');
            result.current.addComment(IATA, DATE, 'Delete me', undefined, 'c2');
        });

        act(() => {
            result.current.deleteComment(IATA, DATE, 'c2');
        });

        const comments = result.current.getComments(IATA, DATE);
        expect(comments).toHaveLength(1);
        expect(comments[0].id).toBe('c1');
    });

    it('persists comments to localStorage', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment(IATA, DATE, 'Persisted');
        });

        const stored = JSON.parse(localStorage.getItem('comments_v2') ?? '{}');
        expect(Object.values(stored).flat()).toHaveLength(1);
    });

    it('loads comments from localStorage on mount', () => {
        const key = `${IATA}_${DATE}`;
        localStorage.setItem(
            'comments_v2',
            JSON.stringify({
                [key]: [
                    {
                        id: 'pre1',
                        flightIata: IATA,
                        flightDate: DATE,
                        text: 'Pre-loaded',
                        createdAt: '2026-01-01T00:00:00Z',
                        history: [],
                    },
                ],
            }),
        );

        const { result } = renderHook(() => useComments(), { wrapper });
        const comments = result.current.getComments(IATA, DATE);
        expect(comments).toHaveLength(1);
        expect(comments[0].text).toBe('Pre-loaded');
    });

    it('keeps comments for different flights separate', () => {
        const { result } = renderHook(() => useComments(), { wrapper });

        act(() => {
            result.current.addComment('AI101', '2026-02-10', 'Flight 1 comment');
            result.current.addComment('6E202', '2026-02-11', 'Flight 2 comment');
        });

        expect(result.current.getComments('AI101', '2026-02-10')).toHaveLength(1);
        expect(result.current.getComments('6E202', '2026-02-11')).toHaveLength(1);
        expect(result.current.getComments('AI101', '2026-02-10')[0].text).toBe('Flight 1 comment');
    });

    it('renders children inside provider', () => {
        render(
            <CommentsProvider>
                <div data-testid="child">child</div>
            </CommentsProvider>,
        );
        expect(screen.getByTestId('child')).toBeInTheDocument();
    });
});
