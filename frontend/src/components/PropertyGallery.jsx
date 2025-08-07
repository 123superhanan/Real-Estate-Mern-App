// frontend/src/components/PropertyGallery.jsx
import React, { useState } from 'react';

const PropertyGallery = ({ images }) => {
  const [currentImage, setCurrentImage] = useState(0);

  const goToPrevious = () => {
    setCurrentImage(prev => (prev === 0 ? images.length - 1 : prev - 1));
  };

  const goToNext = () => {
    setCurrentImage(prev => (prev === images.length - 1 ? 0 : prev + 1));
  };

  return (
    <div className="mb-6">
      <div className="relative">
        <img 
          src={images[currentImage]} 
          alt="Property" 
          className="w-full h-96 object-cover rounded-lg"
        />
        {images.length > 1 && (
          <>
            <button 
              className="absolute left-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-2"
              onClick={goToPrevious}
            >
              &#60;
            </button>
            <button 
              className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-white bg-opacity-70 rounded-full p-2"
              onClick={goToNext}
            >
              &#62;
            </button>
          </>
        )}
      </div>
      
      {images.length > 1 && (
        <div className="flex mt-2 space-x-2 overflow-x-auto">
          {images.map((image, index) => (
            <img 
              key={index}
              src={image} 
              alt={`Property ${index + 1}`}
              className={`w-20 h-20 object-cover rounded cursor-pointer ${currentImage === index ? 'border-2 border-blue-500' : ''}`}
              onClick={() => setCurrentImage(index)}
            />
          ))}
        </div>
      )}
    </div>
  );
};

export default PropertyGallery;