import { useComments } from '../context/CommentsContext';
import { CommentItem } from './CommentItem';

type Props = {
    flightIata: string;
    flightDate: string;
};

export const CommentsList = ({ flightIata, flightDate }: Props) => {
    const { getComments } = useComments();

    let comments;
    let hasError = false;

    try {
        comments = getComments(flightIata, flightDate);
    } catch (error) {
        console.error('Error loading comments:', error);
        hasError = true;
    }

    if (hasError) return <p>Error loading comments. Please try again.</p>;
    if (!comments || comments.length === 0) return <p>No comments yet.</p>;

    return (
        <div style={{ marginTop: 16 }}>
            {comments.map((comment) => (
                <CommentItem key={comment.id} comment={comment} flightIata={flightIata} flightDate={flightDate} />
            ))}
        </div>
    );
};
