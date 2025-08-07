import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Search,
  Heart,
  Phone,
  Home,
  Users,
  BarChart3,
  Shield,
  MapPin,
  Bed,
  Bath,
  Square,
} from "lucide-react";
import { useProperties } from "../context/PropertyContext";

const PropertyCard = ({ property }) => {
  const [isFavorite, setIsFavorite] = useState(false);

  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden hover:shadow-lg transition-shadow">
      <div className="relative">
        <img
          src={property.images?.[0]}
          alt={property.title}
          className="w-full h-48 object-cover"
        />
        <button
          onClick={() => setIsFavorite(!isFavorite)}
          className="absolute top-2 right-2 bg-white rounded-full p-2 shadow-md"
        >
          <Heart
            className={`h-5 w-5 ${
              isFavorite ? "text-red-500 fill-current" : "text-gray-500"
            }`}
          />
        </button>
      </div>

      <div className="p-4">
        <div className="flex justify-between items-start">
          <h3 className="text-lg font-semibold text-gray-900">
            {property.title}
          </h3>
          <span className="text-xl font-bold text-blue-600">
            ${property.price?.toLocaleString()}
          </span>
        </div>

        <div className="flex items-center text-gray-600 mt-2">
          <MapPin className="h-4 w-4 mr-1" />
          <span className="text-sm">{property.location}</span>
        </div>

        <div className="flex items-center justify-between mt-4 text-sm text-gray-600">
          <div className="flex items-center">
            <Bed className="h-4 w-4 mr-1" />
            <span>{property.bedrooms} bed</span>
          </div>
          <div className="flex items-center">
            <Bath className="h-4 w-4 mr-1" />
            <span>{property.bathrooms} bath</span>
          </div>
          <div className="flex items-center">
            <Square className="h-4 w-4 mr-1" />
            <span>{property.area} sqft</span>
          </div>
        </div>

        <Link
          to={`/property/${property._id}`}
          className="mt-4 inline-block w-full text-center bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 transition-colors"
        >
          View Details
        </Link>
      </div>
    </div>
  );
};

