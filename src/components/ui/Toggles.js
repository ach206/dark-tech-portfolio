// A labelled row of toggle buttons, one pressed at a time: chart filters, units,
// a choice of examples. The caller decides what pressing each one does.
export const ToggleGroup = ({ label, className = "", children }) => (
	<div
		className={`ca-toggles ${className}`.trim()}
		role="group"
		aria-label={label}
	>
		{children}
	</div>
);

export const Toggle = ({ pressed, onClick, children }) => (
	<button type="button" aria-pressed={pressed} onClick={onClick}>
		{children}
	</button>
);
