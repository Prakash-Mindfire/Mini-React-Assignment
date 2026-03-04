/* eslint-disable @typescript-eslint/no-explicit-any */
import { render, screen, fireEvent } from '@testing-library/react';
import { CommentBox } from '@/features/comments/components/CommentBox';

// Mock translation
jest.mock('@/deps', () => ({
    ...jest.requireActual('@/deps'),
    useTranslation: () => ({
        t: (key: string, opts?: any) => {
            const map: Record<string, string> = {
                'comments.title': `Comments for ${opts?.flight ?? 'flight'}`,
                'comment.comment_placeholder': 'Write your comment in Markdown...',
                'comments.textbox_info': 'Supports Markdown: **bold**, _italic_, `code`, lists',
                'comments.add_comment': 'Add Comment',
            };
            return map[key] ?? key;
        },
    }),
}));

// Mock formatFlightDate
jest.mock('@/shared', () => ({
    ...jest.requireActual('@/shared'),
    formatFlightDate: (date: string) => date,
}));

// Mock CommentsContext
const mockAddComment = jest.fn();
jest.mock('@/features/comments/context/CommentsContext', () => ({
    useComments: () => ({
        addComment: mockAddComment,
        getComments: () => [],
        updateComment: jest.fn(),
        deleteComment: jest.fn(),
    }),
}));

const defaultProps = {
    flightIata: 'AI101',
    flightDate: '2026-02-10',
};

describe('CommentBox', () => {
    beforeEach(() => {
        mockAddComment.mockClear();
    });

    it('renders title with flight IATA', () => {
        render(<CommentBox {...defaultProps} />);
        expect(screen.getByText(/Comments for AI101/)).toBeInTheDocument();
    });

    it('renders flight date', () => {
        render(<CommentBox {...defaultProps} />);
        expect(screen.getByText(/2026-02-10/)).toBeInTheDocument();
    });

    it('renders textarea with placeholder', () => {
        render(<CommentBox {...defaultProps} />);
        const textarea = screen.getByRole('textbox');
        expect(textarea).toBeInTheDocument();
        expect(textarea).toHaveAttribute('placeholder', 'Write your comment in Markdown...');
    });

    it('renders markdown info text', () => {
        render(<CommentBox {...defaultProps} />);
        expect(screen.getByText(/Supports Markdown/)).toBeInTheDocument();
    });

    it('renders Add Comment button', () => {
        render(<CommentBox {...defaultProps} />);
        expect(screen.getByRole('button', { name: 'Add Comment' })).toBeInTheDocument();
    });

    it('updates textarea value on input', () => {
        render(<CommentBox {...defaultProps} />);
        const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;

        fireEvent.change(textarea, { target: { value: 'Hello comment' } });
        expect(textarea.value).toBe('Hello comment');
    });

    it('calls addComment with correct args when button is clicked', () => {
        render(<CommentBox {...defaultProps} />);
        const textarea = screen.getByRole('textbox');

        fireEvent.change(textarea, { target: { value: 'Test comment' } });
        fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }));

        expect(mockAddComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'Test comment');
    });

    it('clears textarea after adding a comment', () => {
        render(<CommentBox {...defaultProps} />);
        const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;

        fireEvent.change(textarea, { target: { value: 'Test comment' } });
        fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }));

        expect(textarea.value).toBe('');
    });

    it('does not call addComment when textarea is empty', () => {
        render(<CommentBox {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }));
        expect(mockAddComment).not.toHaveBeenCalled();
    });

    it('does not call addComment when textarea contains only whitespace', () => {
        render(<CommentBox {...defaultProps} />);
        const textarea = screen.getByRole('textbox');

        fireEvent.change(textarea, { target: { value: '   ' } });
        fireEvent.click(screen.getByRole('button', { name: 'Add Comment' }));

        expect(mockAddComment).not.toHaveBeenCalled();
    });
});
