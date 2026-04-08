# Expense Tracker Dashboard (SPA with Full-Stack CRUD)

## 1. Project Overview

The Expense Tracker Dashboard is a full-stack single-page web application (SPA) designed to help users efficiently manage their personal expenses. The application allows users to create, view, update, and delete expense records dynamically without reloading the page, ensuring a seamless and interactive user experience.

This system is built to simulate a real-world expense management tool, combining frontend interactivity with backend data persistence using a database.

---

## 2. Problem Statement

Managing daily expenses manually can be inefficient and error-prone. Many users lack a structured way to track spending patterns, categorise expenses, or analyse financial behaviour.

This application solves that problem by:

* Providing a structured interface to record expenses
* Allowing users to filter, search, and sort records
* Automatically generating meaningful summaries (e.g., total spending, monthly spending)
* Persisting data in a database for long-term use

---

## 3. Technical Stack

### Frontend

* React (Single Page Application)
* Vite
* CSS (custom styling)

### Backend

* Node.js
* Express.js

### Database

* MongoDB Atlas (cloud database)
* Mongoose (ODM)

### Additional Tools

* Axios (API communication)
* Nodemon (development server auto-restart)
* dotenv (environment variable management)

---

## 4. Key Features

### Core Features (CRUD on Database)

* Create new expense records
* Read all expense records from MongoDB
* Update existing expenses
* Delete expenses permanently

### Advanced Features (Business Logic)

* Real-time search by title or description
* Category-based filtering
* Date range filtering
* Sorting:

  * Latest / Oldest
  * Highest / Lowest amount
  * Alphabetical order
* Automatic summary calculations:

  * Total spending
  * Monthly spending
  * Last 7 days spending
  * Total number of entries
  * Highest expense
  * Top spending category

### User Experience (UX)

* Fully dynamic SPA (no page reloads)
* Inline validation (title, amount, date constraints)
* Visual feedback messages (success, edit state)
* Highlighted editing mode
* Empty state messages
* Responsive layout (desktop and mobile)
* Clean UI with consistent spacing, hierarchy, and typography

### Data Management

* MongoDB database persistence
* Data remains after page refresh
* API-driven architecture

---

## 5. System Architecture

The application follows a full-stack architecture:

* **Frontend (React)** handles UI rendering and user interactions
* **Backend (Express)** processes API requests
* **Database (MongoDB)** stores and manages expense data

Data flow:
User Action → React → API Request → Express Server → MongoDB → Response → UI Update

---

## 6. Folder Structure

```bash
expense-tracker-assignment/
├── client/
│   ├── src/
│   │   ├── App.jsx
│   │   ├── App.css
│   │   ├── main.jsx
│   │   └── index.css
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── controllers/
│   │   └── expenseController.js
│   ├── models/
│   │   └── Expense.js
│   ├── routes/
│   │   └── expenseRoutes.js
│   ├── .env
│   ├── server.js
│   └── package.json
└── README.md
```

---

## 7. How to Run the Application

### Step 1: Clone Repository

```bash
git clone <your-repository-link>
cd expense-tracker-assignment
```

### Step 2: Install Dependencies

Frontend:

```bash
cd client
npm install
```

Backend:

```bash
cd ../server
npm install
```

---

### Step 3: Configure Environment Variables

Create a `.env` file inside the `server` folder:

```env
MONGO_URI=your_mongodb_connection_string
PORT=5000
```

---

### Step 4: Run Backend Server

```bash
cd server
npm run dev
```

---

### Step 5: Run Frontend

Open a new terminal:

```bash
cd client
npm run dev
```

---

### Step 6: Access Application

Open browser:

```text
http://localhost:5173
```

---

## 8. Business Logic Explanation

The application includes meaningful business logic beyond basic CRUD:

* Input validation ensures:

  * Title is required and meaningful
  * Amount is a positive number
  * Date is required
* Filtering and search logic improves usability for large datasets
* Sorting options simulate real-world data exploration
* Summary metrics provide analytical insights:

  * Monthly trends
  * Recent spending behaviour
  * Category dominance

This ensures the system aligns with real-world financial tracking use cases.

---

## 9. User Experience Design

The application was designed with usability and clarity in mind:

* Minimal navigation (single-page interface)
* Immediate visual feedback on actions
* Consistent UI layout and spacing
* Responsive design for different screen sizes
* Accessible input fields and readable text contrast

The design avoids unnecessary steps and ensures smooth interaction flow.

---

## 10. Code Quality and Structure

* Clear separation of concerns:

  * Models (data schema)
  * Controllers (logic)
  * Routes (API endpoints)
* Clean and readable naming conventions
* Reusable functions (e.g., fetchExpenses)
* Error handling for API requests
* Validation logic implemented both in frontend and backend

This improves maintainability, scalability, and readability.

---

## 11. Challenges and Solutions

One challenge was transforming the application into a true single-page experience while maintaining multiple interactive features such as editing, filtering, and dynamic summaries. This was solved by managing state effectively in React and updating components without reloading the page.

Another challenge was implementing full CRUD operations with a database connection. This required integrating MongoDB Atlas with Express and structuring backend logic using models, controllers, and routes.

Additionally, improving user experience required careful UI design, including validation messages, feedback states, and responsive layouts.

---

## 12. Future Improvements

* User authentication (login system)
* Budget tracking and alerts
* Visual analytics (charts and graphs)
* Dark mode toggle
* Custom category creation

---

## 13. Author

Taekyun Kim
