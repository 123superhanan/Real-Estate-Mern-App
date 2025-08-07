// frontend/src/pages/Property.jsx
import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import PropertyDetails from "../components/PropertyDetails";

const BACKEND_ORIGIN =
  process.env.REACT_APP_BACKEND_ORIGIN || "http://localhost:5000";

const Property = () => {
  const { id } = useParams(); // :id from URL
  const [property, setProperty] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (!id) {
      setErrorMsg("Invalid property id.");
      setLoading(false);
      return;
    }

    const fetchProperty = async () => {
      try {
        setLoading(true);
        setErrorMsg("");

        const res = await fetch(`${BACKEND_ORIGIN}/api/properties/${id}`);
        const text = await res.text(); // read raw text first to avoid JSON parse errors on non-json responses
        let data;
        try {
          data = text ? JSON.parse(text) : {};
        } catch (err) {
          console.error("Invalid JSON from server:", text);
          throw new Error(`Server returned invalid JSON (${res.status})`);
        }

        if (!res.ok) {
          // If server gave an error message, use it; otherwise fallback
          const msg =
            data?.message ||
            data?.error ||
            `Failed to fetch property (${res.status})`;
          throw new Error(msg);
        }

        // backend might return { success: true, property: { ... } } or the property directly
        const resolvedProperty = data?.property ?? data;
        if (
          !resolvedProperty ||
          (typeof resolvedProperty === "object" &&
            Object.keys(resolvedProperty).length === 0)
        ) {
          throw new Error("Property data is empty");
        }

        setProperty(resolvedProperty);
      } catch (err) {
        console.error("Error fetching property:", err);
        setErrorMsg(err.message || "Error fetching property");
        setProperty(null);
      } finally {
        setLoading(false);
      }
    };

    fetchProperty();
  }, [id]);

  if (loading) return <p className="text-center mt-10">Loading property...</p>;

  if (errorMsg) {
    return (
      <div className="text-center mt-10">
        <h2 className="text-2xl font-bold text-red-600">Property not found</h2>
        <p className="mt-2 text-sm text-gray-600">{errorMsg}</p>
        <Link to="/listings" className="text-blue-600 mt-4 inline-block">
          Back to listings
        </Link>
      </div>
    );
  }

  // property is expected to be the actual property object here
  // show a hero image (first image) if available
  const heroImage =
    Array.isArray(property.images) && property.images.length > 0
      ? property.images[0].startsWith("http")
        ? property.images[0]
        : `${BACKEND_ORIGIN}${property.images[0]}`
      : null;

  return (
    <div className="container mx-auto px-4 py-8">
      {heroImage ? (
        <img
          src={heroImage}
          alt={property.title || "Property image"}
          className="w-full h-80 object-cover rounded-lg mb-6"
        />
      ) : (
        <div className="w-full h-80 bg-gray-100 rounded-lg mb-6 flex items-center justify-center">
          <span className="text-gray-400">No image available</span>
        </div>
      )}

      {/* Pass property to your PropertyDetails component */}
      <PropertyDetails property={property} />
    </div>
  );
};

export default Property;
