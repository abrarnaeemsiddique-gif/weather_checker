import React, { useState } from 'react';
import axios from 'axios';

const Favorites = () => {
  const [city, setCity] = useState('');
  const [favorites, setFavorites] = useState([]);

  const handleAddFavorite = async () => {
    if (!city) return;

    try {
      // Send POST request to backend
      const response = await axios.post('http://localhost:5001/favorites', { city });

      if (response.data.success) {
        setFavorites([...favorites, city]); // Update UI only if backend succeeds
        setCity('');
      } else {
        alert(' Failed to save favorite');
      }
    } catch (err) {
      console.error('Error adding favorite:', err);
      alert(' Server error while adding favorite');
    }
  };

  return (
    <div>
      <h3>Add Favorite City</h3>

      <input
        value={city}
        onChange={(e) => setCity(e.target.value)}
        placeholder="Enter city name"
      />

      <button onClick={handleAddFavorite}>Add to Favorites</button>

      <h4>Favorites:</h4>
      <ul>
        {favorites.map((fav, idx) => (
          <li key={idx}>✔ {fav}</li>
        ))}
      </ul>
    </div>
  );
};

export default Favorites;
