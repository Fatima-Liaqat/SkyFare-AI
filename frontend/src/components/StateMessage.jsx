export default function StateMessage({ type = "info", children }) {
  return <div className={`message message-${type}`}>{children}</div>;
}
