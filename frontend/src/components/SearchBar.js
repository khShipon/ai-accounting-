import React, { useState, useRef, useEffect } from 'react';
import { Search, X, Clock, TrendingUp } from 'lucide-react';

const SearchBar = ({ onSearch, placeholder = "Search transactions, accounts, or amounts...", suggestions = [] }) => {
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState([]);
  const inputRef = useRef(null);
  const containerRef = useRef(null);

  // Sample suggestions
  const defaultSuggestions = [
    { type: 'account', text: 'Office Supplies', icon: '📦' },
    { type: 'account', text: 'Consulting Revenue', icon: '💼' },
    { type: 'amount', text: 'Amount > $1000', icon: '💰' },
    { type: 'date', text: 'This month', icon: '📅' },
    { type: 'category', text: 'Expenses', icon: '📊' },
    { type: 'category', text: 'Income', icon: '📈' }
  ];

  const allSuggestions = suggestions.length > 0 ? suggestions : defaultSuggestions;

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSearch = (searchQuery) => {
    if (searchQuery.trim()) {
      // Add to recent searches
      setRecentSearches(prev => {
        const newSearches = [searchQuery, ...prev.filter(s => s !== searchQuery)].slice(0, 5);
        return newSearches;
      });
      
      onSearch(searchQuery);
      setIsOpen(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleSearch(query);
  };

  const handleSuggestionClick = (suggestion) => {
    setQuery(suggestion.text);
    handleSearch(suggestion.text);
  };

  const handleRecentClick = (recent) => {
    setQuery(recent);
    handleSearch(recent);
  };

  const clearQuery = () => {
    setQuery('');
    inputRef.current?.focus();
  };

  const filteredSuggestions = allSuggestions.filter(suggestion =>
    suggestion.text.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div ref={containerRef} className="relative w-full max-w-2xl mx-auto">
      {/* Search Input */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onFocus={() => setIsOpen(true)}
            placeholder={placeholder}
            className="w-full pl-12 pr-12 py-4 glass-effect border border-white/20 rounded-2xl text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 focus:border-white/40 transition-all duration-300 backdrop-blur-xl"
          />
          {query && (
            <button
              type="button"
              onClick={clearQuery}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-white/60 hover:text-white transition-colors rounded-full hover:bg-white/20 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </form>

      {/* Search Dropdown */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-2 glass-effect border border-white/20 rounded-2xl backdrop-blur-xl shadow-2xl z-50 max-h-96 overflow-y-auto">
          {/* Recent Searches */}
          {recentSearches.length > 0 && (
            <div className="p-4 border-b border-white/20">
              <h3 className="text-sm font-bold text-white/80 mb-3 flex items-center">
                <Clock className="w-4 h-4 mr-2" />
                Recent Searches
              </h3>
              <div className="space-y-2">
                {recentSearches.map((recent, index) => (
                  <button
                    key={index}
                    onClick={() => handleRecentClick(recent)}
                    className="w-full text-left px-3 py-2 text-white/80 hover:bg-white/10 rounded-xl transition-colors flex items-center"
                  >
                    <Clock className="w-4 h-4 mr-3 text-white/40" />
                    {recent}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Suggestions */}
          {(query === '' || filteredSuggestions.length > 0) && (
            <div className="p-4">
              <h3 className="text-sm font-bold text-white/80 mb-3 flex items-center">
                <TrendingUp className="w-4 h-4 mr-2" />
                {query === '' ? 'Popular Searches' : 'Suggestions'}
              </h3>
              <div className="space-y-2">
                {(query === '' ? allSuggestions : filteredSuggestions).map((suggestion, index) => (
                  <button
                    key={index}
                    onClick={() => handleSuggestionClick(suggestion)}
                    className="w-full text-left px-3 py-2 text-white/80 hover:bg-white/10 rounded-xl transition-colors flex items-center group"
                  >
                    <span className="text-lg mr-3">{suggestion.icon}</span>
                    <div>
                      <div className="font-medium group-hover:text-white transition-colors">
                        {suggestion.text}
                      </div>
                      <div className="text-xs text-white/50 capitalize">
                        {suggestion.type}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* No Results */}
          {query !== '' && filteredSuggestions.length === 0 && (
            <div className="p-6 text-center">
              <div className="text-white/60 mb-2">No suggestions found</div>
              <button
                onClick={() => handleSearch(query)}
                className="text-sm text-blue-300 hover:text-blue-200 transition-colors"
              >
                Search for "{query}"
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;
