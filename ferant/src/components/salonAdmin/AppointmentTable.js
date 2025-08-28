import React from 'react';
import '../../styles/AppointmentTable.css';

const AppointmentTable = ({ bookings }) => {
  return (
    <table>
      <thead>
        <tr>
          <th>ID</th>
          <th>مشتری</th>
          <th>خدمت</th>
          <th>تاریخ</th>
          <th>وضعیت</th>
        </tr>
      </thead>
      <tbody>
        {bookings.map((booking) => (
          <tr key={booking.id}>
            <td>{booking.id}</td>
            <td>{booking.customerName}</td>
            <td>{booking.serviceName}</td>
            <td>{new Date(booking.date).toLocaleString()}</td>
            <td>{booking.status}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
};

export default AppointmentTable;
