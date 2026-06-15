import { useEffect, useState } from "react";
import API from "../api";

function AdminStores() {
  const [stores, setStores] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingStore, setEditingStore] = useState(null);
  const [sortConfig, setSortConfig] = useState({ key: 'id', direction: 'DESC' });
  const [searchTerm, setSearchTerm] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    address: "",
    owner_id: ""
  });

  useEffect(() => {
    fetchStores();
    fetchUsers();
  }, [sortConfig]);

  const fetchStores = async () => {
    try {
      const res = await API.get(`/admin/stores?sortBy=${sortConfig.key}&sortOrder=${sortConfig.direction}`);
      setStores(res.data.data || res.data);
      setLoading(false);
    } catch (err) {
      console.log(err);
      setLoading(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await API.get("/admin/users");
      setUsers(res.data.data || res.data);
    } catch (err) {
      console.log(err);
    }
  };

  const handleSort = (key) => {
    let direction = 'ASC';
    if (sortConfig.key === key && sortConfig.direction === 'ASC') {
      direction = 'DESC';
    }
    setSortConfig({ key, direction });
  };

  const getSortIcon = (key) => {
    if (sortConfig.key !== key) return '↕️';
    return sortConfig.direction === 'ASC' ? '↑' : '↓';
  };

  const handleAddStore = async () => {
    if (!formData.name || !formData.email || !formData.address) {
      alert("Please fill all required fields");
      return;
    }
    try {
      await API.post("/admin/stores", formData);
      alert("Store added successfully!");
      setShowModal(false);
      resetForm();
      fetchStores();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to add store");
    }
  };

  const handleEditStore = async () => {
    console.log("=== EDIT STORE DEBUG ===");
    console.log("Editing store ID:", editingStore?.id);
    console.log("Form data:", formData);

    try {
      const response = await API.put(`/admin/stores/${editingStore.id}`, {
        name: formData.name,
        email: formData.email,
        address: formData.address,
        owner_id: formData.owner_id || null
      });
      console.log("Response:", response.data);
      alert("Store updated successfully!");
      setShowModal(false);
      setEditingStore(null);
      resetForm();
      fetchStores();
    } catch (err) {
      console.error("Error:", err);
      console.error("Error response:", err.response);
      console.error("Error response data:", err.response?.data);
      alert(err.response?.data?.message || "Failed to update store");
    }
  };

  const handleDeleteStore = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete "${name}"? This will also delete all ratings.`)) {
      try {
        await API.delete(`/admin/stores/${id}`);
        alert("Store deleted successfully!");
        fetchStores();
      } catch (err) {
        alert(err.response?.data?.message || "Failed to delete store");
      }
    }
  };

  const openEditModal = (store) => {
    setEditingStore(store);
    setFormData({
      name: store.name,
      email: store.email,
      address: store.address,
      owner_id: store.owner_id || ""
    });
    setShowModal(true);
  };

  const resetForm = () => {
    setFormData({
      name: "",
      email: "",
      address: "",
      owner_id: ""
    });
  };

  const filteredStores = stores.filter(store =>
    store.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    store.address?.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate stats - SAFE VERSION (No NaN)
  const totalStores = filteredStores.length;
  
  // Safe average rating calculation
  let totalRatingSum = 0;
  let storesWithRating = 0;
  filteredStores.forEach(store => {
    let rating = store.avg_rating || store.average_rating || 0;
    rating = parseFloat(rating);
    if (!isNaN(rating) && rating > 0) {
      totalRatingSum += rating;
      storesWithRating++;
    }
  });
  const avgRating = storesWithRating > 0 ? (totalRatingSum / storesWithRating).toFixed(1) : '0.0';
  
  // Total ratings count
  const totalRatings = filteredStores.reduce((acc, store) => {
    let ratings = store.total_ratings || 0;
    ratings = parseInt(ratings);
    return acc + (isNaN(ratings) ? 0 : ratings);
  }, 0);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-purple-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-t-4 border-b-4 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading stores...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 p-8">

      {/* Animated Header */}
      <div className="text-center mb-10 animate-fade-in">
        <div className="inline-block">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Manage Stores
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full mt-2"></div>
        </div>
        <p className="text-gray-500 mt-4">Add, edit, or remove stores from the platform</p>
      </div>

      {/* Stats Cards */}
      <div className="max-w-6xl mx-auto mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">

          {/* Total Stores Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-blue-100 rounded-full p-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <span className="text-3xl font-bold text-blue-600">{totalStores}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Total Stores</h3>
            <p className="text-sm text-gray-400 mt-2">Active stores listed</p>
          </div>

          {/* Average Rating Card - FIXED (No NaN) */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-green-100 rounded-full p-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                </svg>
              </div>
              <span className="text-3xl font-bold text-green-600">{avgRating}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Average Rating</h3>
            <p className="text-sm text-gray-400 mt-2">Across all stores</p>
          </div>

          {/* Total Ratings Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-purple-100 rounded-full p-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 8h10M7 12h4m1 8l-4-4H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-3l-4 4z" />
                </svg>
              </div>
              <span className="text-3xl font-bold text-purple-600">{totalRatings}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Total Ratings</h3>
            <p className="text-sm text-gray-400 mt-2">Reviews submitted</p>
          </div>

          {/* Active Stores Card */}
          <div className="bg-white rounded-2xl shadow-lg p-6 hover:shadow-xl transition-shadow duration-300">
            <div className="flex items-center justify-between mb-4">
              <div className="bg-orange-100 rounded-full p-3">
                <svg className="w-6 h-6 text-orange-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="text-3xl font-bold text-orange-600">{totalStores}</span>
            </div>
            <h3 className="text-gray-600 font-medium">Active Stores</h3>
            <p className="text-sm text-gray-400 mt-2">Currently active</p>
          </div>

        </div>
      </div>

      {/* Add Store Button and Search */}
      <div className="max-w-6xl mx-auto mb-6 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="relative w-full md:w-96">
          <input
            type="text"
            placeholder="🔍 Search by name, email, or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-4 py-3 pl-12 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 shadow-sm"
          />
          <svg className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <button
          onClick={() => {
            resetForm();
            setEditingStore(null);
            setShowModal(true);
          }}
          className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-3 rounded-xl flex items-center gap-2 transition shadow-md"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
          </svg>
          Add New Store
        </button>
      </div>

      {searchTerm && (
        <div className="max-w-6xl mx-auto mb-4">
          <p className="text-sm text-gray-500">Found {filteredStores.length} store(s)</p>
        </div>
      )}

      {/* Stores Table */}
      <div className="max-w-6xl mx-auto">
        <div className="bg-white rounded-2xl shadow-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th onClick={() => handleSort('id')} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:bg-gray-100 transition">
                    ID {getSortIcon('id')}
                  </th>
                  <th onClick={() => handleSort('name')} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:bg-gray-100 transition">
                    Store Name {getSortIcon('name')}
                  </th>
                  <th onClick={() => handleSort('email')} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:bg-gray-100 transition">
                    Email {getSortIcon('email')}
                  </th>
                  <th onClick={() => handleSort('address')} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:bg-gray-100 transition">
                    Address {getSortIcon('address')}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                    Owner
                  </th>
                  <th onClick={() => handleSort('avg_rating')} className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase cursor-pointer hover:bg-gray-100 transition">
                    Rating {getSortIcon('avg_rating')}
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-semibold text-gray-500 uppercase">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {filteredStores.map((store) => (
                  <tr key={store.id} className="hover:bg-gray-50 transition group">
                    <td className="px-6 py-4 text-sm text-gray-500">{store.id}</td>
                    <td className="px-6 py-4">
                      <span className="font-medium text-gray-800 group-hover:text-blue-600 transition">
                        {store.name}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-gray-600">{store.email}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{store.address}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">
                      {store.owner_name || <span className="text-gray-400">Not assigned</span>}
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-1">
                        <span className="text-yellow-500">⭐</span>
                        <span className="text-sm font-semibold">
                          {Number(store.avg_rating || store.average_rating || 0).toFixed(1)}
                        </span>
                        <span className="text-xs text-gray-400">({store.total_ratings || 0})</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="flex gap-3">
                        <button
                          onClick={() => openEditModal(store)}
                          className="text-blue-600 hover:text-blue-800 text-sm font-medium transition"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => handleDeleteStore(store.id, store.name)}
                          className="text-red-600 hover:text-red-800 text-sm font-medium transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredStores.length === 0 && (
            <div className="text-center py-16">
              <div className="text-6xl mb-4 opacity-30">🏪</div>
              <p className="text-gray-500">No stores found matching your search</p>
            </div>
          )}
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold text-gray-800">
                {editingStore ? "Edit Store" : "Add New Store"}
              </h2>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingStore(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600 text-2xl transition"
              >
                ×
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Name *</label>
                <input
                  type="text"
                  placeholder="Enter store name"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Email *</label>
                <input
                  type="email"
                  placeholder="store@example.com"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Store Address *</label>
                <input
                  type="text"
                  placeholder="Full address"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Assign Owner (Optional)</label>
                <select
                  value={formData.owner_id}
                  onChange={(e) => setFormData({ ...formData, owner_id: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  <option value="">Select Owner</option>
                  {users.map((user) => (
                    <option key={user.id} value={user.id}>
                      {user.name} ({user.email}) - {user.role}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={editingStore ? handleEditStore : handleAddStore}
                className="flex-1 bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 transition"
              >
                {editingStore ? "Update Store" : "Add Store"}
              </button>
              <button
                onClick={() => {
                  setShowModal(false);
                  setEditingStore(null);
                  resetForm();
                }}
                className="flex-1 bg-gray-200 text-gray-700 py-2 rounded-lg hover:bg-gray-300 transition"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
            transform: translateY(-20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
      `}</style>
    </div>
  );
}

export default AdminStores;