"use client";
import React, { useState } from 'react';

const AstroDetailsReport = () => {
  const [formData, setFormData] = useState({
    day: '',
    month: '',
    year: '',
    hour: '',
    min: '',
    lat: '',
    lon: '',
    tzone: ''
  });
  
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  // API configuration - using astro_details endpoint
  const apiConfig = {
    api: 'astro_details',
    userId: '647863',
    apiKey: '30ed08712a6dfeb8908152a577139704efae7222',
    language: 'en'
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const validateForm = () => {
    const required = ['day', 'month', 'year', 'hour', 'min', 'lat', 'lon', 'tzone'];
    for (let field of required) {
      if (!formData[field] || formData[field].trim() === '') {
        setError(`Please fill in the ${field} field`);
        return false;
      }
    }
    
    // Basic validation for numeric fields
    if (isNaN(formData.day) || formData.day < 1 || formData.day > 31) {
      setError('Day must be between 1 and 31');
      return false;
    }
    
    if (isNaN(formData.month) || formData.month < 1 || formData.month > 12) {
      setError('Month must be between 1 and 12');
      return false;
    }
    
    if (isNaN(formData.year) || formData.year < 1900 || formData.year > 2100) {
      setError('Year must be between 1900 and 2100');
      return false;
    }
    
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setReport(null);

    if (!validateForm()) return;

    setLoading(true);

    try {
      const auth = "Basic " + btoa(apiConfig.userId + ":" + apiConfig.apiKey);
      
      const requestData = {
        day: parseInt(formData.day),
        month: parseInt(formData.month),
        year: parseInt(formData.year),
        hour: parseInt(formData.hour),
        min: parseInt(formData.min),
        lat: parseFloat(formData.lat),
        lon: parseFloat(formData.lon),
        tzone: parseFloat(formData.tzone),
      };

      const response = await fetch(`https://json.astrologyapi.com/v1/${apiConfig.api}`, {
        method: "POST",
        headers: {
          "authorization": auth,
          "Content-Type": 'application/json',
          "Accept-Language": apiConfig.language
        },
        body: JSON.stringify(requestData)
      });

      if (!response.ok) {
        throw new Error(`API request failed with status ${response.status}`);
      }

      const data = await response.json();
      setReport(data);
    } catch (err) {
      setError(err.message || 'Failed to fetch astrological details');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  // Helper function to format the astro details response
  const formatAstroDetails = (data) => {
    if (!data) return null;

    return (
      <div className="space-y-6">
        {/* Basic Planetary Positions */}
        {data.planets && (
          <div className="border-l-4 border-blue-500 pl-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-3">Planetary Positions</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {Object.entries(data.planets).map(([planet, details]) => (
                <div key={planet} className="bg-gray-50 p-3 rounded-lg">
                  <h4 className="font-medium text-gray-800 capitalize">{planet}</h4>
                  <p className="text-sm text-gray-600">
                    Sign: {details.sign} | 
                    Degree: {details.degree} | 
                    Nakshatra: {details.nakshatra}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Ascendant and Houses */}
        {data.ascendant && (
          <div className="border-l-4 border-green-500 pl-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-3">Ascendant & Houses</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700"><strong>Ascendant:</strong> {data.ascendant.sign} ({data.ascendant.signLord})</p>
              <p className="text-gray-700"><strong>Degree:</strong> {data.ascendant.degree}</p>
            </div>
          </div>
        )}

        {/* Nakshatra Details */}
        {data.nakshatra && (
          <div className="border-l-4 border-purple-500 pl-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-3">Nakshatra Details</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              <p className="text-gray-700"><strong>Birth Nakshatra:</strong> {data.nakshatra.name}</p>
              <p className="text-gray-700"><strong>Lord:</strong> {data.nakshatra.lord}</p>
              <p className="text-gray-700"><strong>Pada:</strong> {data.nakshatra.pada}</p>
            </div>
          </div>
        )}

        {/* Additional Astrological Data */}
        {data.additional && (
          <div className="border-l-4 border-yellow-500 pl-4">
            <h3 className="text-xl font-semibold text-gray-700 mb-3">Additional Details</h3>
            <div className="bg-gray-50 p-4 rounded-lg">
              {Object.entries(data.additional).map(([key, value]) => (
                <p key={key} className="text-gray-700">
                  <strong>{key.replace(/_/g, ' ').toUpperCase()}:</strong> {value}
                </p>
              ))}
            </div>
          </div>
        )}

        {/* Raw JSON Data for debugging */}
        <div className="border-l-4 border-gray-500 pl-4">
          <h3 className="text-xl font-semibold text-gray-700 mb-3">Raw Data</h3>
          <div className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-auto">
            <pre>{JSON.stringify(data, null, 2)}</pre>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 py-8 px-4">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-800 mb-2">
            Astrological Details Report
          </h1>
          <p className="text-gray-600">
            Get detailed astrological information including planetary positions, nakshatra, and ascendant details
          </p>
        </div>

        {/* Form Section */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Date Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Day *
                </label>
                <input
                  type="number"
                  name="day"
                  value={formData.day}
                  onChange={handleInputChange}
                  placeholder="DD"
                  min="1"
                  max="31"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Month *
                </label>
                <input
                  type="number"
                  name="month"
                  value={formData.month}
                  onChange={handleInputChange}
                  placeholder="MM"
                  min="1"
                  max="12"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Year *
                </label>
                <input
                  type="number"
                  name="year"
                  value={formData.year}
                  onChange={handleInputChange}
                  placeholder="YYYY"
                  min="1900"
                  max="2100"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Time Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Hour (24h) *
                </label>
                <input
                  type="number"
                  name="hour"
                  value={formData.hour}
                  onChange={handleInputChange}
                  placeholder="HH"
                  min="0"
                  max="23"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Minutes *
                </label>
                <input
                  type="number"
                  name="min"
                  value={formData.min}
                  onChange={handleInputChange}
                  placeholder="MM"
                  min="0"
                  max="59"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Timezone *
                </label>
                <input
                  type="number"
                  name="tzone"
                  value={formData.tzone}
                  onChange={handleInputChange}
                  placeholder="e.g., 5.5"
                  step="0.5"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              {/* Location Fields */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Latitude *
                </label>
                <input
                  type="number"
                  name="lat"
                  value={formData.lat}
                  onChange={handleInputChange}
                  placeholder="e.g., 19.132"
                  step="any"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Longitude *
                </label>
                <input
                  type="number"
                  name="lon"
                  value={formData.lon}
                  onChange={handleInputChange}
                  placeholder="e.g., 72.342"
                  step="any"
                  required
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-center">
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-medium rounded-lg hover:from-blue-700 hover:to-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed transition duration-200"
              >
                {loading ? (
                  <span className="flex items-center justify-center">
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    Generating Astro Details...
                  </span>
                ) : (
                  'Get Astrological Details'
                )}
              </button>
            </div>
          </form>

          {/* Error Message */}
          {error && (
            <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-md">
              <div className="flex items-center">
                <svg className="w-5 h-5 text-red-400 mr-2" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <span className="text-red-800 font-medium">Error: {error}</span>
              </div>
            </div>
          )}
        </div>

        {/* Report Display */}
        {report && (
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
              Your Astrological Details
            </h2>
            {formatAstroDetails(report)}
          </div>
        )}
      </div>
    </div>
  );
};

export default AstroDetailsReport;