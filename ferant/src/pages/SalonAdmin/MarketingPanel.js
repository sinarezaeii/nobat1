// src/pages/SalonAdmin/MarketingPanel.js

import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import '../../styles/MarketingPanel.css';

const MarketingPanel = () => {
    const [message, setMessage] = useState('');
    const [statusMessage, setStatusMessage] = useState('');
    const [loading, setLoading] = useState(false);
    const [customerCount, setCustomerCount] = useState(0);
    const [audience, setAudience] = useState('all');
    const [cost, setCost] = useState(0);
    const [scheduledDate, setScheduledDate] = useState('');
    const [scheduledTime, setScheduledTime] = useState('');
    const [selectedTemplate, setSelectedTemplate] = useState('');
    const navigate = useNavigate();
    const COST_PER_SMS = 250;
    
    const templates = [
        { id: '1', name: 'پیشنهاد تخفیف تابستانی', text: 'دوست عزیز، به مناسبت آغاز فصل تابستان، از %20 تخفیف ویژه برای تمام خدمات ما بهره‌مند شوید. منتظر حضور شما هستیم!' },
        { id: '2', name: 'یادآوری نوبت', text: 'سلام %customer_name%، نوبت شما برای فردا ساعت %time% ثبت شده است. منتظر دیدار شما هستیم.' },
        { id: '3', name: 'اطلاعیه جدید', text: 'سلام، خدمت جدیدی به خدمات ما اضافه شده است! برای کسب اطلاعات بیشتر به سایت ما سر بزنید.' }
    ];

    useEffect(() => {
        const fetchCustomerCount = async () => {
            const token = localStorage.getItem('salonToken'); // اصلاح شد
            if (!token) {
                return;
            }
            try {
                const response = await fetch('http://176.120.17.181:9200/api/salon/customer-count', {
                    headers: { 'Authorization': `Bearer ${token}` }
                });
                const data = await response.json();
                if (response.ok) {
                    setCustomerCount(data.count);
                }
            } catch (err) {
                console.error("Error fetching customer count:", err);
            }
        };
        fetchCustomerCount();
    }, []);

    useEffect(() => {
        const calculateCost = () => {
            const smsCount = Math.ceil(message.length / 70) || 0;
            const totalCost = smsCount * customerCount * COST_PER_SMS;
            setCost(totalCost);
        };
        calculateCost();
    }, [message, customerCount]);

    const handleTemplateChange = (e) => {
        const templateId = e.target.value;
        setSelectedTemplate(templateId);
        if (templateId) {
            const selectedTemplate = templates.find(t => t.id === templateId);
            setMessage(selectedTemplate.text);
        } else {
            setMessage('');
        }
    };

    const handleSendMessage = async () => {
        const token = localStorage.getItem('salonToken'); // اصلاح شد
        if (!token) {
            setStatusMessage('لطفاً ابتدا وارد حساب کاربری خود شوید.');
            navigate('/salon/login');
            return;
        }

        if (message.trim() === '') {
            setStatusMessage('متن پیامک نمی‌تواند خالی باشد.');
            return;
        }

        setLoading(true);
        setStatusMessage('');

        const requestBody = {
            message,
            audience,
            cost,
            scheduledDate,
            scheduledTime
        };

        try {
            const response = await fetch('http://176.120.17.181:9200/api/salon/send-marketing-sms', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`
                },
                body: JSON.stringify(requestBody)
            });

            const data = await response.json();
            if (response.ok) {
                setStatusMessage('پیامک با موفقیت ارسال یا زمان‌بندی شد!');
                setMessage('');
                setSelectedTemplate('');
                setScheduledDate('');
                setScheduledTime('');
            } else {
                setStatusMessage(data.message || 'خطا در ارسال پیامک. لطفاً با پشتیبانی تماس بگیرید.');
            }
        } catch (err) {
            setStatusMessage('خطا در ارتباط با سرور.');
        } finally {
            setLoading(false);
        }
    };
    
    // ... JSX remains the same ...
    return (
        <div className="marketing-panel-container">
            <h2>پنل بازاریابی پیامکی</h2>
            
            <div className="form-group">
                <label>انتخاب از قالب‌ها:</label>
                <select value={selectedTemplate} onChange={handleTemplateChange}>
                    <option value="">-- انتخاب کنید --</option>
                    {templates.map(template => (
                        <option key={template.id} value={template.id}>
                            {template.name}
                        </option>
                    ))}
                </select>
            </div>
            
            <div className="form-group">
                <label>متن پیامک:</label>
                <textarea
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="متن پیام خود را وارد کنید..."
                    rows="5"
                />
            </div>
            
            <div className="form-group">
                <label>ارسال به:</label>
                <select value={audience} onChange={(e) => setAudience(e.target.value)}>
                    <option value="all">همه مشتریان ({customerCount} نفر)</option>
                    <option value="inactive">مشتریان غیرفعال (در یک ماه گذشته مراجعه نداشته‌اند)</option>
                </select>
            </div>
            
            <div className="form-row">
                <div className="form-group half-width">
                    <label>تاریخ ارسال:</label>
                    <input 
                        type="date" 
                        value={scheduledDate} 
                        onChange={(e) => setScheduledDate(e.target.value)} 
                    />
                </div>
                <div className="form-group half-width">
                    <label>ساعت ارسال:</label>
                    <input 
                        type="time" 
                        value={scheduledTime} 
                        onChange={(e) => setScheduledTime(e.target.value)} 
                    />
                </div>
            </div>

            <div className="cost-estimation">
                <span>هزینه تخمینی: </span>
                <span className="cost-amount">{cost.toLocaleString()} تومان</span>
            </div>

            <button onClick={handleSendMessage} disabled={loading}>
                {loading ? 'در حال ارسال...' : 'ارسال پیامک'}
            </button>
            {statusMessage && <p className="status-message">{statusMessage}</p>}
            
            <div className="reports-section">
                <h3>گزارشات ارسال پیامک</h3>
                <p className="placeholder-text">گزارش‌های ارسال پس از پیاده‌سازی بک‌اند در این بخش نمایش داده می‌شوند.</p>
            </div>
        </div>
    );
};

export default MarketingPanel;