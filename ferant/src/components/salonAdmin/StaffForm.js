import React, { useState } from 'react';
import '../../styles/StaffForm.css';

const StaffForm = ({ onSubmit }) => {
  const [formData, setFormData] = useState({ name: '', expertise: '' });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
    setFormData({ name: '', expertise: '' });
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        نام پرسنل:
        <input type="text" name="name" value={formData.name} onChange={handleChange} required />
      </label>
      <label>
        تخصص:
        <input type="text" name="expertise" value={formData.expertise} onChange={handleChange} required />
      </label>
      <button type="submit">افزودن</button>
    </form>
  );
};

export default StaffForm;
