const VARIANT_STYLES = {
  error: {
    container: "border-[#E35252]/30 bg-[#E35252]/8 text-[#B93535]",
    role: "alert",
  },
  success: {
    container: "border-emerald-200 bg-emerald-50 text-emerald-800",
    role: "status",
  },
  info: {
    container: "border-[#FC9E42]/45 bg-[#FC9E42]/10 text-amber-900",
    role: "status",
  },
};

const AuthAlert = ({ variant = "error", message, children }) => {
  if (!message && !children) return null;

  const styles = VARIANT_STYLES[variant] || VARIANT_STYLES.error;

  return (
    <div
      role={styles.role}
      className={`rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed ${styles.container}`}
    >
      {message && <p className="font-medium">{message}</p>}
      {children}
    </div>
  );
};

export default AuthAlert;
