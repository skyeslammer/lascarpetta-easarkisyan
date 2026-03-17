interface SectionProps {
    id: string;
    className?: string;
    children: React.ReactNode;
}

export default function Section({ id, className, children }: SectionProps) {
    return <section className={className + " p-16"} id={id}>{children}</section>;
}