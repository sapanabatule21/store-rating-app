import { useState, useEffect } from "react";
import API from "../api";

function StarRating({ storeId, onRatingUpdate }) {
  const [rating, setRating] = useState(0);
  const [hover, setHover] = useState(0);
  const [loading, setLoading] = useState(false);
  const [userRating, setUserRating] = useState(null);

  // Fetch user's existing rating
  useEffect(() => {
    const fetchUserRating = async () => {
      try {
        const res = await API.get(`/rating/user/${storeId}`);
        if (res.data.rating) {
          setUserRating(res.data.rating);
          setRating(res.data.rating);
        }
      } catch (err) {
        console.error("Error fetching user rating:", err);
      }
    };
    fetchUserRating();
  }, [storeId]);

  const handleRating = async (value) => {
    setLoading(true);
    try {
      const response = await API.post("/rating/submit", {
        store_id: storeId,
        rating: value
      });
      console.log("Rating response:", response.data);
      setRating(value);
      setUserRating(value);
      if (onRatingUpdate) onRatingUpdate(value);
      alert(response.data.message);
    } catch (err) {
      console.error("Rating error:", err);
      console.error("Error response:", err.response);
      alert(err.response?.data?.message || "Failed to submit rating");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          onClick={() => !loading && handleRating(star)}
          onMouseEnter={() => !loading && setHover(star)}
          onMouseLeave={() => !loading && setHover(0)}
          disabled={loading}
          className={`text-2xl focus:outline-none transition-colors ${
            (hover || rating) >= star
              ? "text-yellow-500"
              : "text-gray-300"
          } ${loading ? "opacity-50 cursor-not-allowed" : "cursor-pointer hover:scale-110"}`}
        >
          ★
        </button>
      ))}
      {loading && <span className="text-xs text-gray-400 ml-2">Saving...</span>}
      {userRating && !loading && (
        <span className="text-xs text-green-500 ml-2">✓ Rated</span>
      )}
    </div>
  );
}

export default StarRating;