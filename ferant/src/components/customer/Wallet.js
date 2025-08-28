import React, { useState } from 'react';
import Modal from '../common/Modal';
import '../../styles/Wallet.css';

const Wallet = ({ balance, onWithdraw }) => {
  const [showModal, setShowModal] = useState(false);
  const [withdrawAmount, setWithdrawAmount] = useState('');
  const [cardNumber, setCardNumber] = useState('');

  const handleWithdrawSubmit = (e) => {
    e.preventDefault();
    if (parseFloat(withdrawAmount) > balance) {
      alert('موجودی کافی نیست.');
      return;
    }
    onWithdraw(parseFloat(withdrawAmount), cardNumber);
    setShowModal(false);
  };

  return (
    <div className="wallet-container">
      <h3>موجودی فعلی: {balance} تومان</h3>
      <button onClick={() => setShowModal(true)}>برداشت وجه</button>
      
      <Modal show={showModal} onClose={() => setShowModal(false)}>
        <h3>برداشت از کیف پول</h3>
        <form onSubmit={handleWithdrawSubmit}>
          <label>
            مبلغ:
            <input 
              type="number" 
              value={withdrawAmount} 
              onChange={(e) => setWithdrawAmount(e.target.value)} 
              required 
            />
          </label>
          <label>
            شماره کارت:
            <input 
              type="text" 
              value={cardNumber} 
              onChange={(e) => setCardNumber(e.target.value)} 
              required 
            />
          </label>
          <button type="submit">ثبت درخواست برداشت</button>
        </form>
      </Modal>
    </div>
  );
};

export default Wallet;
