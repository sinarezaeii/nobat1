import React from 'react';
import { Link } from 'react-router-dom';

const SalonCard = ({ salon }) => {
  return (
    <div className="salon-card">
      <h3>{salon.name}</h3>
      <p>{salon.phone}</p>
      <Link to={`/salon/${salon.id}`}>مشاهده جزئیات</Link>
    </div>
  );
};

export default SalonCard;