const HomePage = () => {
  const { properties, loading } = useProperties(); //  real MongoDB data
  const [searchTerm, setSearchTerm] = useState("");
  const [filteredProperties, setFilteredProperties] = useState([]);

  // filter properties based on search term
  // default state already: const [filteredProperties, setFilteredProperties] = useState([]);

  // When properties change, only set if array
  useEffect(() => {
    setFilteredProperties(Array.isArray(properties) ? properties : []);
  }, [properties]);

  const handleSearch = (e) => {
    e.preventDefault();
    const list = Array.isArray(properties) ? properties : [];
    if (!searchTerm) {
      setFilteredProperties(list);
      return;
    }

    const q = searchTerm.toLowerCase();
    const filtered = list.filter((property = {}) => {
      const title = (property.title || "").toString().toLowerCase();
      const location = (property.location || "").toString().toLowerCase();
      const type = (property.type || "").toString().toLowerCase();
      return title.includes(q) || location.includes(q) || type.includes(q);
    });

    setFilteredProperties(filtered);
  };

  if (loading) return <p className="text-center mt-10">Loading property...</p>;
  return (
    <div>
      {/* Hero Section */}
      <div
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-20"
        id="hero"
      >
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Find Your Dream Home
          </h1>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Discover the perfect property for you. Search thousands of listings
            with our advanced filters.
          </p>

          {/* Search Form */}
          <div className="max-w-2xl mx-auto bg-white rounded-lg shadow-lg p-2">
            <form onSubmit={handleSearch} className="flex">
              <input
                type="text"
                placeholder="Search by location, property type..."
                className="flex-grow px-4 py-3 text-gray-700 focus:outline-none rounded-l-lg"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              <button
                type="submit"
                className="bg-blue-600 text-white px-6 py-3 rounded-r-lg hover:bg-blue-700 transition-colors flex items-center"
              >
                <Search className="h-5 w-5 mr-2" />
                Search
              </button>
            </form>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            <Link
              to="/listings"
              className="bg-white text-blue-600 px-8 py-3 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Browse All Properties
            </Link>
            <Link
              to="/#features"
              className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              Learn More
            </Link>
          </div>
        </div>
      </div>

      {/* Featured Properties Section */}
      <div className="container mx-auto px-4 py-16" id="listings">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Featured Properties</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Discover our handpicked selection of premium properties
          </p>
        </div>

        {loading ? (
          <p className="text-center text-lg">Loading properties...</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredProperties.slice(0, 6).map((property) => (
              <PropertyCard key={property._id} property={property} />
            ))}
          </div>
        )}

        <div className="text-center mt-12">
          <Link
            to="/listings"
            className="inline-block bg-blue-600 text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-blue-700 transition-colors"
          >
            View All Properties
          </Link>
        </div>
      </div>

      {/* ✅ Rest of your sections (Features, Stats, Services, CTA) stay exactly the same */}
      {/* Features Section */}
      <div className="container mx-auto px-4 py-16" id="features">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">How It Works</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Our platform makes finding or listing properties simple and
            efficient.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="text-center p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-blue-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Search className="h-8 w-8 text-blue-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Search Properties</h3>
            <p className="text-gray-600">
              Browse thousands of listings with our powerful search and filter
              tools.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-green-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Heart className="h-8 w-8 text-green-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Save Favorites</h3>
            <p className="text-gray-600">
              Save properties you love and come back to them later.
            </p>
          </div>

          <div className="text-center p-6 bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow">
            <div className="bg-purple-100 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4">
              <Phone className="h-8 w-8 text-purple-600" />
            </div>
            <h3 className="text-xl font-semibold mb-2">Connect with Agents</h3>
            <p className="text-gray-600">
              Contact property owners or agents directly through our platform.
            </p>
          </div>
        </div>
      </div>

      {/* Stats Section */}
      <div className="bg-gray-100 py-16" id="stats">
        <div className="container mx-auto px-4">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold mb-4">Trusted by Thousands</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              Join our growing community of property buyers, sellers, and
              agents.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="text-center">
              <div className="text-4xl font-bold text-blue-600 mb-2">10K+</div>
              <div className="text-gray-600">Properties Listed</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-green-600 mb-2">5K+</div>
              <div className="text-gray-600">Happy Clients</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-purple-600 mb-2">
                500+
              </div>
              <div className="text-gray-600">Real Estate Agents</div>
            </div>
            <div className="text-center">
              <div className="text-4xl font-bold text-orange-600 mb-2">98%</div>
              <div className="text-gray-600">Customer Satisfaction</div>
            </div>
          </div>
        </div>
      </div>

      {/* Services Section */}
      <div className="container mx-auto px-4 py-16" id="services">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold mb-4">Our Services</h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            Comprehensive real estate solutions for all your property needs.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Home className="h-8 w-8 text-blue-600 mr-3" />
              <h3 className="text-xl font-semibold">Property Sales</h3>
            </div>
            <p className="text-gray-600">
              Find your perfect home or investment property with our extensive
              listings.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Users className="h-8 w-8 text-green-600 mr-3" />
              <h3 className="text-xl font-semibold">Rental Services</h3>
            </div>
            <p className="text-gray-600">
              Discover rental properties that match your lifestyle and budget.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <BarChart3 className="h-8 w-8 text-purple-600 mr-3" />
              <h3 className="text-xl font-semibold">Property Valuation</h3>
            </div>
            <p className="text-gray-600">
              Get accurate property valuations from our expert team.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Shield className="h-8 w-8 text-red-600 mr-3" />
              <h3 className="text-xl font-semibold">Legal Support</h3>
            </div>
            <p className="text-gray-600">
              Professional legal assistance for all your property transactions.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Search className="h-8 w-8 text-yellow-600 mr-3" />
              <h3 className="text-xl font-semibold">Market Analysis</h3>
            </div>
            <p className="text-gray-600">
              Stay informed with our comprehensive market trends and analysis.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center mb-4">
              <Heart className="h-8 w-8 text-pink-600 mr-3" />
              <h3 className="text-xl font-semibold">Property Management</h3>
            </div>
            <p className="text-gray-600">
              Professional property management services for landlords.
            </p>
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div
        className="bg-gradient-to-r from-blue-600 to-purple-600 text-white py-16"
        id="cta"
      >
        <div className="container mx-auto px-4 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-6">
            Ready to Find Your Dream Property?
          </h2>
          <p className="text-xl mb-8 max-w-2xl mx-auto">
            Join thousands of satisfied customers who found their perfect home
            with us.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              to="/listings"
              className="bg-white text-blue-600 px-8 py-3 rounded-full text-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Browse Properties
            </Link>
            <Link
              to="/add-property"
              className="bg-transparent border-2 border-white text-white px-8 py-3 rounded-full text-lg font-semibold hover:bg-white hover:text-blue-600 transition-colors"
            >
              List Your Property
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
