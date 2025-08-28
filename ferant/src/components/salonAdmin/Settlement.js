import React from 'react';
import '../../styles/Settlement.css';

const Settlement = ({ balance, onSettle }) => {
  return (
    <div className="settlement-container">
      <h3>موجودی قابل برداشت: {balance} تومان</h3>
      <button onClick={onSettle}>تسویه حساب دستی</button>
    </div>
  );
};

export default Settlement;
