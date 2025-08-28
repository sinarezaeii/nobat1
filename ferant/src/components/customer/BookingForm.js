import React, { useState } from 'react';
import { createBooking } from '../../api/customer';
import '../../styles/BookingForm.css';
const BookingForm = ({ salonId, services, staff }) => {
  const [formData, setFormData] = useState({
    date: '',
    time: '',
    serviceId: '',
    staffId: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const startMin =
        parseInt(formData.time.split(':')[0]) * 60 +
        parseInt(formData.time.split(':')[1]);

      const bookingData = {
        salonId,
        serviceId: parseInt(formData.serviceId),
        staffId: parseInt(formData.staffId),
        date: formData.date,
        startMin,
      };

      await createBooking(bookingData);
      alert('رزرو با موفقیت انجام شد!');
    } catch (error) {
      alert('خطا در رزرو نوبت. لطفاً دوباره تلاش کنید.');
      console.error(error);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <label>
        تاریخ:
        <input type="date" name="date" value={formData.date} onChange={handleChange} required />
      </label>
      <label>
        زمان:
        <input type="time" name="time" value={formData.time} onChange={handleChange} required />
      </label>
      <label>
        خدمت:
        <select name="serviceId" value={formData.serviceId} onChange={handleChange} required>
          <option value="">انتخاب کنید</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>{service.name}</option>
          ))}
        </select>
      </label>
      <label>
        پرسنل:
        <select name="staffId" value={formData.staffId} onChange={handleChange} required>
          <option value="">انتخاب کنید</option>
          {staff.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>
      </label>
      <button type="submit">رزرو</button>
    </form>
  );
};

export default BookingForm;
