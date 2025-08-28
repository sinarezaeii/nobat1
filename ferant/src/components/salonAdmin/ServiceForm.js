import React, { useState } from 'react';
import '../../styles/ServiceForm.css';

const ServiceForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({ name: '', price: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ name: '', price: '' });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        نام خدمت:
        <input type="text" name="name" value={formData.name} onChange={handleChange} required />
      </label>
      <label>
        قیمت:
        <input type="number" name="price" value={formData.price} onChange={handleChange} required />
      </label>
      <button type="submit">افزودن</button>
    </form>
  );
};

export default ServiceForm;
