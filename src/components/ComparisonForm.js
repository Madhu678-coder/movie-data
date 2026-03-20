import React, { useState, useEffect } from 'react';
import { getHeroesWithMovies, getTownsByTerritory } from '../services/api';
import LoadingSpinner from './LoadingSpinner';
import './ComparisonForm.css';

const DAYS = ["DAY1","DAY2","DAY3","DAY4","WEEKEND","WEEK1","CLOSING"];

const ComparisonForm = ({ onCompare, loading }) => {
  const [heroes, setHeroes] = useState([]);
  const [territories, setTerritories] = useState({});
  const [selectedMovies, setSelectedMovies] = useState([]);
  const [selectedTerritory, setSelectedTerritory] = useState('all');
  const [selectedTowns, setSelectedTowns] = useState([]);
  const [townSearch, setTownSearch] = useState('');
  const [movieSearch, setMovieSearch] = useState('');
  const [dayCode, setDayCode] = useState('DAY1');
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    fetchInitialData();
  }, []);

  const fetchInitialData = async () => {
    setInitialLoading(true);
    const [heroesData, townsData] = await Promise.all([
      getHeroesWithMovies(),
      getTownsByTerritory()
    ]);
    setHeroes(heroesData);
    setTerritories(townsData);
    setInitialLoading(false);
  };

  const handleMovieToggle = (code) => {
    setSelectedMovies(prev =>
      prev.includes(code)
        ? prev.filter(m => m !== code)
        : [...prev, code]
    );
  };

  const getCurrentTowns = () => {
    if (selectedTerritory === 'all') return Object.values(territories).flat();
    return territories[selectedTerritory] || [];
  };

  const currentTowns = getCurrentTowns();

  const filteredTowns = currentTowns.filter(t =>
    t.toLowerCase().includes(townSearch.toLowerCase())
  );

  const handleSelectAllTowns = () => {
    const all = currentTowns.every(t => selectedTowns.includes(t));
    setSelectedTowns(all ? [] : currentTowns);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedMovies.length === 0) return alert("Select movies first");

    onCompare({
      movieCodes: selectedMovies,
      towns: selectedTowns.length ? selectedTowns : null,
      district: selectedTerritory !== 'all' ? selectedTerritory : null,
      dayCode
    });
  };

  if (initialLoading) return <LoadingSpinner message="Loading..." />;

  return (
    <div className="comparison-form-container">
      <form onSubmit={handleSubmit}>

        {/* MOVIES */}

        <div className="form-section">
          <h3>🎬 Select Movies</h3>

          <button
            type="button"
            className="select-all-towns-btn"
            onClick={() => {
              const allCodes = heroes.flatMap(h => h.movies.map(m => m.movieCode));
              const allSelected = allCodes.every(c => selectedMovies.includes(c));
              setSelectedMovies(allSelected ? [] : allCodes);
            }}
          >
            Select All Movies
          </button>

          <input
            className="town-search"
            placeholder="Search movie..."
            value={movieSearch}
            onChange={e => setMovieSearch(e.target.value)}
          />

          <div className="towns-container">
            <div className="checkbox-grid">
              {heroes
                .flatMap(h => h.movies)
                .filter(m => m.title.toLowerCase().includes(movieSearch.toLowerCase()))
                .map(movie => (
                  <label key={movie.movieCode} className="checkbox-label">
                    <input
                      type="checkbox"
                      checked={selectedMovies.includes(movie.movieCode)}
                      onChange={() => handleMovieToggle(movie.movieCode)}
                    />
                    {movie.title}
                  </label>
                ))}
            </div>
          </div>

          {selectedMovies.length > 0 && (
            <div className="selected-count">
              ✓ {selectedMovies.length} movie(s) selected
            </div>
          )}
        </div>

        {/* TERRITORY */}

        <div className="form-section">
          <h3>📍 Territory</h3>

          <div className="territory-buttons">
            <button
              type="button"
              className={`territory-btn ${selectedTerritory === 'all' ? 'active' : ''}`}
              onClick={() => setSelectedTerritory('all')}
            >
              All
            </button>

            {Object.keys(territories).map(key => (
              <button
                key={key}
                type="button"
                className={`territory-btn ${selectedTerritory === key ? 'active' : ''}`}
                onClick={() => setSelectedTerritory(key)}
              >
                {key.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* TOWNS */}

        <div className="form-section">
          <h3>🏙 Towns</h3>

          <button
            type="button"
            className="select-all-towns-btn"
            onClick={handleSelectAllTowns}
          >
            Select All Towns
          </button>

          <input
            className="town-search"
            placeholder="Search town..."
            value={townSearch}
            onChange={e => setTownSearch(e.target.value)}
          />

          <div className="towns-container">
            <div className="checkbox-grid">
              {filteredTowns.map(town => (
                <label key={town} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={selectedTowns.includes(town)}
                    onChange={() =>
                      setSelectedTowns(prev =>
                        prev.includes(town)
                          ? prev.filter(t => t !== town)
                          : [...prev, town]
                      )
                    }
                  />
                  {town}
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* DAY */}

        <div className="form-section">
          <h3>📅 Day</h3>

          <div className="day-buttons">
            {DAYS.map(day => (
              <button
                key={day}
                type="button"
                className={`day-btn ${dayCode === day ? 'active' : ''}`}
                onClick={() => setDayCode(day)}
              >
                {day.replace("DAY", "Day ")}
              </button>
            ))}
          </div>
        </div>

        {/* COMPARE */}

        <div className="compare-container">
          <button
            type="submit"
            className="compare-btn-big"
            disabled={loading}
          >
            {loading ? "Comparing..." : "Compare Movies"}
          </button>
        </div>

      </form>
    </div>
  );
};

export default ComparisonForm;
