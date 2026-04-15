import React, { useState, useEffect, useRef } from 'react';
import {
  PieChart, Pie, Cell, Tooltip, Legend,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, ResponsiveContainer,
} from 'recharts';
import { MdAccountBalanceWallet, MdTrendingUp, MdShoppingCart, MdHome, MdUploadFile, MdAdd, MdSend } from 'react-icons/md';
import api from '../api/axiosConfig';

const COLORS = ['#4f9ef8', '#9b72f5', '#48bb78', '#fc5c65', '#f6ad55', '#38bdf8'];

const defaultBarData = [
  { month: 'Oct', income: 4200, expense: 2800 },
  { month: 'Nov', income: 3900, expense: 3100 },
  { month: 'Dec', income: 4800, expense: 3600 },
  { month: 'Jan', income: 4200, expense: 2600 },
  { month: 'Feb', income: 4500, expense: 2900 },
  { month: 'Mar', income: 5200, expense: 3450 },
];

const customTooltip = ({ active, payload }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8, padding: '8px 12px' }}>
        <p style={{ color: 'var(--text-primary)', fontSize: '0.8rem', fontWeight: 600 }}>{payload[0].name}</p>
        <p style={{ color: 'var(--accent-blue)', fontSize: '0.75rem' }}>₹{payload[0].value.toLocaleString()}</p>
      </div>
    );
  }
  return null;
};

