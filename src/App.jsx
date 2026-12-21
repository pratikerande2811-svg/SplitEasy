import { useState, useEffect } from 'react';
import './App.css';

const API_URL = 'http://localhost:5000/api';

function App() {
  const [token, setToken] = useState(localStorage.getItem('token') || '');
  const [user, setUser] = useState(null);

  const [authMode, setAuthMode] = useState('login');
  const [authName, setAuthName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const [groups, setGroups] = useState([]);
  const [selectedGroup, setSelectedGroup] = useState(null);
  const [expenses, setExpenses] = useState([]);

  const [groupName, setGroupName] = useState('');
  const [memberNames, setMemberNames] = useState('');

  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const logout = () => {
    localStorage.removeItem('token');
    setToken('');
    setUser(null);
    setGroups([]);
    setSelectedGroup(null);
    setExpenses([]);
    setError('');
  };

  const apiRequest = async (endpoint, options = {}) => {
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...options.headers
      }
    });

    const data = await response.json().catch(() => ({}));

    if (response.status === 401) {
      logout();
      throw new Error('Session expired. Please login again.');
    }

    if (!response.ok) {
      throw new Error(data.message || 'Something went wrong.');
    }

    return data;
  };

  const loadGroups = async () => {
    const data = await apiRequest('/groups');
    setGroups(Array.isArray(data) ? data : data.groups || []);
  };

  const loadExpenses = async (group) => {
    const data = await apiRequest(`/groups/${group._id}/expenses`);
    setExpenses(Array.isArray(data) ? data : data.expenses || []);
  };

  useEffect(() => {
    if (!token) return;

    const verifyLogin = async () => {
      try {
        const data = await apiRequest('/auth/me');
        setUser(data.user);
        await loadGroups();
      } catch (err) {
        setError(err.message);
      }
    };

    verifyLogin();
  }, [token]);

  const handleAuth = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const endpoint =
        authMode === 'register' ? '/auth/register' : '/auth/login';

      const body =
        authMode === 'register'
          ? { name: authName, email, password }
          : { email, password };

      const data = await fetch(`${API_URL}${endpoint}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const result = await data.json();

      if (!data.ok) {
        throw new Error(result.message || 'Authentication failed.');
      }

      localStorage.setItem('token', result.token);
      setToken(result.token);
      setUser(result.user);
      setPassword('');
      setError('');
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const createGroup = async (e) => {
    e.preventDefault();
    setError('');

    const members = memberNames
      .split(',')
      .map(name => name.trim())
      .filter(Boolean);

    if (members.length < 2 || members.length > 6) {
      setError('Please enter 2 to 6 member names.');
      return;
    }

    try {
      await apiRequest('/groups', {
        method: 'POST',
        body: JSON.stringify({
          name: groupName,
          members
        })
      });

      setGroupName('');
      setMemberNames('');
      await loadGroups();
    } catch (err) {
      setError(err.message);
    }
  };

  const openGroup = async (group) => {
    setError('');
    setSelectedGroup(group);
    setPaidBy(group.members?.[0] || '');

    try {
      await loadExpenses(group);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteGroup = async (id) => {
    if (!window.confirm('Are you sure you want to delete this group?')) {
      return;
    }

    try {
      await apiRequest(`/groups/${id}`, { method: 'DELETE' });

      if (selectedGroup?._id === id) {
        setSelectedGroup(null);
        setExpenses([]);
      }

      await loadGroups();
    } catch (err) {
      setError(err.message);
    }
  };

  const addExpense = async (e) => {
    e.preventDefault();
    setError('');

    try {
      await apiRequest(`/groups/${selectedGroup._id}/expenses`, {
        method: 'POST',
        body: JSON.stringify({
          description,
          amount: Number(amount),
          paidBy
        })
      });

      setDescription('');
      setAmount('');
      await loadExpenses(selectedGroup);
    } catch (err) {
      setError(err.message);
    }
  };

  const editExpense = async (expense) => {
    const newDescription = window.prompt(
      'Enter expense description:',
      expense.description
    );

    if (newDescription === null) return;

    const newAmount = window.prompt(
      'Enter expense amount:',
      expense.amount
    );

    if (newAmount === null) return;

    try {
      await apiRequest(
        `/groups/${selectedGroup._id}/expenses/${expense._id}`,
        {
          method: 'PUT',
          body: JSON.stringify({
            description: newDescription,
            amount: Number(newAmount)
          })
        }
      );

      await loadExpenses(selectedGroup);
    } catch (err) {
      setError(err.message);
    }
  };

  const deleteExpense = async (id) => {
    if (!window.confirm('Delete this expense?')) return;

    try {
      await apiRequest(
        `/groups/${selectedGroup._id}/expenses/${id}`,
        { method: 'DELETE' }
      );

      await loadExpenses(selectedGroup);
    } catch (err) {
      setError(err.message);
    }
  };

  const totalExpenses = expenses.reduce(
    (total, expense) => total + Number(expense.amount),
    0
  );

  // LOGIN AND REGISTER SCREEN
  if (!token || !user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <div className="auth-brand">
            <span>💜</span>
            <h1>SplitEasy</h1>
            <p>Split expenses. Share happiness.</p>
          </div>

          <h2>{authMode === 'login' ? 'Welcome Back!' : 'Create Account'}</h2>
          <p> {authMode === 'login' ? 'Login to continue' : 'Register to get started'} </p>

          <form onSubmit={handleAuth}>
            {authMode === 'register' && (
              <>
                <label>Full Name</label>
                <input
                  type="text"
                  placeholder="Enter your name"
                  value={authName}
                  onChange={e => setAuthName(e.target.value)}
                  required
                />
              </>
            )}

            <label>Email Address</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />

            <label>Password</label>
            <input
              type="password"
              placeholder="Enter password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
            />

            {error && <p className="auth-error">{error}</p>}

            <button type="submit" disabled={loading}>
              {loading
                ? 'Please wait...'
                : authMode === 'login'
                  ? 'Login'
                  : 'Create Account'}
            </button>
          </form>

          <div className="auth-switch">
            {authMode === 'login'
              ? "Don't have an account? "
              : 'Already have an account? '}

            <button
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'register' : 'login');
                setError('');
              }}
            >
              {authMode === 'login' ? 'Register' : 'Login'}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // MAIN DASHBOARD
  return (
    <div className="app">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-icon">💜</span>
          <div>
            <h1>SplitEasy</h1>
            <small>Expense Manager</small>
          </div>
        </div>

        <nav>
          <a
            href="#groups"
            className={!selectedGroup ? 'active' : ''}
            onClick={e => {
              e.preventDefault();
              setSelectedGroup(null);
              setExpenses([]);
              setError('');
            }}
          >
            🏠 My Groups
          </a>

          {selectedGroup && (
            <a href="#expenses" className="active">
              💰 Expenses
            </a>
          )}

          <a
            href="#logout"
            onClick={e => {
              e.preventDefault();
              logout();
            }}
          >
            🚪 Logout
          </a>
        </nav>

        <div className="side-bottom">
          <span>💜</span>
          <h3>Split Smartly!</h3>
          <p>Share expenses with friends.</p>
          <small>Made with SplitEasy</small>
        </div>
      </aside>

      <main className="main">
        <div className="topbar">
          <span className="menu-icon">☰</span>

          <div className="profile">
            <div>
              <strong>{user.name}</strong>
              <small style={{ display: 'block' }}> {user.email} </small>
            </div>
            <div className="profile-circle">
              {user.name?.charAt(0).toUpperCase()}
            </div>
          </div>
        </div>

        <section className="hero">
          <div>
            <h1>
              {selectedGroup
                ? selectedGroup.name
                : `Welcome Back, ${user.name}!`}
            </h1>
            <p>
              {selectedGroup
                ? 'Manage and track your group expenses.'
                : 'Manage your groups and expenses easily.'}
            </p>
          </div>

          <div className="hero-art">
            <span>Split</span>
            <strong>💜</strong>
          </div>
        </section>

        {error && <p className="auth-error">{error}</p>}

        {!selectedGroup ? (
          <>
            <section className="stats">
              <div className="card">
                <div className="stat-icon">👥</div>
                <div>
                  <p>Total Groups</p>
                  <h2>{groups.length}</h2>
                </div>
              </div>

              <div className="card">
                <div className="stat-icon">💰</div>
                <div>
                  <p>Total Expenses</p>
                  <h2>₹{groups.length === 0 ? '0' : '—'}</h2>
                </div>
              </div>

              <div className="card">
                <div className="stat-icon">✨</div>
                <div>
                  <p>Account</p>
                  <h2>Active</h2>
                </div>
              </div>
            </section>

            <section className="content" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="panel">
                <h2>➕ Create New Group</h2>

                <form onSubmit={createGroup} className="mini-form">
                  <label>Group Name</label>
                  <input
                    type="text"
                    placeholder="Example: Friends Trip"
                    value={groupName}
                    onChange={e => setGroupName(e.target.value)}
                    required
                  />

                  <label>Members (2 to 6)</label>
                  <input
                    type="text"
                    placeholder="Pratik, Harshad, Karan"
                    value={memberNames}
                    onChange={e => setMemberNames(e.target.value)}
                    required
                  />

                  <button type="submit">Create Group</button>
                </form>
              </div>

              <div className="panel">
                <h2>👥 My Groups</h2>

                {groups.length === 0 ? (
                  <div className="empty-state">
                    <span>📂</span>
                    <p>No groups created yet.</p>
                    <small>Create your first group!</small>
                  </div>
                ) : (
                  <div className="groups-grid">
                    {groups.map(group => (
                      <div className="group-card" key={group._id}>
                        <h3>👥 {group.name}</h3>
                        <p>{group.members?.length || 0} Members</p>

                        <button onClick={() => openGroup(group)}>
                          Open Group
                        </button>

                        <button
                          className="delete-btn"
                          onClick={() => deleteGroup(group._id)}
                        >
                          Delete
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </section>
          </>
        ) : (
          <>
            <button
              className="outline-btn"
              onClick={() => {
                setSelectedGroup(null);
                setExpenses([]);
                setError('');
              }}
            >
              ← Back to Groups
            </button>

            <section className="stats" style={{ marginTop: 20 }}>
              <div className="card">
                <div className="stat-icon">👥</div>
                <div>
                  <p>Group Members</p>
                  <h2>{selectedGroup.members?.length || 0}</h2>
                </div>
              </div>

              <div className="card">
                <div className="stat-icon">💸</div>
                <div>
                  <p>Total Expenses</p>
                  <h2>{expenses.length}</h2>
                </div>
              </div>

              <div className="card">
                <div className="stat-icon">💰</div>
                <div>
                  <p>Total Amount</p>
                  <h2>₹{totalExpenses.toFixed(2)}</h2>
                </div>
              </div>
            </section>

            <section className="content" style={{ gridTemplateColumns: '1fr 1fr' }}>
              <div className="panel">
                <h2>👥 Group Members</h2>

                <div className="avatar-list">
                  {selectedGroup.members?.map((member, index) => (
                    <div className="avatar-item" key={`${member}-${index}`}>
                      <div className="avatar">
                        {member.charAt(0).toUpperCase()}
                      </div>
                      <strong>{member}</strong>
                    </div>
                  ))}
                </div>

                <h2>➕ Add Expense</h2>

                <form onSubmit={addExpense} className="mini-form">
                  <label>Expense Description</label>
                  <input
                    type="text"
                    placeholder="Example: Hotel Bill"
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    required
                  />

                  <label>Amount (₹)</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    placeholder="Enter amount"
                    value={amount}
                    onChange={e => setAmount(e.target.value)}
                    required
                  />

                  <label>Paid By</label>
                  <select
                    value={paidBy}
                    onChange={e => setPaidBy(e.target.value)}
                    required
                  >
                    {selectedGroup.members?.map((member, index) => (
                      <option key={index} value={member}>
                        {member}
                      </option>
                    ))}
                  </select>

                  <button type="submit">Add Expense</button>
                </form>
              </div>

              <div className="panel">
                <h2>💰 Group Expenses</h2>

                {expenses.length === 0 ? (
                  <div className="empty-state">
                    <span>💸</span>
                    <p>No expenses yet.</p>
                  </div>
                ) : (
                  expenses.map(expense => (
                    <div className="expense" key={expense._id}>
                      <div className="expense-icon">💳</div>

                      <div className="expense-info">
                        <strong>{expense.description}</strong>
                        <small>Paid by {expense.paidBy}</small>
                      </div>

                      <strong className="expense-amount">
                        ₹{Number(expense.amount).toFixed(2)}
                      </strong>

                      <button
                        className="outline-btn"
                        onClick={() => editExpense(expense)}
                      >
                        Edit
                      </button>

                      <button
                        className="delete-btn"
                        onClick={() => deleteExpense(expense._id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          </>
        )}

        <footer>
          <span>💜 SplitEasy</span>
          <p>Split expenses. Share happiness.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;