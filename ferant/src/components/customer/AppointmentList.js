import React from 'react';
import '../../styles/AppointmentList.css';

const AppointmentList = ({ appointments, onCancel }) => {
  if (appointments.length === 0) {
    return <p>نوبتی برای نمایش وجود ندارد.</p>;
  }

  return (
    <ul className="appointment-list">
      {appointments.map((app) => (
        <li key={app.id}>
          <p>خدمت: {app.serviceName}</p>
          <p>تاریخ: {new Date(app.date).toLocaleString('fa-IR')}</p>
          <p>وضعیت: {app.status}</p>
          {app.status === 'CONFIRMED' && (
            <button onClick={() => onCancel(app.id)}>لغو نوبت</button>
          )}
        </li>
      ))}
    </ul>
  );
};

export default AppointmentList;
