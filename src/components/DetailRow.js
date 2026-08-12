function DetailRow({ label, children }) {
  return (
    <div className="row">
      <span>{label}</span>
      <strong>{children}</strong>
    </div>
  );
}

export default DetailRow;
