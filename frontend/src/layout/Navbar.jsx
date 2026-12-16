import { Link } from "react-router";

const Navbar = () => {
  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3">
        <Link to="/" className="text-xl font-bold text-amber-600">
          Solar CRM
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium text-slate-700">
          <Link to="/" className="hover:text-amber-600">
            Home
          </Link>
        </div>
      </nav>
    </header>
  );
};

export default Navbar;
