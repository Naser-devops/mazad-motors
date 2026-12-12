function Input({
    id,
    label,
    type = "text",
    placeholder,
    value,
    onChange,
    error = "",
    required = false
}) {
    return (
        <div className="flex flex-col gap-2 w-full">

            <label
                htmlFor={id}
                className="text-sm font-medium text-white"
            >
                {label}
            </label>

            <input
                id={id}
                name={id}
                type={type}
                placeholder={placeholder}
                value={value}
                onChange={onChange}
                required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? `${id}-error` : undefined}
                className={`
                    w-full bg-carbon text-white
                    px-4 py-3 rounded-lg border
                    placeholder:text-steel
                    outline-none transition-colors duration-200
                    ${error
                        ? "border-danger focus:border-danger"
                        : "border-graphite focus:border-racing"
                    }
                `}
            />

            {error && (
                <p id={`${id}-error`} className="text-danger text-sm">
                    {error}
                </p>
            )}

        </div>
    )
}

export default Input