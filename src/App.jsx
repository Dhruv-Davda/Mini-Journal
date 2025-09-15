import { useState, useEffect } from 'react';
import { getEntries, createEntry, updateEntry, deleteEntry, login, register } from '../client/api.js';

function App() {
  const [entries, setEntries] = useState([]);
  const [newEntry, setNewEntry] = useState({ date: '', content: '' });
  const [editingEntry, setEditingEntry] = useState(null);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [authData, setAuthData] = useState({ email: '', password: '' });
  const [isRegister, setIsRegister] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token) {
      setIsLoggedIn(true);
      loadEntries();
    }
  }, []);

  const loadEntries = async () => {
    try {
      const response = await getEntries();
      setEntries(response.data);
    } catch (error) {
      setError('Failed to load entries');
    }
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    try {
      const response = isRegister 
        ? await register(authData)
        : await login(authData);
      
      localStorage.setItem('token', response.data.token);
      setIsLoggedIn(true);
      setError('');
      loadEntries();
    } catch (error) {
      setError(error.response?.data?.error || 'Authentication failed');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    setIsLoggedIn(false);
    setEntries([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingEntry) {
        await updateEntry(editingEntry.id, { content: newEntry.content });
        setEntries(entries.map(entry => 
          entry._id === editingEntry.id 
            ? { ...entry, content: newEntry.content }
            : entry
        ));
        setEditingEntry(null);
      } else {
        const response = await createEntry(newEntry);
        setEntries([response.data, ...entries]);
      }
      setNewEntry({ date: '', content: '' });
    } catch (error) {
      setError('Failed to save entry');
    }
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setNewEntry({ date: entry.date, content: entry.content });
  };

  const handleDelete = async (id) => {
    try {
      await deleteEntry(id);
      setEntries(entries.filter(entry => entry._id !== id));
    } catch (error) {
      setError('Failed to delete entry');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="container">
        <h1>Mini Journal</h1>
        <div className="auth-form">
          <h2>{isRegister ? 'Register' : 'Login'}</h2>
          {error && <div className="error">{error}</div>}
          <form onSubmit={handleAuth}>
            <input
              type="email"
              placeholder="Email"
              value={authData.email}
              onChange={(e) => setAuthData({...authData, email: e.target.value})}
              required
            />
            <input
              type="password"
              placeholder="Password"
              value={authData.password}
              onChange={(e) => setAuthData({...authData, password: e.target.value})}
              required
            />
            <button type="submit">{isRegister ? 'Register' : 'Login'}</button>
          </form>
          <button onClick={() => setIsRegister(!isRegister)}>
            {isRegister ? 'Already have an account? Login' : 'Need an account? Register'}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <header>
        <h1>Mini Journal</h1>
        <button onClick={handleLogout}>Logout</button>
      </header>
      
      {error && <div className="error">{error}</div>}
      
      <form onSubmit={handleSubmit} className="entry-form">
        <h2>{editingEntry ? 'Edit Entry' : 'New Entry'}</h2>
        <input
          type="date"
          value={newEntry.date}
          onChange={(e) => setNewEntry({...newEntry, date: e.target.value})}
          required
        />
        <textarea
          placeholder="What's on your mind?"
          value={newEntry.content}
          onChange={(e) => setNewEntry({...newEntry, content: e.target.value})}
          required
        />
        <button type="submit">{editingEntry ? 'Update' : 'Add Entry'}</button>
        {editingEntry && (
          <button type="button" onClick={() => {
            setEditingEntry(null);
            setNewEntry({ date: '', content: '' });
          }}>Cancel</button>
        )}
      </form>

      <div className="entries">
        <h2>Your Entries</h2>
        {entries.length === 0 ? (
          <p>No entries yet. Create your first entry!</p>
        ) : (
          entries.map(entry => (
            <div key={entry._id} className="entry">
              <div className="entry-header">
                <span className="date">{new Date(entry.date).toLocaleDateString()}</span>
                <div className="actions">
                  <button onClick={() => handleEdit(entry)}>Edit</button>
                  <button onClick={() => handleDelete(entry._id)}>Delete</button>
                </div>
              </div>
              <p>{entry.content}</p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default App;


