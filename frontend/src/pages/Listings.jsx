// frontend/src/pages/Listings.jsx
import React, { useState, useEffect } from "react";
import PropertyCard from "../components/PropertyCard";
import SearchFilters from "../components/SearchFilters";
import { useProperties } from "../context/PropertyContext"; // ✅ use global context

const Listings = () => {
  //  Pull properties from the global PropertyContext
  const { properties, loading } = useProperties();

  // Local state for filtering/search
  const [filteredProperties, setFilteredProperties] = useState([]);

  //  When `properties` change (fetched from backend), sync filteredProperties
  useEffect(() => {
    setFilteredProperties(properties);
  }, [properties]);

  // 🔍 Handle search
  const handleSearch = (term) => {
    if (!term) {
      setFilteredProperties(properties);
      return;
    }

    const filtered = properties.filter(
      (property) =>
        property.title.toLowerCase().includes(term.toLowerCase()) ||
        property.location.toLowerCase().includes(term.toLowerCase()) ||
        property.type.toLowerCase().includes(term.toLowerCase())
    );
    setFilteredProperties(filtered);
  };

  // 🎯 Handle filter options (from SearchFilters component)
  const handleFilter = (filters) => {
    let filtered = [...properties];

    if (filters.type) {
      filtered = filtered.filter((p) => p.type === filters.type);
    }

    if (filters.minPrice) {
      filtered = filtered.filter((p) => p.price >= parseInt(filters.minPrice));
    }

    if (filters.maxPrice) {
      filtered = filtered.filter((p) => p.price <= parseInt(filters.maxPrice));
    }

    if (filters.bedrooms) {
      filtered = filtered.filter(
        (p) => p.bedrooms >= parseInt(filters.bedrooms)
      );
    }

    setFilteredProperties(filtered);
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold mb-2">Property Listings</h1>
        <p className="text-gray-600">
          Browse our collection of properties for sale or rent
        </p>
      </div>

      {/*  Search & Filters */}
      <SearchFilters onSearch={handleSearch} onFilter={handleFilter} />

      {/*  Loading State */}
      {loading ? (
        <p className="text-center text-gray-500">Loading properties...</p>
      ) : (
        <>
          {/* ✅ Results Summary */}
          <div className="flex justify-between items-center mb-6">
            <p className="text-gray-600">
              Showing {filteredProperties.length} of {properties.length}{" "}
              properties
            </p>
            <div className="flex items-center space-x-2">
              <span className="text-gray-600">Sort by:</span>
              <select className="border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option>Price: Low to High</option>
                <option>Price: High to Low</option>
                <option>Newest First</option>
                <option>Bedrooms</option>
              </select>
            </div>
          </div>

          {/*  Properties Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>

          {/* No results found */}
          {filteredProperties.length === 0 && (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">
                No properties found matching your criteria
              </p>
              <button
                onClick={() => setFilteredProperties(properties)}
                className="mt-4 text-blue-600 hover:text-blue-800"
              >
                Clear all filters
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Listings;
