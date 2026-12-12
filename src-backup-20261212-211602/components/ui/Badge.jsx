const variants = {
    live: 'bg-night text-success',
    sale: 'bg-night text-white',
    pending: 'bg-carbon text-warning',
    rejected: 'bg-carbon text-danger',
}

function Badge({ variant = 'sale', children }) {
    return (
        <span className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-md text-[11px] font-semibold tracking-wide ${variants[variant] || variants.sale}`}>
            {variant === 'live' && (
                <span aria-hidden="true" className="size-1.5 rounded-full bg-success" />
            )}
            {children}
        </span>
    )
}

export default Badge
