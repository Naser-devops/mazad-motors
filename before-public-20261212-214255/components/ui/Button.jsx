const variants = {
    primary: "bg-racing text-night",
    secondary: "bg-carbon text-white",
    outline: "border border-graphite text-white bg-transparent",
    danger: "bg-danger text-night"
}

function Button({
    children,
    variant = "primary",
    type = "button",
    disabled = false,
    onClick
}) {
    return (
        <button
            type={type}
            disabled={disabled}
            onClick={onClick}
            className={`
                px-6 py-3 rounded-lg font-semibold
                cursor-pointer transition-all duration-200
                enabled:hover:brightness-110
                enabled:active:scale-95
                focus-visible:outline-2
                focus-visible:outline-offset-4
                focus-visible:outline-racing
                disabled:opacity-50
                disabled:cursor-not-allowed
                ${variants[variant] || variants.primary}
            `}
        >
            {children}
        </button>
    )
}

export default Button