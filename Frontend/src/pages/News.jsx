import React, { useState, useEffect, useRef } from 'react';
import { MdSearch, MdBookmark, MdOpenInNew, MdSend, MdOutlineAutoGraph } from 'react-icons/md';
import api from '../api/axiosConfig';

const categories = ['All', 'National', 'Business', 'Sports', 'World', 'Politics', 'Technology', 'Startup', 'Entertainment', 'Miscellaneous', 'Hatke', 'Science', 'Automobile'];

export default function News() {
  const [activeCategory, setActiveCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [saved, setSaved] = useState(new Set());
  const [activeTab, setActiveTab] = useState('news');

  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(false);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState([
    { role: 'ai', text: 'Hello! I am your Live News Analyst. Ask me anything about the current articles feed.' }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const scrollRef = useRef(null);

  // Fetch news when category changes
  useEffect(() => {
    const fetchNews = async () => {
      setLoading(true);
      try {
        const response = await api.get(`/news/fetch/?category=${activeCategory}`);
        setArticles(response.data.articles || []);
      } catch (err) {
        console.error("Failed to fetch news", err);
      } finally {
        setLoading(false);
      }
    };
    fetchNews();
  }, [activeCategory]);

  const filtered = articles.filter(a =>
    a.title.toLowerCase().includes(search.toLowerCase()) || search === ''
  );

  const handleChat = async () => {
    if (!chatInput.trim() || articles.length === 0) return;
    
    const userText = chatInput;
    setChatMessages((prev) => [...prev, { role: 'user', text: userText }]);
    setChatInput('');
    setIsTyping(true);

    try {
      const res = await api.post('/news/chat/', {
        query: userText,
        articles: articles
      });
      
      setChatMessages((prev) => [
        ...prev,
        { role: 'ai', text: res.data.answer || 'No response.' }
      ]);
    } catch (error) {
      console.error("Chat error", error);
      setChatMessages((prev) => [
        ...prev,
        { role: 'ai', text: 'Failed to connect to the News Analyst.' }
      ]);
    }

    setIsTyping(false);
  };

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1>📰 Knowledge & News Hub</h1>
          <p>Stay informed with live dynamic feeds and AI contextual analysis</p>
        </div>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 4, marginBottom: 24, background: 'var(--bg-card)', padding: 4, borderRadius: 10, width: 'fit-content', border: '1px solid var(--border-color)' }}>
        {['news', 'saved'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="btn"
            style={{
              padding: '7px 20px',
              borderRadius: 8,
              background: activeTab === tab ? 'var(--gradient-blue)' : 'transparent',
              color: activeTab === tab ? '#fff' : 'var(--text-muted)',
              fontWeight: activeTab === tab ? 600 : 400,
              fontSize: '0.8rem',
              textTransform: 'capitalize',
            }}
          >
            {tab === 'news' ? '🌐 Live Feed' : '🔖 Saved'}
          </button>
        ))}
      </div>

      {activeTab === 'news' && (
        <div className="dashboard-grid">
          {/* Main Content Area (Left 8 columns) */}
          <div className="col-8">
            {/* Search + Filter */}
            <div style={{ display: 'flex', gap: 12, marginBottom: 20, alignItems: 'center', flexWrap: 'wrap' }}>
              <div className="input-wrapper" style={{ flex: 1, minWidth: 220, maxWidth: 300 }}>
                <MdSearch className="input-icon" />
                <input
                  className="input-field"
                  placeholder="Search articles…"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                />
              </div>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', flex: 2 }}>
                {categories.map(cat => (
                  <button
                    key={cat}
                    onClick={() => setActiveCategory(cat)}
                    className="btn btn-ghost btn-sm"
                    style={{
                      borderColor: activeCategory === cat ? 'var(--accent-blue)' : 'var(--border-color)',
                      color: activeCategory === cat ? 'var(--accent-blue)' : 'var(--text-muted)',
                      background: activeCategory === cat ? 'rgba(79,158,248,0.1)' : 'transparent',
                      padding: '4px 10px',
                      fontSize: '0.75rem'
                    }}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            </div>

            {/* Articles Grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 16 }}>
              {loading ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  Loading {activeCategory} news from global sources...
                </div>
              ) : filtered.length === 0 ? (
                <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
                  No articles found. Try a different category!
                </div>
              ) : (
                filtered.map(article => (
                  <div className="card" key={article.id} style={{ display: 'flex', flexDirection: 'column' }}>
                    <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                      <span className="badge badge-blue" style={{ color: article.color, background: `${article.color}18` }}>
                        {article.category}
                      </span>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{article.time}</span>
                    </div>
                    <h3 style={{ marginBottom: 8, fontSize: '0.9rem', lineHeight: 1.4 }}>{article.title}</h3>
                    <p style={{ fontSize: '0.75rem', margin: '0 0 14px', flex: 1 }}>{article.excerpt}</p>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop:'auto' }}>
                      <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)', fontWeight: 600 }}>— {article.source}</span>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button
                          className="topbar-btn"
                          onClick={() => setSaved(s => { const n = new Set(s); n.has({title: article.title, excerpt: article.excerpt, category: article.category}) ? null : n.add(article); return n; })}
                          style={{ color: saved.has(article) ? 'var(--accent-blue)' : undefined, width: 30, height: 30 }}
                        >
                          <MdBookmark />
                        </button>
                        <a href={article.url} target="_blank" rel="noreferrer" style={{color:'inherit', textDecoration:'none'}}>
                          <button className="topbar-btn" style={{ width: 30, height: 30 }}>
                            <MdOpenInNew />
                          </button>
                        </a>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* AI Chatbot System (Right 4 Columns) */}
          <div className="col-4">
             <div className="card" style={{ height: '70vh', display: 'flex', flexDirection: 'column' }}>
                <div className="card-header" style={{ marginBottom: '10px' }}>
                  <div className="card-title"><MdOutlineAutoGraph style={{ color: 'var(--accent-purple)' }} /> Live News Analyst</div>
                </div>
                
                <div ref={scrollRef} style={{ flex: 1, overflowY: 'auto', paddingRight: '10px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '15px' }}>
                  {chatMessages.map((msg, index) => (
                    <div key={index} style={{
                      alignSelf: msg.role === 'user' ? 'flex-end' : 'flex-start',
                      background: msg.role === 'user' ? 'var(--gradient-blue)' : 'var(--bg-card-hover)',
                      color: msg.role === 'user' ? '#fff' : 'var(--text-color)',
                      padding: '10px 14px',
                      borderRadius: '12px',
                      maxWidth: '85%',
                      fontSize: '0.85rem',
                      lineHeight: '1.4',
                      border: msg.role === 'ai' ? '1px solid var(--border-color)' : 'none'
                    }}>
                      {msg.text}
                    </div>
                  ))}
                  {isTyping && (
                    <div style={{
                      alignSelf: 'flex-start', background: 'var(--bg-card-hover)', padding: '10px 14px',
                      borderRadius: '12px', fontSize: '0.85rem', border: '1px solid var(--border-color)'
                    }}>
                      <span className="dot-typing">Thinking...</span>
                    </div>
                  )}
                </div>

                <div style={{ display: 'flex', gap: '8px' }}>
                  <input
                    type="text"
                    className="input-field"
                    placeholder={articles.length > 0 ? "Ask about these specific articles..." : "Wait for news to load..."}
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    onKeyPress={(e) => e.key === 'Enter' && handleChat()}
                    disabled={articles.length === 0}
                  />
                  <button className="btn btn-primary" onClick={handleChat} disabled={isTyping || articles.length === 0}>
                    <MdSend />
                  </button>
                </div>
              </div>
          </div>

        </div>
      )}

      {activeTab === 'saved' && (
        <div className="dashboard-grid">
          {Array.from(saved).length === 0 ? (
            <div className="col-12">
              <div className="card" style={{ textAlign: 'center', padding: '48px 24px' }}>
                <div style={{ fontSize: '3rem', marginBottom: 12 }}>🔖</div>
                <h3>No Saved Articles Yet</h3>
                <p style={{ marginTop: 6, fontSize: '0.8rem' }}>Bookmark articles from the News Feed tab to permanently save them here.</p>
              </div>
            </div>
          ) : (
            Array.from(saved).map((article, i) => (
              <div className="col-4" key={i}>
                <div className="card">
                  <span className="badge badge-blue" style={{ marginBottom: 10, display: 'inline-block' }}>{article.category}</span>
                  <h3 style={{ fontSize: '0.9rem', marginBottom: 6 }}>{article.title}</h3>
                  <p style={{ fontSize: '0.75rem' }}>{article.excerpt}</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
