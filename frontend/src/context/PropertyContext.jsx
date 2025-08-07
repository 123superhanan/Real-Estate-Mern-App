// src/context/PropertyContext.jsx
import React, { createContext, useContext, useState, useEffect } from "react";
import { toast } from "react-toastify";
const PropertyContext = createContext();

export const PropertyProvider = ({ children }) => {
  const [properties, setProperties] = useState([]);
  const [loading, setLoading] = useState(true);

  // form state
  const [propertyData, setPropertyData] = useState({
    title: "",
    price: "",
    bedrooms: "",
    bathrooms: "",
    area: "",
    description: "",
    imagesFiles: null, // will hold FileList
  });

  // load properties on mount
  useEffect(() => {
    const fetchProperties = async () => {
      try {
        setLoading(true);
        const res = await fetch("http://localhost:5000/api/properties");
        const data = await res.json();
        if (!res.ok) throw new Error(data.message || "Failed to fetch");
        setProperties(data.properties || []);
      } catch (err) {
        console.error("Fetch properties error:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchProperties();
  }, []);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPropertyData((p) => ({ ...p, [name]: value }));
  };

  const handleFileChange = (e) => {
    // store FileList directly
    setPropertyData((p) => ({ ...p, imagesFiles: e.target.files }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");

      const formData = new FormData();
      formData.append("title", propertyData.title || "");
      formData.append("price", propertyData.price || "");
      formData.append("bedrooms", propertyData.bedrooms || "");
      formData.append("bathrooms", propertyData.bathrooms || "");
      formData.append("area", propertyData.area || "");
      formData.append("description", propertyData.description || "");

      // append images
      if (propertyData.imagesFiles && propertyData.imagesFiles.length) {
        for (let i = 0; i < propertyData.imagesFiles.length; i++) {
          formData.append("images", propertyData.imagesFiles[i]);
        }
      }

      const res = await fetch("http://localhost:5000/api/properties", {
        method: "POST",
        headers: {
          // do NOT set Content-Type here
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: formData,
      });

      const text = await res.text();
      let data;
      try {
        data = JSON.parse(text);
      } catch {
        throw new Error(`Server error: ${res.status} - ${text}`);
      }

      if (!res.ok)
        throw new Error(
          data.message || `Failed to create property (${res.status})`
        );

      // success — add to list and clear form
      setProperties((prev) => [data.property, ...prev]);
      setPropertyData({
        title: "",
        price: "",
        bedrooms: "",
        bathrooms: "",
        area: "",
        description: "",
        imagesFiles: null,
      });
      toast.success("Property created!");
    } catch (err) {
      console.error("Add property error:", err);
      toast.error("Add property error: " + err.message);
    }
  };

  return (
    <PropertyContext.Provider
      value={{
        properties,
        loading,
        propertyData,
        setPropertyData,
        handleChange,
        handleFileChange,
        handleSubmit,
      }}
    >
      {children}
    </PropertyContext.Provider>
  );
};

export const useProperties = () => useContext(PropertyContext);
export default PropertyContext;
