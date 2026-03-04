import { render, screen, fireEvent } from '@testing-library/react';
import { CommentItem } from '@/features/comments/components/CommentItem';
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

const baseComment: CommentItemProp['comment'] = {
    id: 'c1',
    text: 'Original comment',
    createdAt: '2026-02-10T08:00:00Z',
    history: [],
};

const defaultProps: CommentItemProp = {
    comment: baseComment,
    flightIata: 'AI101',
    flightDate: '2026-02-10',
};

describe('CommentItem', () => {
    beforeEach(() => {
        mockUpdateComment.mockClear();
        mockDeleteComment.mockClear();
        mockAddComment.mockClear();
        mockShowToast.mockClear();
    });

    it('renders comment text', () => {
        render(<CommentItem {...defaultProps} />);
        expect(screen.getByText('Original comment')).toBeInTheDocument();
    });

    it('renders createdAt date', () => {
        render(<CommentItem {...defaultProps} />);
        expect(screen.getByText(/Created:/)).toBeInTheDocument();
    });

    it('does not render Edited date when updatedAt is absent', () => {
        render(<CommentItem {...defaultProps} />);
        expect(screen.queryByText(/Edited:/)).not.toBeInTheDocument();
    });

    it('renders Edited date when updatedAt is present', () => {
        const props = {
            ...defaultProps,
            comment: { ...baseComment, updatedAt: '2026-02-11T09:00:00Z' },
        };
        render(<CommentItem {...props} />);
        expect(screen.getByText(/Edited:/)).toBeInTheDocument();
    });

    it('renders Edit and Delete buttons when not editing', () => {
        render(<CommentItem {...defaultProps} />);
        expect(screen.getByRole('button', { name: 'Edit comment' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Delete comment' })).toBeInTheDocument();
    });

    it('switches to edit mode when Edit is clicked', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        expect(screen.getByRole('textbox')).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Save' })).toBeInTheDocument();
        expect(screen.getByRole('button', { name: 'Cancel' })).toBeInTheDocument();
    });

    it('pre-fills textarea with current comment text in edit mode', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox') as HTMLTextAreaElement;
        expect(textarea.value).toBe('Original comment');
    });

    it('calls updateComment with new text on Save', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, { target: { value: 'Updated comment' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Updated comment');
    });

    it('exits edit mode after saving', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, { target: { value: 'Updated comment' } });
        fireEvent.click(screen.getByRole('button', { name: 'Save' }));

        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('cancels editing and restores original text', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, { target: { value: 'Changed text' } });
        fireEvent.click(screen.getByRole('button', { name: 'Cancel' }));

        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
        expect(screen.getByText('Original comment')).toBeInTheDocument();
    });

    it('exits edit mode on Escape key', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        fireEvent.keyDown(screen.getByRole('textbox'), { key: 'Escape' });
        expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    });

    it('saves on Ctrl+Enter', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, { target: { value: 'Ctrl saved' } });
        fireEvent.keyDown(textarea, { key: 'Enter', ctrlKey: true });

        expect(mockUpdateComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1', 'Ctrl saved');
    });

    it('disables Save button when textarea is empty', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Edit comment' }));

        const textarea = screen.getByRole('textbox');
        fireEvent.change(textarea, { target: { value: '' } });

        expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    });

    it('calls deleteComment when Delete is clicked', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Delete comment' }));

        expect(mockDeleteComment).toHaveBeenCalledWith('AI101', '2026-02-10', 'c1');
    });

    it('shows toast after delete', () => {
        render(<CommentItem {...defaultProps} />);
        fireEvent.click(screen.getByRole('button', { name: 'Delete comment' }));

        expect(mockShowToast).toHaveBeenCalled();
    });

    it('does not show edit history when history is empty', () => {
        render(<CommentItem {...defaultProps} />);
        expect(screen.queryByText('Edit History')).not.toBeInTheDocument();
    });

    it('shows edit history when history has entries', () => {
        const props = {
            ...defaultProps,
            comment: {
                ...baseComment,
                history: [{ text: 'Old text', updatedAt: '2026-02-09T08:00:00Z' }],
            },
        };
        render(<CommentItem {...props} />);

        expect(screen.getByText('Edit History')).toBeInTheDocument();
        expect(screen.getByText('Old text')).toBeInTheDocument();
    });
});
