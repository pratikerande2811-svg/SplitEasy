SplitEasy 💸

A full-stack expense-sharing application that helps users manage group members, track shared expenses, and simplify expense management.

🚀 Features

- Create and manage group members
- Add and delete members
- Add and delete expenses
- Track who paid for each expense
- Validate expense details
- Prevent duplicate members
- Store data permanently in MongoDB Atlas
- Loading and error handling
- Responsive and user-friendly interface

🛠️ Tech Stack

Frontend

- React.js
- Vite
- CSS

Backend

- Node.js
- Express.js
- MongoDB Atlas
- Mongoose

📁 Project Structure

SplitEasy/
├── server/
│   ├── models/
│   ├── routes/
│   ├── .env
│   └── server.js
├── src/
├── public/
├── package.json
└── README.md

⚙️ Installation and Setup

1. Clone the repository

git clone https://github.com/pratikerande2811-svg/SplitEasy.git
cd SplitEasy

2. Install frontend dependencies

npm install

3. Setup backend

cd server
npm install

Create a ".env" file inside the server folder and add your MongoDB connection string:

MONGO_URI=your_mongodb_connection_string

4. Start the backend

node server.js

5. Start the frontend

Open another terminal in the frontend project folder:

npm run dev

🌐 Live Demo

https://spliteasy-app-five.vercel.app/

👨‍💻 Developer

SplitEasy – Full Stack Expense Sharing Project