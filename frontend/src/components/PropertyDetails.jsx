// frontend/src/components/PropertyDetails.jsx
import React from "react";
import { Bed, Bath, Square, MapPin } from "lucide-react";
import { formatPrice } from "../utils/helpers";
import { useNavigate } from "react-router-dom";

const BACKEND_ORIGIN =
  process.env.REACT_APP_BACKEND_ORIGIN || "http://localhost:5000";

const PropertyDetails = ({ property }) => {
  const navigate = useNavigate();

  if (!property) {
    return (
      <div className="p-8">
        <p className="text-gray-600">Loading property...</p>
      </div>
    );
  }

  const {
    title,
    price,
    location,
    bedrooms,
    bathrooms,
    area,
    description,
    images,
  } = property;

  return (
    <div className="bg-white rounded-lg shadow-md p-6 max-w-4xl mx-auto">
      <div className="flex justify-between items-start mb-4">
        <h1 className="text-3xl font-bold">{title || "Untitled Property"}</h1>
        <span className="text-2xl font-bold text-blue-600">
          {formatPrice(price ?? 0)}
        </span>
      </div>

      {location && (
        <div className="flex items-center text-gray-600 mb-6">
          <MapPin className="h-5 w-5 mr-2" />
          <span>{location}</span>
        </div>
      )}

      <div className="flex space-x-6 mb-6">
        <div className="flex items-center">
          <Bed className="h-5 w-5 mr-2 text-gray-500" />
          <span>{bedrooms ?? 0} Bedrooms</span>
        </div>
        <div className="flex items-center">
          <Bath className="h-5 w-5 mr-2 text-gray-500" />
          <span>{bathrooms ?? 0} Bathrooms</span>
        </div>
        <div className="flex items-center">
          <Square className="h-5 w-5 mr-2 text-gray-500" />
          <span>{area ?? 0} sq ft</span>
        </div>
      </div>

      <div className="mb-6">
        <h3 className="text-xl font-semibold mb-3">Description</h3>
        <p className="text-gray-700">
          {description || "No description provided."}
        </p>
      </div>

      {/* Images */}
      {Array.isArray(images) && images.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={img}
              alt={`Property image ${idx + 1}`}
              className="w-full h-48 object-cover rounded"
              onError={(e) => {
                e.currentTarget.style.filter = "grayscale(1)";
              }}
            />
          ))}
        </div>
      ) : (
        <div className="text-gray-500 mb-6">No images available.</div>
      )}

      <div className="flex gap-3">
        <button
          onClick={() => navigate(-1)}
          className="px-4 py-2 bg-gray-100 rounded hover:bg-gray-200"
        >
          Back
        </button>
      </div>
    </div>
  );
};

export default PropertyDetails;
