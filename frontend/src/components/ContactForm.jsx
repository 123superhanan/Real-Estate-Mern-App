// frontend/src/components/ContactForm.jsx
import React, { useState } from 'react';
import { Phone, Mail } from 'lucide-react';

const ContactForm = ({ agent }) => {
  const [message, setMessage] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    alert(`Message sent to ${agent.name}!`);
    setMessage('');
  };

  return (
    <div className="bg-white rounded-lg shadow-md p-6">
      <h3 className="text-xl font-semibold mb-4">Contact Agent</h3>
      
      <div className="mb-4 p-4 bg-gray-50 rounded-md">
        <h4 className="font-medium">{agent.name}</h4>
        <div className="flex items-center mt-2">
          <Phone className="h-4 w-4 mr-2 text-gray-500" />
          <span className="text-sm">{agent.phone}</span>
        </div>
        <div className="flex items-center mt-1">
          <Mail className="h-4 w-4 mr-2 text-gray-500" />
          <span className="text-sm">{agent.email}</span>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <textarea
          className="w-full border border-gray-300 rounded-md p-3 focus:outline-none focus:ring-2 focus:ring-blue-500"
          rows="4"
          placeholder="Your message..."
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          required
        ></textarea>
        <button 
          type="submit"
          className="mt-3 w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700"
        >
          Send Message
        </button>
      </form>
    </div>
  );
};

export default ContactForm;