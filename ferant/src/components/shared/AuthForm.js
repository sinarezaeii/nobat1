import React, { useState } from 'react';
import Button from '../common/Button';
import '../../styles/AuthForm.css';

const AuthForm = ({ step, phone, setPhone, onPhoneSubmit, onOtpSubmit }) => {
  const [otp, setOtp] = useState('');

  if (step === 'phone') {
    return (
      <form onSubmit={onPhoneSubmit}>
        <input
          type="tel"
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="شماره موبایل"
          required
        />
        <Button type="submit">دریافت کد</Button>
      </form>
    );
  }

  return (
    <form onSubmit={(e) => onOtpSubmit(e, otp)}>
      <p>کد تأیید به {phone} ارسال شد.</p>
      <input
        type="text"
        value={otp}
        onChange={(e) => setOtp(e.target.value)}
        placeholder="کد تأیید"
        required
      />
      <Button type="submit">تأیید</Button>
    </form>
  );
};

export default AuthForm;