export default function Finance() {
  const [showAddModal, setShowAddModal] = useState(false);
  
  // Dashboard Metrics State
  const [metrics, setMetrics] = useState({
    total_income: 0,
    total_expenses: 0,
    total_savings: 0,
    total_transaction: 0
  });
  const [loadingMetrics, setLoadingMetrics] = useState(true);

  // File Upload State
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState('');

  // Chat State
  const [chatMessages, setChatMessages] = useState([{
    sender: 'ai', text: 'Hello! I am your AI Financial Advisor. Upload your receipts and ask me anything about your spending habits or recommendations!'
  }]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef(null);

  const fetchOverview = async () => {
    setLoadingMetrics(true);
    try {
      const response = await api.get('/finance/overview/');
      if (response.data.status === 'success') {
        setMetrics(response.data.data);
      }
    } catch (err) {
      console.error("Failed to fetch finance overview:", err);
    } finally {
      setLoadingMetrics(false);
    }
  };

  useEffect(() => {
    fetchOverview();
  }, []);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages, chatLoading]);

  // Handle PDF Upload to Vector DB
  const handleUpload = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    setUploadLoading(true);
    setUploadMsg('');
    const formData = new FormData();
    formData.append('receipt', selectedFile);

    try {
      const response = await api.post('/finance/upload/', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      setUploadMsg(response.data.message || 'Successfully uploaded and vectorized!');
      setSelectedFile(null);
      // Refresh AI overview based on new context
      fetchOverview();
    } catch (err) {
      setUploadMsg('Failed to process document: ' + (err.response?.data?.error || err.message));
    } finally {
      setUploadLoading(false);
    }
  };

  // Handle AI Chat
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userQuery = chatInput;
    setChatMessages(prev => [...prev, { sender: 'user', text: userQuery }]);
    setChatInput('');
    setChatLoading(true);

    try {
      const response = await api.post('/finance/chat/', { query: userQuery });
      if (response.data.status === 'success') {
        setChatMessages(prev => [...prev, { sender: 'ai', text: response.data.answer }]);
      }
    } catch (err) {
      const message = err.response?.data?.error || err.message || 'Sorry, I lost connection to the server. Is Ollama running?';
      setChatMessages(prev => [...prev, { sender: 'ai', text: message }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Dynamically formatted PieData based on Ollama JSON Extraction
  const dynamicPieData = [
    { name: 'Income', value: metrics.total_income > 0 ? metrics.total_income : 1 },
    { name: 'Expenses', value: metrics.total_expenses > 0 ? metrics.total_expenses : 1 },
    { name: 'Savings', value: metrics.total_savings > 0 ? metrics.total_savings : 1 },
  ];

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>💰 AI Finance Advisor</h1>
          <p>Scan your PDF receipts and utilize local LLMs for insights</p>
        </div>
        <div className="page-header-actions">
          <button className="btn btn-primary" onClick={() => setShowAddModal(true)} style={{ background: 'var(--gradient-purple)', boxShadow: '0 4px 15px rgba(155, 114, 245, 0.3)' }}>
            <MdUploadFile style={{ fontSize: '1.2rem', marginRight: 6 }} /> Upload Built Receipt
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="dashboard-grid" style={{ marginBottom: 24 }}>
        {[
          { label: 'Total Transactions', value: loadingMetrics ? '...' : metrics.total_transaction, change: 'Count Found', type: 'up', color: 'var(--accent-blue)', icon: <MdAccountBalanceWallet /> },
          { label: 'Calculated Income', value: loadingMetrics ? '...' : `₹${metrics.total_income}`, change: 'Vector Parsed', type: 'up', color: 'var(--accent-green)', icon: <MdTrendingUp /> },
          { label: 'Calculated Expenses', value: loadingMetrics ? '...' : `₹${metrics.total_expenses}`, change: 'Vector Parsed', type: 'down', color: 'var(--accent-red)', icon: <MdShoppingCart /> },
          { label: 'Estimated Savings', value: loadingMetrics ? '...' : `₹${metrics.total_savings}`, change: 'Vector Parsed', type: 'up', color: 'var(--accent-purple)', icon: <MdHome /> },
        ].map((s) => (
          <div className="col-3" key={s.label}>
            <div className="card">
              <div className="card-header">
                <div className="card-title-icon" style={{ background: `${s.color}22`, color: s.color, width: 34, height: 34, borderRadius: 9 }}>
                  {s.icon}
                </div>
              </div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
              <div className={`stat-change ${s.type}`}>{s.change}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Main Bottom Section: Charts and AI Chatbot */}
      <div className="dashboard-grid">
        {/* Left Column: Visualizations */}
        <div className="col-7" style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">Parsed Distribution</div>
              <span className="badge badge-purple">AI Extracted</span>
            </div>
            <ResponsiveContainer width="100%" height={240}>
              <PieChart>
                <Pie
                  data={dynamicPieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={65}
                  outerRadius={100}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {dynamicPieData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={customTooltip} />
                <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="card">
            <div className="card-header">
              <div className="card-title">General Flow (Mock Template)</div>
              <span className="badge badge-green">Placeholder Layout</span>
            </div>
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={defaultBarData} barCategoryGap="30%">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis dataKey="month" tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: 'var(--bg-card)', border: '1px solid var(--border-color)', borderRadius: 8 }}
                  labelStyle={{ color: 'var(--text-primary)', fontWeight: 600, fontSize: '0.8rem' }}
                />
                <Bar dataKey="income" fill="#48bb78" radius={[4, 4, 0, 0]} name="Income" />
                <Bar dataKey="expense" fill="#4f9ef8" radius={[4, 4, 0, 0]} name="Expense" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right Column: AI Chatbot Component */}
        <div className="col-5">
          <div className="card" style={{ height: '100%', minHeight: '520px', display: 'flex', flexDirection: 'column' }}>
            <div className="card-header" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: 16, marginBottom: 0 }}>
              <div className="card-title" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <span style={{ fontSize: '1.2rem' }}>🤖</span> Financial Advisor
              </div>
              <span className="badge badge-blue">Ministral-3</span>
            </div>
            
            <div style={{ flex: 1, padding: '16px 0', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 12 }}>
              {chatMessages.map((msg, i) => (
                <div key={i} style={{
                  alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                  background: msg.sender === 'user' ? 'var(--gradient-blue)' : 'var(--bg-secondary)',
                  color: msg.sender === 'user' ? '#fff' : 'var(--text-primary)',
                  padding: '10px 14px',
                  borderRadius: '16px',
                  borderBottomRightRadius: msg.sender === 'user' ? '4px' : '16px',
                  borderTopLeftRadius: msg.sender === 'ai' ? '4px' : '16px',
                  maxWidth: '85%',
                  fontSize: '0.85rem',
                  lineHeight: '1.4',
                  whiteSpace: 'pre-wrap' // Important for AI output structure
                }}>
                  {msg.text}
                </div>
              ))}
              {chatLoading && (
                <div style={{
                  alignSelf: 'flex-start', background: 'var(--bg-secondary)', padding: '10px 14px', borderRadius: '16px', borderTopLeftRadius: '4px', fontSize: '0.8rem', color: 'var(--text-muted)'
                }}>
                  Thinking... Vectorizing Context...
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 8, marginTop: 'auto', borderTop: '1px solid var(--border-color)', paddingTop: 16 }}>
              <input 
                type="text" 
                className="input-field" 
                placeholder="Ask for advice or recommendations..." 
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                style={{ flex: 1, padding: '10px 14px', borderRadius: 20 }}
                disabled={chatLoading}
              />
              <button 
                type="submit" 
                className="btn btn-primary" 
                style={{ width: 40, height: 40, padding: 0, justifyContent: 'center', borderRadius: '50%', background: 'var(--gradient-blue)' }}
                disabled={chatLoading}
              >
                <MdSend />
              </button>
            </form>
          </div>
        </div>
      </div>

      {/* Upload PDF Modal */}
      {showAddModal && (
        <div style={{
          position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.6)', zIndex: 200,
          display: 'flex', alignItems: 'center', justifyContent: 'center', backdropFilter: 'blur(4px)'
        }}>
          <div className="card fade-in" style={{ width: 450, padding: 28 }}>
            <div className="card-header" style={{ marginBottom: 20 }}>
              <h3>Upload Financial Document</h3>
              <button className="btn btn-ghost btn-sm" onClick={() => setShowAddModal(false)}>✕</button>
            </div>
            
            {uploadMsg && (
              <div className={`alert-box ${uploadMsg.includes('Failed') ? 'danger' : 'success'}`} style={{ marginBottom: '20px' }}>
                <div className="alert-desc" style={{ color: uploadMsg.includes('Failed') ? 'var(--accent-red)' : 'var(--accent-green)' }}>{uploadMsg}</div>
              </div>
            )}

            <form onSubmit={handleUpload} style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              <div className="input-group">
                <label className="input-label" style={{ marginBottom: 8 }}>Select PDF Receipt or Standard Document</label>
                <input 
                  type="file" 
                  accept=".pdf"
                  onChange={e => setSelectedFile(e.target.files[0])}
                  style={{ 
                    padding: '30px 20px', border: '2px dashed var(--border-color)', 
                    borderRadius: 12, width: '100%', color: 'var(--text-muted)', cursor: 'pointer', textAlign: 'center'
                  }} 
                  required
                />
              </div>
              
              <div style={{ display: 'flex', gap: 10, marginTop: 12 }}>
                <button 
                  className="btn btn-primary" 
                  type="submit" 
                  style={{ flex: 1, justifyContent: 'center', background: 'var(--gradient-purple)' }}
                  disabled={uploadLoading || !selectedFile}
                >
                  {uploadLoading ? 'Processing PDF Vector...' : 'Upload & Process AI'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
