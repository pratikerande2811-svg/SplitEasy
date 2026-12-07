import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [groupName, setGroupName] = useState(
    () => localStorage.getItem('groupName') || ''
  );
  const [memberName, setMemberName] = useState('');
  const [members, setMembers] = useState(
    () => JSON.parse(localStorage.getItem('members') || '[]')
  );
  const [createdGroup, setCreatedGroup] = useState(
    () => localStorage.getItem('createdGroup') || ''
  );
  const [expenseDescription, setExpenseDescription] = useState('');
  const [expenseAmount, setExpenseAmount] = useState('');
  const [paidBy, setPaidBy] = useState('');
  const [expenses, setExpenses] = useState(
    () => JSON.parse(localStorage.getItem('expenses') || '[]')
  );

  useEffect(() => {
    localStorage.setItem('groupName', groupName);
    localStorage.setItem('members', JSON.stringify(members));
    localStorage.setItem('createdGroup', createdGroup);
    localStorage.setItem('expenses', JSON.stringify(expenses));
  }, [groupName, members, createdGroup, expenses]);
  const addMember = () => {
    const name = memberName.trim();

    if (!name) {
      alert('Please enter member name');
      return;
    }

    if (members.length >= 6) {
      alert('Maximum 6 members allowed');
      return;
    }

    if (members.some(member => member.toLowerCase() === name.toLowerCase())) {
      alert('Member already exists');
      return;
    }

    setMembers([...members, name]);
    setMemberName('');
  };
  const createGroup = () => {
    const name = groupName.trim();

    if (!name) {
      alert('Please enter group name');
      return;
    }

    if (members.length < 2) {
      alert('Please add at least 2 members');
      return;
    }

    setCreatedGroup(name);
    alert('Group created successfully!');
  };
  const addExpense = () => {
    const description = expenseDescription.trim();
    const amount = Number(expenseAmount);

    if (!description || !amount || amount <= 0 || !paidBy) {
      alert('Please enter valid expense details');
      return;
    }

    const newExpense = {
      id: Date.now(),
      description,
      amount,
      paidBy
    };

    setExpenses([...expenses, newExpense]);

    setExpenseDescription('');
    setExpenseAmount('');
    setPaidBy('');
  };

  const deleteExpense = (id) => {
    setExpenses(
      expenses.filter((expense) => expense.id !== id)
    );
  };
  return (
    <div className="app">
      <aside className="sidebar">
        <h1>💜 SplitEasy</h1>

        <nav>
          <a className="active">🏠 Dashboard</a>
          <a>👥 Groups</a>
          <a>💳 Expenses</a>
          <a>📊 Analytics</a>
          <a>👤 Profile</a>
        </nav>

        <div className="side-bottom">
          <h3>🚀 Split Smart</h3>
          <p>Live Better!</p>
        </div>
      </aside>

      <main className="main">
        <header>
          <h2>Dashboard</h2>
          <p>Welcome back! Manage your shared expenses.</p>
        </header>

        <section className="hero">
          <div>
            <h1>Hello, Friend! 👋</h1>
            <p>Manage your shared expenses easily with SplitEasy.</p>
          </div>
          <span>💜</span>
        </section>
        <section className="panel group-setup">
          <h2>👥 Create Your Group</h2>

          <label>Group Name</label>
          <input
            type="text"
            placeholder="Enter group name"
            value={groupName}
            onChange={(e) => setGroupName(e.target.value)}
          />

          <label>Member Name</label>
          <input
            type="text"
            placeholder="Enter member name"
            value={memberName}
            onChange={(e) => setMemberName(e.target.value)}
          />

          <button onClick={addMember}>+ Add Member</button>

          <h3>Group Members ({members.length}/6)</h3>

          {members.map((member, index) => (
            <p key={index}>👤 {member}</p>
          ))}

          <button onClick={createGroup}>Create Group</button>

          {createdGroup && <h3>🎉 {createdGroup} Created Successfully!</h3>}
        </section>

        <section className="stats">
          <div className="card">
            <p>Total Expenses</p>
            <h2>₹{expenses.reduce((total, expense) => total + expense.amount, 0)}</h2>
          </div>
          <div className="card">
            <p>Your Share</p>
            <h2>
              ₹{members.length
                ? (expenses.reduce((total, expense) => total + expense.amount, 0) / members.length).toFixed(2)
                : 0}
            </h2>
          </div>
          <div className="card">
            <p>You Owe</p>
            <h2>
              ₹{members.length
                ? Math.max(
                  0,
                  expenses.reduce((total, expense) => total + expense.amount, 0) / members.length -
                  expenses.filter(expense => expense.paidBy === 'Pratik')
                    .reduce((total, expense) => total + expense.amount, 0)
                ).toFixed(2)
                : 0}
            </h2>
          </div>
          <div className="card">
            <p>You Are Owed</p>
            <h2>
              ₹{members.length
                ? Math.max(
                  0,
                  expenses.filter(expense => expense.paidBy === 'Pratik')
                    .reduce((total, expense) => total + expense.amount, 0) -
                  expenses.reduce((total, expense) => total + expense.amount, 0) / members.length
                ).toFixed(2)
                : 0}
            </h2>
          </div>
        </section>

        <section className="content">


          <div className="panel">
            <h2>➕ Add New Expense</h2>

            <label>Description</label>
            <input
              type="text"
              placeholder="e.g. Dinner"
              value={expenseDescription}
              onChange={(e) => setExpenseDescription(e.target.value)}
            />

            <label>Amount (₹)</label>
            <input
              type="number"
              placeholder="e.g. 900"
              value={expenseAmount}
              onChange={(e) => setExpenseAmount(e.target.value)}
            />

            <label>Paid By</label>
            <select
              value={paidBy}
              onChange={(e) => setPaidBy(e.target.value)}
            >
              <option value="">Select Member</option>
              {members.map((member, index) => (
                <option key={index} value={member}>
                  {member}
                </option>
              ))}
            </select>

            <button onClick={addExpense}>Add Expense</button>
          </div>

          <div className="panel">
            <h2>Recent Expenses</h2>

            {expenses.length === 0 ? (
              <p>No expenses added yet.</p>
            ) : (
              expenses.map((expense) => (
                <div className="expense" key={expense.id}>
                  <span>
                    {expense.description} - Paid by {expense.paidBy}
                  </span>

                  <strong>₹{expense.amount}</strong>

                  <button
                    className="delete-btn"
                    onClick={() => deleteExpense(expense.id)}
                  >
                    Delete
                  </button>
                </div>
              ))
            )}
          </div>

        </section>

        <section className="content">
          <div className="panel">
            <h2>👥 Our Group</h2>
            <div className="members">
              {members.map((member, index) => (
                <span key={index}>👤 {member}</span>
              ))}
            </div>
          </div>

          <div className="panel">
            <h2>⚖️ Balance Summary</h2>
            {members.map((member, index) => {
              const totalPaid = expenses
                .filter(expense => expense.paidBy === member)
                .reduce((total, expense) => total + expense.amount, 0);

              const totalExpense = expenses.reduce(
                (total, expense) => total + expense.amount, 0
              );

              const share = members.length ? totalExpense / members.length : 0;
              const balance = totalPaid - share;

              return (
                <p key={index}>
                  {member}
                  <strong className={balance >= 0 ? 'positive' : 'negative'}>
                    {balance >= 0 ? '+' : '-'}₹{Math.abs(balance).toFixed(2)}
                  </strong>
                </p>
              );
            })}
          </div>
        </section>

        <footer>
          SplitEasy • Share Expenses. Build Better Memories! 💜
        </footer>
      </main>
    </div >
  );
}

export default App;