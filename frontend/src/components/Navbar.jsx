import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";

function Navbar() {
  const navigate = useNavigate();
  const role = localStorage.getItem("role");

  const [open, setOpen] = useState(false);

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  return (
    <nav className="bg-white shadow-md border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          
          {/* Logo - Professional Version */}
          <div className="flex-shrink-0 flex items-center gap-2">
            {/* Store Icon */}
            <div className="bg-gradient-to-r from-blue-600 to-purple-600 p-1.5 rounded-lg">
              <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <Link to="/" className="text-xl font-bold text-gray-800 hover:text-blue-600 transition">
                Store<span className="text-blue-600">Rating</span>
              </Link>
              <p className="text-xs text-gray-400 -mt-1">Rate your favorite stores</p>
            </div>
          </div>

          {/* Desktop Menu */}
          <div className="hidden md:flex md:items-center md:space-x-6">
            
            <Link 
              to="/update-password" 
              className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
            >
              Update Password
            </Link>

            <Link 
              to="/stores" 
              className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
            >
              Stores
            </Link>

            {role === "OWNER" && (
              <Link 
                to="/owner-dashboard" 
                className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
              >
                Dashboard
              </Link>
            )}

            {role === "ADMIN" && (
              <>
                <Link 
                  to="/admin" 
                  className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
                >
                  Dashboard
                </Link>
                <Link 
                  to="/admin/users" 
                  className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
                >
                  Users
                </Link>
                <Link 
                  to="/admin/stores" 
                  className="text-gray-700 hover:text-blue-600 transition-colors duration-200 font-medium"
                >
                  Manage Stores
                </Link>
              </>
            )}

            <button
              onClick={logout}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md font-medium"
            >
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setOpen(!open)}
              className="text-gray-600 hover:text-gray-900 focus:outline-none"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                {open ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {open && (
        <div className="md:hidden bg-white border-t border-gray-100 py-3 px-4 shadow-lg">
          <div className="flex flex-col space-y-3">
            
            <Link 
              to="/update-password" 
              className="text-gray-700 hover:text-blue-600 py-2"
              onClick={() => setOpen(false)}
            >
              Update Password
            </Link>

            <Link 
              to="/stores" 
              className="text-gray-700 hover:text-blue-600 py-2"
              onClick={() => setOpen(false)}
            >
              Stores
            </Link>

            {role === "OWNER" && (
              <Link 
                to="/owner-dashboard" 
                className="text-gray-700 hover:text-blue-600 py-2"
                onClick={() => setOpen(false)}
              >
                Dashboard
              </Link>
            )}

            {role === "ADMIN" && (
              <>
                <Link 
                  to="/admin" 
                  className="text-gray-700 hover:text-blue-600 py-2"
                  onClick={() => setOpen(false)}
                >
                  Dashboard
                </Link>
                <Link 
                  to="/admin/users" 
                  className="text-gray-700 hover:text-blue-600 py-2"
                  onClick={() => setOpen(false)}
                >
                  Users
                </Link>
                <Link 
                  to="/admin/stores" 
                  className="text-gray-700 hover:text-blue-600 py-2"
                  onClick={() => setOpen(false)}
                >
                  Manage Stores
                </Link>
              </>
            )}

            <button
              onClick={() => {
                logout();
                setOpen(false);
              }}
              className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-lg text-left"
            >
              Logout
            </button>
          </div>
        </div>
      )}
    </nav>
  );
}

export default Navbar;