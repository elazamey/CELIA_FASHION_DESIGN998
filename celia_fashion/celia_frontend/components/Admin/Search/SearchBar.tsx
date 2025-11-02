import React, { useState, useEffect, useRef } from 'react';
import { Search, X, Mic, Camera, Loader2, TrendingUp, Clock, Star } from 'lucide-react';
import useSearch from '../../../hooks/useSearch';
import { SearchType } from '../../../types/search';
import { cn } from '../../../utils/cn';

interface SearchBarProps {
  className?: string;
  placeholder?: string;
  showFilters?: boolean;
  showSearchTypes?: boolean;
  autoFocus?: boolean;
  onSearch?: (query: string) => void;
  suggestionsLimit?: number;
}

const SearchBar: React.FC<SearchBarProps> = ({
  className,
  placeholder = 'ابحث في المنتجات والمقالات والمستخدمين...',
  showFilters = true,
  showSearchTypes = true,
  autoFocus = false,
  onSearch,
  suggestionsLimit = 10
}) => {
  const {
    query,
    searchType,
    suggestions,
    isLoadingSuggestions,
    recentSearches,
    getSuggestions,
    searchWithQuery
  } = useSearch({
    enableAutoSearch: false,
    enableURLSync: false
  });

  const [inputValue, setInputValue] = useState(query);
  const [isFocused, setIsFocused] = useState(false);
  const [showRecent, setShowRecent] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [voiceSearchSupported, setVoiceSearchSupported] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const searchInputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // التحقق من دعم البحث الصوتي
  useEffect(() => {
    setVoiceSearchSupported('webkitSpeechRecognition' in window || 'SpeechRecognition' in window);
  }, []);

  // تطبيق autoFocus
  useEffect(() => {
    if (autoFocus && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [autoFocus]);

  // تحديث القيمة عند تغيير query
  useEffect(() => {
    setInputValue(query);
  }, [query]);

  // إغلاق الاقتراحات عند النقر خارجها
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(event.target as Node)) {
        setShowSuggestions(false);
        setShowRecent(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // توليد الاقتراحات مع التأخير
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      if (inputValue.length >= 2) {
        getSuggestions(inputValue);
        setShowSuggestions(true);
      }
    }, 300);

    return () => clearTimeout(timeoutId);
  }, [inputValue, getSuggestions]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!inputValue.trim()) return;
    
    // تطبيق البحث
    setShowSuggestions(false);
    setShowRecent(false);
    
    if (onSearch) {
      onSearch(inputValue);
    } else {
      await searchWithQuery(inputValue);
    }
    
    // focus على حقل البحث
    searchInputRef.current?.focus();
  };

  const handleSuggestionClick = async (suggestion: string) => {
    setInputValue(suggestion);
    setShowSuggestions(false);
    
    if (onSearch) {
      onSearch(suggestion);
    } else {
      await searchWithQuery(suggestion);
    }
    
    searchInputRef.current?.focus();
  };

  const handleRecentSearchClick = async (recentQuery: string) => {
    setInputValue(recentQuery);
    setShowRecent(false);
    
    if (onSearch) {
      onSearch(recentQuery);
    } else {
      await searchWithQuery(recentQuery);
    }
  };

  const handleClearInput = () => {
    setInputValue('');
    setShowSuggestions(false);
    searchInputRef.current?.focus();
  };

  const handleVoiceSearch = () => {
    if (!voiceSearchSupported) return;
    
    const SpeechRecognition = (window as any).webkitSpeechRecognition || (window as any).SpeechRecognition;
    const recognition = new SpeechRecognition();
    
    recognition.lang = 'ar-SA'; // العربية السعودية
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    
    recognition.onstart = () => {
      setIsRecording(true);
    };
    
    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInputValue(transcript);
      setQuery(transcript);
      setIsRecording(false);
    };
    
    recognition.onerror = () => {
      setIsRecording(false);
      alert('حدث خطأ في البحث الصوتي');
    };
    
    recognition.onend = () => {
      setIsRecording(false);
    };
    
    recognition.start();
  };

  const handleSearchTypeChange = (type: SearchType) => {
    searchWithQuery(inputValue, type);
  };

  const searchTypes = [
    { value: SearchType.ALL, label: 'الكل', icon: '🔍' },
    { value: SearchType.PRODUCTS, label: 'المنتجات', icon: '👗' },
    { value: SearchType.ARTICLES, label: 'المقالات', icon: '📰' },
    { value: SearchType.USERS, label: 'المستخدمين', icon: '👥' }
  ];

  return (
    <div className={cn('w-full space-y-4', className)}>
      {/* شريط البحث الرئيسي */}
      <form onSubmit={handleSubmit} className="relative">
        <div className="relative flex items-center">
          {/* أيقونة البحث */}
          <div className="absolute left-3 flex items-center pointer-events-none">
            {isRecording ? (
              <Loader2 className="h-5 w-5 text-red-500 animate-spin" />
            ) : (
              <Search className="h-5 w-5 text-gray-400" />
            )}
          </div>

          {/* حقل البحث */}
          <input
            ref={searchInputRef}
            type="text"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onFocus={() => {
              setIsFocused(true);
              if (recentSearches.length > 0) {
                setShowRecent(true);
              }
            }}
            placeholder={placeholder}
            className={cn(
              'w-full pl-10 pr-16 py-3 text-right border border-gray-300 rounded-lg',
              'focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all',
              'placeholder-gray-500 bg-white',
              isFocused && 'shadow-md'
            )}
            dir="rtl"
          />

          {/* أزرار البحث */}
          <div className="absolute left-1 flex items-center space-x-1">
            {voiceSearchSupported && (
              <button
                type="button"
                onClick={handleVoiceSearch}
                className={cn(
                  'p-2 rounded-md transition-colors',
                  isRecording 
                    ? 'bg-red-100 text-red-600 hover:bg-red-200' 
                    : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
                )}
                title="بحث صوتي"
              >
                <Mic className="h-4 w-4" />
              </button>
            )}
            
            {inputValue && (
              <button
                type="button"
                onClick={handleClearInput}
                className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-md transition-colors"
                title="مسح النص"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* أنواع البحث */}
        {showSearchTypes && (
          <div className="flex flex-wrap gap-2 mt-3">
            {searchTypes.map((type) => (
              <button
                key={type.value}
                type="button"
                onClick={() => handleSearchTypeChange(type.value)}
                className={cn(
                  'flex items-center space-x-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors',
                  searchType === type.value
                    ? 'bg-blue-100 text-blue-700 border border-blue-200'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-200'
                )}
              >
                <span className="text-sm">{type.icon}</span>
                <span>{type.label}</span>
              </button>
            ))}
          </div>
        )}
      </form>

      {/* لوحة الاقتراحات والبحثات الحديثة */}
      {(showSuggestions || showRecent) && (
        <div 
          ref={suggestionsRef}
          className="relative bg-white border border-gray-200 rounded-lg shadow-lg max-h-96 overflow-y-auto"
        >
          {/* الاقتراحات */}
          {showSuggestions && suggestions.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-2 text-sm font-medium text-gray-500 border-b border-gray-100">
                {isLoadingSuggestions ? 'جاري التحميل...' : 'اقتراحات'}
              </div>
              {suggestions.slice(0, suggestionsLimit).map((suggestion, index) => (
                <button
                  key={index}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className="w-full px-4 py-3 text-right hover:bg-gray-50 transition-colors flex items-center space-x-3"
                >
                  <Search className="h-4 w-4 text-gray-400" />
                  <span className="text-gray-700">{suggestion}</span>
                </button>
              ))}
            </div>
          )}

          {/* البحثات الحديثة */}
          {showRecent && recentSearches.length > 0 && (
            <div className="py-2">
              <div className="px-4 py-2 text-sm font-medium text-gray-500 border-b border-gray-100 flex items-center space-x-2">
                <TrendingUp className="h-4 w-4" />
                <span>عمليات البحث الأخيرة</span>
              </div>
              {recentSearches.slice(0, 5).map((query, index) => (
                <button
                  key={index}
                  onClick={() => handleRecentSearchClick(query)}
                  className="w-full px-4 py-3 text-right hover:bg-gray-50 transition-colors flex items-center space-x-3"
                >
                  <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
                  <span className="text-gray-700">{query}</span>
                </button>
              ))}
            </div>
          )}

          {/* إحصائيات البحث */}
          {recentSearches.length > 0 && (
            <div className="py-2 border-t border-gray-100">
              <div className="px-4 py-2 text-sm text-gray-500 flex items-center space-x-2">
                <Clock className="h-4 w-4" />
                <span>عمليات البحث الأخيرة ({recentSearches.length})</span>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default SearchBar;