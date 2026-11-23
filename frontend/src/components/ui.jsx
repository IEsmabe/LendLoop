export function Button({ children, secondary = false, className = "", type = "button", ...props }) {
  return <button {...props} type={type}
    className={`btn${secondary ? " secondary" : ""}${className ? ` ${className}` : ""}`}>
    {children}
  </button>;
}

export function Alert({ type, children }) {
  return <div className={`alert ${type} show`} role={type === "error" ? "alert" : "status"}>{children}</div>;
}
