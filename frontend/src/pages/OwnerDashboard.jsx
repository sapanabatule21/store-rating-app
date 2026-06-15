import { useEffect, useState } from "react";
import API from "../api";
import { useNavigate } from "react-router-dom";

function OwnerDashboard() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const res = await API.get("/owner/dashboard");
        console.log("Dashboard Data:", res.data);
        setDashboardData(res.data);
        setLoading(false);
      } catch (err) {
        console.log("Error:", err);
        if (err.response?.status === 403) {
          alert("Access Denied. Owner access only.");
          navigate("/stores");
        }
        setLoading(false);
      }
    };

    fetchDashboard();
  }, [navigate]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  
  if (!dashboardData || !dashboardData.store) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center bg-white rounded-xl shadow-lg p-8 max-w-md">
          <div className="text-6xl mb-4">🏪</div>
          <h2 className="text-2xl font-bold text-gray-800 mb-2">No Store Assigned</h2>
          <p className="text-gray-500 mb-4">You don't have a store assigned yet.</p>
          <button
            onClick={() => navigate("/stores")}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
          >
            Browse Stores
          </button>
        </div>
      </div>
    );
  }

  const usersList = dashboardData.users || dashboardData.ratings || [];
  const averageRating = Number(dashboardData.averageRating) || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">
      
      
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Store Owner Dashboard
        </h1>
        <div className="h-0.5 w-16 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto mt-2"></div>
        <p className="text-gray-500 mt-2">Welcome back!</p>
      </div>

      
      <div className="max-w-4xl mx-auto mb-6">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 to-purple-600 px-6 py-4">
            <h2 className="text-xl font-bold text-white">Your Store</h2>
          </div>
          <div className="p-6">
            <h3 className="text-2xl font-bold text-gray-800">{dashboardData.store.name}</h3>
            <div className="flex items-center gap-2 mt-2 text-gray-500">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>{dashboardData.store.address}</span>
            </div>
            
            {/* Average Rating */}
            <div className="mt-6 p-4 bg-yellow-50 rounded-lg">
              <div className="flex items-center justify-between">
                <span className="text-gray-700 font-medium">Average Rating</span>
                <div className="flex items-center gap-2">
                  <span className="text-3xl font-bold text-yellow-600">
                    {averageRating.toFixed(1)}
                  </span>
                  <span className="text-yellow-500 text-2xl">⭐</span>
                </div>
              </div>
              <div className="mt-2 w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-yellow-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${(averageRating / 5) * 100}%` }}
                ></div>
              </div>
              <p className="text-xs text-gray-500 mt-2">out of 5 stars</p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="bg-gray-50 px-6 py-4 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold text-gray-800">
                Users Who Submitted Ratings
              </h3>
              <span className="bg-blue-100 text-blue-600 px-3 py-1 rounded-full text-sm">
                {usersList.length} Users
              </span>
            </div>
          </div>
          
          {usersList.length === 0 ? (
            <div className="p-8 text-center">
              <div className="text-5xl mb-3 opacity-50">📝</div>
              <p className="text-gray-500">No ratings submitted yet.</p>
              <p className="text-sm text-gray-400 mt-1">Be the first to get reviews!</p>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {usersList.map((user, index) => (
                <div key={index} className="px-6 py-4 hover:bg-gray-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-purple-500 rounded-full flex items-center justify-center text-white font-bold">
                        {user.name?.charAt(0).toUpperCase() || "U"}
                      </div>
                      <div>
                        <p className="font-medium text-gray-800">{user.name || "User"}</p>
                        <p className="text-xs text-gray-400">Customer</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-gray-100 px-3 py-1 rounded-lg">
                      <span className="text-yellow-500">⭐</span>
                      <span className="font-bold text-gray-700">{user.rating || 0}</span>
                      <span className="text-gray-400 text-sm">/5</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="max-w-4xl mx-auto mt-6 flex gap-4 justify-center">
        <button
          onClick={() => navigate("/stores")}
          className="px-5 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition shadow-md"
        >
          Browse Stores
        </button>
        <button
          onClick={() => {
            localStorage.clear();
            navigate("/");
          }}
          className="px-5 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
        >
          Logout
        </button>
      </div>
    </div>
  );
}

export default OwnerDashboard;