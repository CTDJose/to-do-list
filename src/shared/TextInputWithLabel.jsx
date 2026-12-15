import { forwardRef } from "react";

const TextInputWithLabel = forwardRef(function TextInputWithLabel(
  {
    elementId,
    labelText,
    onChange,
    value,
    maxLength = 100,
    error = "",
    required = false,
  },
  ref
) {
  const errorId = `${elementId}-error`;

  return (
    <div>
      <label htmlFor={elementId}>
        {labelText}
        {required && " *"}
      </label>

      <input
        type="text"
        id={elementId}
        ref={ref}
        value={value}
        onChange={onChange}
        maxLength={maxLength}
        required={required}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? errorId : undefined}
      />

      {error && (
        <p id={errorId} role="alert" style={{ color: "red" }}>
          {error}
        </p>
      )}
    </div>
  );
});

export default TextInputWithLabel;
