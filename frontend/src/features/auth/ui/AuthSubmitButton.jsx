const AuthSubmitButton = ({ loading = false, loadingLabel, children }) => {
  return (
    <button
      type="submit"
      disabled={loading}
      className="solar-gradient-bg flex h-11 w-full cursor-pointer items-center justify-center gap-2 rounded-lg px-4 text-sm font-semibold text-white shadow-[0_6px_18px_-4px_rgba(236,95,74,0.45)] transition duration-150 focus:outline-none focus:ring-2 focus:ring-[#FB7B52] focus:ring-offset-2 active:scale-[0.995] disabled:cursor-not-allowed disabled:opacity-70"
    >
      {loading && (
        <svg
          className="h-4 w-4 animate-spin text-white"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          />
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4a4 4 0 00-4 4H4z"
          />
        </svg>
      )}
      <span>{loading ? loadingLabel || "Please wait..." : children}</span>
    </button>
  );
};

export default AuthSubmitButton;
