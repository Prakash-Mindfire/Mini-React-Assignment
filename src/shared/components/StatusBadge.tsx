export default function StatusBadge({ status }: Readonly<{ status: string }>) {
    return (
        <span className="status-badge" data-status={status}>
            {status}
        </span>
    );
}
