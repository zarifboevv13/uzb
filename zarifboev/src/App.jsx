// App.jsx
import { useState, useEffect, useRef } from 'react';
import './App.css';

const API_URL = 'https://itunes.apple.com/search';

function App() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedTrack, setSelectedTrack] = useState(null);
  
  // Ref for debounce timer
  const debounceTimerRef = useRef(null);

  // Debounced search function
  const searchMusic = async (searchTerm) => {
    if (!searchTerm.trim()) {
      setResults([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(
        `${API_URL}?term=${encodeURIComponent(searchTerm)}&entity=song&limit=20`
      );
      
      if (!response.ok) {
        throw new Error('Tarmoq xatosi yuz berdi');
      }
      
      const data = await response.json();
      
      if (data.results && data.results.length > 0) {
        setResults(data.results);
      } else {
        setResults([]);
        setError('Hech qanday musiqa topilmadi');
      }
    } catch (err) {
      setError(err.message);
      setResults([]);
    } finally {
      setLoading(false);
    }
  };

  // useEffect with debounce
  useEffect(() => {
    // Clear previous timer
    if (debounceTimerRef.current) {
      clearTimeout(debounceTimerRef.current);
    }

    // Set new timer (500ms debounce delay)
    debounceTimerRef.current = setTimeout(() => {
      searchMusic(query);
    }, 500);

    // Cleanup function
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }
    };
  }, [query]);

  const handleInputChange = (e) => {
    setQuery(e.target.value);
  };

  const handleTrackClick = (track) => {
    setSelectedTrack(track);
  };

  const closeModal = () => {
    setSelectedTrack(null);
  };

  const formatDuration = (milliseconds) => {
    if (!milliseconds) return 'Nomaʼlum';
    const minutes = Math.floor(milliseconds / 60000);
    const seconds = ((milliseconds % 60000) / 1000).toFixed(0);
    return `${minutes}:${seconds.padStart(2, '0')}`;
  };

  return (
    <div className="app">
      <header className="header">
        <h1>🎵 Musiqa Qidirish</h1>
        <p className="subtitle">iTunes API orqali qidiring</p>
      </header>

      <div className="search-container">
        <input
          type="text"
          value={query}
          onChange={handleInputChange}
          placeholder="Qo'shiq yoki ijrochi nomini kiriting..."
          className="search-input"
          autoFocus
        />
        {loading && (
          <div className="loading-spinner">
            <div className="spinner"></div>
          </div>
        )}
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      <div className="results-container">
        {results.length > 0 ? (
          <div className="results-grid">
            {results.map((track) => (
              <div
                key={track.trackId}
                className="track-card"
                onClick={() => handleTrackClick(track)}
              >
                {track.artworkUrl100 && (
                  <img
                    src={track.artworkUrl100.replace('100x100', '200x200')}
                    alt={track.trackName}
                    className="track-image"
                  />
                )}
                <div className="track-info">
                  <h3 className="track-name">{track.trackName}</h3>
                  <p className="artist-name">{track.artistName}</p>
                  <p className="album-name">{track.collectionName}</p>
                  <div className="track-details">
                    <span className="track-price">
                      {track.trackPrice ? `$${track.trackPrice}` : 'Bepul'}
                    </span>
                    <span className="track-duration">
                      {formatDuration(track.trackTimeMillis)}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          !loading && query && !error && (
            <div className="no-results">
              <p>🔍 Hech qanday natija topilmadi</p>
              <small>Boshqa so'zlar bilan qidirib ko'ring</small>
            </div>
          )
        )}
      </div>

      {!query && !loading && (
        <div className="welcome-message">
          <p>🎧 Qidirishni boshlash uchun yuqoriga yozing...</p>
          <div className="example-searches">
            <span>Masalan:</span>
            <button onClick={() => setQuery('Billie Eilish')}>Billie Eilish</button>
            <button onClick={() => setQuery('Imagine Dragons')}>Imagine Dragons</button>
            <button onClick={() => setQuery('Ed Sheeran')}>Ed Sheeran</button>
          </div>
        </div>
      )}

      {/* Modal for track details */}
      {selectedTrack && (
        <div className="modal-overlay" onClick={closeModal}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <button className="modal-close" onClick={closeModal}>×</button>
            <div className="modal-body">
              {selectedTrack.artworkUrl100 && (
                <img
                  src={selectedTrack.artworkUrl100.replace('100x100', '400x400')}
                  alt={selectedTrack.trackName}
                  className="modal-image"
                />
              )}
              <div className="modal-info">
                <h2>{selectedTrack.trackName}</h2>
                <h3>{selectedTrack.artistName}</h3>
                <p><strong>Albom:</strong> {selectedTrack.collectionName}</p>
                <p><strong>Janr:</strong> {selectedTrack.primaryGenreName}</p>
                <p><strong>Davomiyligi:</strong> {formatDuration(selectedTrack.trackTimeMillis)}</p>
                <p><strong>Chiqarilgan sana:</strong> {new Date(selectedTrack.releaseDate).toLocaleDateString()}</p>
                <p><strong>Narx:</strong> {selectedTrack.trackPrice ? `$${selectedTrack.trackPrice}` : 'Bepul'}</p>
                {selectedTrack.previewUrl && (
                  <div className="audio-preview">
                    <strong>Namuna tinglash:</strong>
                    <audio controls src={selectedTrack.previewUrl} className="audio-player">
                      Sizning brauzeringiz audio elementni qo'llab-quvvatlamaydi.
                    </audio>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;