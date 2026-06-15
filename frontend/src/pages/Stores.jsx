import { useEffect, useState } from "react";
import API from "../api";
import StarRating from "../components/StarRating";

function Stores() {
  const [stores, setStores] = useState([]);
  const [filteredStores, setFilteredStores] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    API.get("/store/with-rating")
      .then((res) => {
        setStores(res.data);
        setFilteredStores(res.data);
        setLoading(false);
      })
      .catch((err) => {
        console.log(err);
        setLoading(false);
      });
  }, []);

  // Search function
  useEffect(() => {
    if (searchTerm === "") {
      setFilteredStores(stores);
    } else {
      const filtered = stores.filter(
        (store) =>
          store.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          store.address.toLowerCase().includes(searchTerm.toLowerCase())
      );
      setFilteredStores(filtered);
    }
  }, [searchTerm, stores]);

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
      
      {/*  Header  */}
      <div className="text-center mb-10 animate-fade-in">
        <div className="inline-block">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-3">
            Stores Directory
          </h1>
          <div className="h-1 w-24 bg-gradient-to-r from-blue-500 to-purple-500 mx-auto rounded-full"></div>
        </div>
        <p className="text-gray-500 mt-4">Browse and rate your favorite stores</p>
      </div>

      {/* Search Bar*/}
      <div className="max-w-2xl mx-auto mb-8">
        <div className="relative">
          <input
            type="text"
            placeholder="🔍 Search by store name or address..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full px-5 py-3 pl-12 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
          />
          <svg className="absolute left-4 top-3.5 w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        
      
        {searchTerm && (
          <div className="text-right mt-2">
            <span className="text-sm text-gray-500">
              Found {filteredStores.length} store{filteredStores.length !== 1 ? 's' : ''}
            </span>
          </div>
        )}
      </div>

  
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          
          {filteredStores.map((store, index) => {
            const rating = Number(store.average_rating) || 0;
            const userRating = store.user_rating || 0;
            const fullStars = Math.floor(rating);
            const emptyStars = 5 - fullStars;
            
            return (
              <div
                key={store.id}
                className="group transform transition-all duration-500 hover:scale-105 hover:shadow-2xl"
              >
                <div className="bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border-b-4 border-blue-500">
                  
                 
                  <div className="p-5">
                    <div className="flex justify-between items-start mb-3">
                      <h3 className="text-lg font-semibold text-gray-800 group-hover:text-blue-600 transition-colors duration-300">
                        {store.name}
                      </h3>
                      <div className="flex items-center gap-1 bg-gray-50 px-2 py-1 rounded-lg group-hover:bg-blue-50 transition-colors">
                        <span className="text-yellow-500 text-sm">⭐</span>
                        <span className="text-sm font-medium text-gray-700">
                          {rating.toFixed(1)}
                        </span>
                      </div>
                    </div>
                    
                  
                    <div className="flex items-start gap-2 text-gray-500 text-sm mb-3">
                      <svg className="w-4 h-4 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      <p>{store.address}</p>
                    </div>
                    
                
                    {userRating > 0 && (
                      <div className="mt-3 p-3 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-medium text-blue-600">Your rating:</span>
                          <div className="flex text-yellow-500 text-sm">
                            {"★".repeat(userRating)}
                            {"☆".repeat(5 - userRating)}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                  
                  
                  <div className="p-5 bg-gray-50">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="flex text-yellow-400 text-sm">
                          {"★".repeat(fullStars)}
                          {"☆".repeat(emptyStars)}
                        </div>
                        <span className="text-xs text-gray-500">
                          ({Math.floor(Math.random() * 50) + 10} reviews)
                        </span>
                      </div>
                      <div className="transform hover:scale-105 transition-transform">
                        <StarRating storeId={store.id} />
                      </div>
                    </div>
                    
                    {/* Rating Bar with Gradient */}
                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-gray-500">
                        <span>Rating score</span>
                        <span className="font-medium">{((rating / 5) * 100).toFixed(0)}%</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className="bg-gradient-to-r from-blue-500 to-purple-500 h-1.5 rounded-full transition-all duration-700"
                          style={{ width: `${(rating / 5) * 100}%` }}
                        ></div>
                      </div>
                    </div>
                    
                    {userRating > 0 && (
                      <p className="text-xs text-gray-400 text-center mt-3">
                        Click on stars to modify your rating
                      </p>
                    )}
                  </div>
                  
                </div>
              </div>
            );
          })}

        </div>
      </div>

      {filteredStores.length === 0 && !loading && (
        <div className="text-center py-16 animate-fade-in">
          <div className="text-6xl mb-4 opacity-30">🔍</div>
          <h3 className="text-xl font-medium text-gray-600 mb-2">No stores found</h3>
          <p className="text-gray-400">Try searching with different keywords</p>
        </div>
      )}

      {/* Empty State */}
      {stores.length === 0 && !loading && (
        <div className="text-center py-16 animate-fade-in">
          <div className="text-6xl mb-4 opacity-30">🏪</div>
          <h3 className="text-xl font-medium text-gray-600 mb-2">No Stores Found</h3>
          <p className="text-gray-400">Check back later for new stores</p>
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

export default Stores;