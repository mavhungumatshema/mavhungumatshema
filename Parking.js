// # ParkingSystem — React Frontend + Node.js (Express) REST API starter

//This single-file project scaffold contains the essential files and code to run a modern React frontend with a Node.js + Express REST API backend that connects to a MySQL database (the normalized schema you already have).

//Below you'll find:
//- Project structure
//- SQL for database (same normalized schema)
//- Backend: `server/` (Express routes for Customers, Tickets, Payments)
//- Frontend: `client/` (React components: App.js, api.js, pages)
//- Run instructions



## Project structure

```
parking-system/
├─ server/
│  ├─ package.json
│  ├─ .env.example
│  ├─ server.js
│  ├─ db.js
│  ├─ routes/
│  │  ├─ customers.js
│  │  ├─ tickets.js
│  │  └─ payments.js
│  └─ controllers/
│     ├─ customersController.js
│     ├─ ticketsController.js
│     └─ paymentsController.js
└─ client/
   ├─ package.json
   ├─ public/
   └─ src/
      ├─ index.js
      ├─ App.js
      ├─ api.js
      ├─ components/
      │   ├─ CustomerForm.js
      │   ├─ IssueTicketForm.js
      │   ├─ TicketsList.js
      │   └─ PaymentForm.js
      └─ styles.css
```

---

## SQL (MySQL) - run this in your DB server

```sql
CREATE DATABASE IF NOT EXISTS ParkingSystem;
USE ParkingSystem;

CREATE TABLE IF NOT EXISTS Customers (
    CustomerID INT PRIMARY KEY AUTO_INCREMENT,
    CustomerName VARCHAR(100) NOT NULL,
    VehicleRegNumber VARCHAR(20) NOT NULL,
    Email VARCHAR(150),
    PhoneNumber VARCHAR(20),
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS ParkingTickets (
    TicketID INT PRIMARY KEY AUTO_INCREMENT,
    CustomerID INT NOT NULL,
    ParkingBay VARCHAR(50) NOT NULL,
    IssueDateTime DATETIME NOT NULL,
    ExpiryDateTime DATETIME NOT NULL,
    AmountCharged DECIMAL(10,2) NOT NULL,
    PaymentStatus ENUM('Paid','Unpaid','Partially Paid') DEFAULT 'Unpaid',
    Notes TEXT,
    CreatedAt TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (CustomerID) REFERENCES Customers(CustomerID) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS Payments (
    PaymentID INT PRIMARY KEY AUTO_INCREMENT,
    TicketID INT NOT NULL,
    PaymentAmount DECIMAL(10,2) NOT NULL,
    PaymentDate DATETIME DEFAULT CURRENT_TIMESTAMP,
    PaymentMethod ENUM('Cash','Credit Card','Debit Card','Online Transfer','Mobile Payment') NOT NULL,
    TransactionReference VARCHAR(100),
    FOREIGN KEY (TicketID) REFERENCES ParkingTickets(TicketID) ON DELETE CASCADE
);
```

---

# SERVER (Node.js + Express)

## server/package.json

```json
{
  "name": "parking-system-server",
  "version": "1.0.0",
  "main": "server.js",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "cors": "^2.8.5",
    "dotenv": "^16.0.0",
    "express": "^4.18.2",
    "mysql2": "^3.2.0"
  },
  "devDependencies": {
    "nodemon": "^2.0.22"
  }
}
```

## server/.env.example

```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=
DB_NAME=ParkingSystem
PORT=5000
```

## server/db.js

```js
const mysql = require('mysql2/promise');
const dotenv = require('dotenv');
dotenv.config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'ParkingSystem',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

module.exports = pool;
```

## server/server.js

```js
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const customersRouter = require('./routes/customers');
const ticketsRouter = require('./routes/tickets');
const paymentsRouter = require('./routes/payments');

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/customers', customersRouter);
app.use('/api/tickets', ticketsRouter);
app.use('/api/payments', paymentsRouter);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
```

## server/routes/customers.js

```js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/customersController');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);
router.delete('/:id', ctrl.delete);

module.exports = router;
```

## server/controllers/customersController.js

```js
const db = require('../db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM Customers ORDER BY CreatedAt DESC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.getById = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await db.query('SELECT * FROM Customers WHERE CustomerID = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Customer not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.create = async (req, res) => {
  const { CustomerName, VehicleRegNumber, Email, PhoneNumber } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO Customers (CustomerName, VehicleRegNumber, Email, PhoneNumber) VALUES (?,?,?,?)',
      [CustomerName, VehicleRegNumber, Email, PhoneNumber]
    );
    const insertedId = result.insertId;
    const [rows] = await db.query('SELECT * FROM Customers WHERE CustomerID = ?', [insertedId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { CustomerName, VehicleRegNumber, Email, PhoneNumber } = req.body;
  try {
    await db.query(
      'UPDATE Customers SET CustomerName=?, VehicleRegNumber=?, Email=?, PhoneNumber=? WHERE CustomerID=?',
      [CustomerName, VehicleRegNumber, Email, PhoneNumber, id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.delete = async (req, res) => {
  const id = req.params.id;
  try {
    await db.query('DELETE FROM Customers WHERE CustomerID=?', [id]);
    res.json({ message: 'Deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};
```

## server/routes/tickets.js

```js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/ticketsController');

router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getById);
router.post('/', ctrl.create);
router.put('/:id', ctrl.update);

module.exports = router;
```

## server/controllers/ticketsController.js

```js
const db = require('../db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT t.*, c.CustomerName, c.VehicleRegNumber
       FROM ParkingTickets t
       JOIN Customers c ON t.CustomerID = c.CustomerID
       ORDER BY t.IssueDateTime DESC
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.getById = async (req, res) => {
  const id = req.params.id;
  try {
    const [rows] = await db.query('SELECT * FROM ParkingTickets WHERE TicketID = ?', [id]);
    if (!rows.length) return res.status(404).json({ error: 'Ticket not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.create = async (req, res) => {
  const { CustomerID, ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, Notes } = req.body;
  try {
    const [result] = await db.query(
      `INSERT INTO ParkingTickets (CustomerID, ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, Notes)
       VALUES (?,?,?,?,?,?)`,
      [CustomerID, ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, Notes]
    );
    const [rows] = await db.query('SELECT * FROM ParkingTickets WHERE TicketID = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.update = async (req, res) => {
  const id = req.params.id;
  const { ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, PaymentStatus, Notes } = req.body;
  try {
    await db.query(
      'UPDATE ParkingTickets SET ParkingBay=?, IssueDateTime=?, ExpiryDateTime=?, AmountCharged=?, PaymentStatus=?, Notes=? WHERE TicketID=?',
      [ParkingBay, IssueDateTime, ExpiryDateTime, AmountCharged, PaymentStatus, Notes, id]
    );
    res.json({ message: 'Updated' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};
```

## server/routes/payments.js

```js
const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/paymentsController');

router.get('/', ctrl.getAll);
router.post('/', ctrl.create);

module.exports = router;
```

## server/controllers/paymentsController.js

```js
const db = require('../db');

exports.getAll = async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.*, t.TicketID, t.CustomerID, c.VehicleRegNumber
       FROM Payments p
       JOIN ParkingTickets t ON p.TicketID = t.TicketID
       JOIN Customers c ON t.CustomerID = c.CustomerID
       ORDER BY p.PaymentDate DESC`
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};

exports.create = async (req, res) => {
  const { TicketID, PaymentAmount, PaymentMethod, TransactionReference } = req.body;
  try {
    // insert payment
    const [result] = await db.query(
      'INSERT INTO Payments (TicketID, PaymentAmount, PaymentMethod, TransactionReference) VALUES (?,?,?,?)',
      [TicketID, PaymentAmount, PaymentMethod, TransactionReference]
    );

    // update ticket status (simple logic: mark Paid if payment amount >= ticket amount)
    const [ticketRows] = await db.query('SELECT AmountCharged FROM ParkingTickets WHERE TicketID = ?', [TicketID]);
    if (ticketRows.length) {
      const ticketAmount = parseFloat(ticketRows[0].AmountCharged);
      // sum payments
      const [paymentsSumRows] = await db.query('SELECT IFNULL(SUM(PaymentAmount),0) AS paid FROM Payments WHERE TicketID = ?', [TicketID]);
      const paidSoFar = parseFloat(paymentsSumRows[0].paid);
      let newStatus = 'Partially Paid';
      if (paidSoFar >= ticketAmount) newStatus = 'Paid';
      else if (paidSoFar === 0) newStatus = 'Unpaid';

      await db.query('UPDATE ParkingTickets SET PaymentStatus = ? WHERE TicketID = ?', [newStatus, TicketID]);
    }

    const [rows] = await db.query('SELECT * FROM Payments WHERE PaymentID = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'Database error' });
  }
};
```

---

# CLIENT (React)

We'll keep the React app minimal and easy to extend. Use `create-react-app` or Vite—this example assumes CRA for simplicity.

## client/package.json (dependencies)

```json
{
  "name": "parking-system-client",
  "version": "1.0.0",
  "private": true,
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1"
  },
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build"
  }
}
```

## client/src/api.js

```js
const API_BASE = process.env.REACT_APP_API_BASE || 'http://localhost:5000/api';

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw { status: res.status, ...err };
  }
  return res.json();
}

export const customers = {
  list: () => request('/customers'),
  get: (id) => request(`/customers/${id}`),
  create: (data) => request('/customers', { method: 'POST', body: JSON.stringify(data) })
};

export const tickets = {
  list: () => request('/tickets'),
  get: (id) => request(`/tickets/${id}`),
  create: (data) => request('/tickets', { method: 'POST', body: JSON.stringify(data) }),
  update: (id, data) => request(`/tickets/${id}`, { method: 'PUT', body: JSON.stringify(data) })
};

export const payments = {
  list: () => request('/payments'),
  create: (data) => request('/payments', { method: 'POST', body: JSON.stringify(data) })
};
```

## client/src/index.js

```js
import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles.css';

createRoot(document.getElementById('root')).render(<App />);
```

## client/src/App.js

```js
import React, { useEffect, useState } from 'react';
import { customers, tickets, payments } from './api';
import CustomerForm from './components/CustomerForm';
import IssueTicketForm from './components/IssueTicketForm';
import TicketsList from './components/TicketsList';
import PaymentForm from './components/PaymentForm';

function App() {
  const [customerList, setCustomerList] = useState([]);
  const [ticketList, setTicketList] = useState([]);

  const load = async () => {
    try {
      const c = await customers.list();
      setCustomerList(c);
      const t = await tickets.list();
      setTicketList(t);
    } catch (err) {
      console.error(err);
    }
  };

  useEffect(() => { load(); }, []);

  return (
    <div className="container">
      <h1>Parking Management (React)</h1>
      <div className="grid">
        <div className="card">
          <h3>Add Customer</h3>
          <CustomerForm onAdded={load} />
        </div>
        <div className="card">
          <h3>Issue Ticket</h3>
          <IssueTicketForm customers={customerList} onIssued={load} />
        </div>
        <div className="card">
          <h3>Record Payment</h3>
          <PaymentForm tickets={ticketList} onPaid={load} />
        </div>
      </div>

      <div style={{marginTop:20}}>
        <h2>All Tickets</h2>
        <TicketsList tickets={ticketList} />
      </div>
    </div>
  );
}

export default App;
```

## client/src/components/CustomerForm.js

```js
import React, { useState } from 'react';
import { customers } from '../api';

export default function CustomerForm({ onAdded }) {
  const [form, setForm] = useState({ CustomerName:'', VehicleRegNumber:'', Email:'', PhoneNumber:'' });

  const handle = e => setForm({...form, [e.target.name]: e.target.value});
  const submit = async (e) => {
    e.preventDefault();
    try {
      await customers.create(form);
      setForm({ CustomerName:'', VehicleRegNumber:'', Email:'', PhoneNumber:'' });
      if (onAdded) onAdded();
    } catch (err) { console.error(err); alert('Error adding customer'); }
  };

  return (
    <form onSubmit={submit}>
      <input name="CustomerName" placeholder="Name" value={form.CustomerName} onChange={handle} required />
      <input name="VehicleRegNumber" placeholder="Vehicle Reg" value={form.VehicleRegNumber} onChange={handle} required />
      <input name="Email" placeholder="Email" value={form.Email} onChange={handle} />
      <input name="PhoneNumber" placeholder="Phone" value={form.PhoneNumber} onChange={handle} />
      <button type="submit">Add</button>
    </form>
  );
}
```

## client/src/components/IssueTicketForm.js

```js
import React, { useState } from 'react';
import { tickets } from '../api';

export default function IssueTicketForm({ customers=[], onIssued }) {
  const [form, setForm] = useState({ CustomerID:'', ParkingBay:'', IssueDateTime:'', ExpiryDateTime:'', AmountCharged:'', Notes:'' });

  const handle = e => setForm({...form, [e.target.name]: e.target.value});
  const submit = async (e) => {
    e.preventDefault();
    try {
      await tickets.create(form);
      setForm({ CustomerID:'', ParkingBay:'', IssueDateTime:'', ExpiryDateTime:'', AmountCharged:'', Notes:'' });
      if (onIssued) onIssued();
    } catch (err) { console.error(err); alert('Error issuing ticket'); }
  };

  return (
    <form onSubmit={submit}>
      <select name="CustomerID" value={form.CustomerID} onChange={handle} required>
        <option value="">Select Customer</option>
        {customers.map(c => <option key={c.CustomerID} value={c.CustomerID}>{c.CustomerName} — {c.VehicleRegNumber}</option>)}
      </select>
      <input name="ParkingBay" placeholder="Parking Bay" value={form.ParkingBay} onChange={handle} required />
      <label>Issue Date</label>
      <input type="datetime-local" name="IssueDateTime" value={form.IssueDateTime} onChange={handle} required />
      <label>Expiry Date</label>
      <input type="datetime-local" name="ExpiryDateTime" value={form.ExpiryDateTime} onChange={handle} required />
      <input name="AmountCharged" placeholder="Amount" type="number" step="0.01" value={form.AmountCharged} onChange={handle} required />
      <textarea name="Notes" placeholder="Notes" value={form.Notes} onChange={handle}></textarea>
      <button type="submit">Issue</button>
    </form>
  );
}
```

## client/src/components/PaymentForm.js

```js
import React, { useState } from 'react';
import { payments } from '../api';

export default function PaymentForm({ tickets=[], onPaid }) {
  const [form, setForm] = useState({ TicketID:'', PaymentAmount:'', PaymentMethod:'Cash', TransactionReference:'' });
  const handle = e => setForm({...form, [e.target.name]: e.target.value});
  const submit = async (e) => {
    e.preventDefault();
    try {
      await payments.create(form);
      setForm({ TicketID:'', PaymentAmount:'', PaymentMethod:'Cash', TransactionReference:'' });
      if (onPaid) onPaid();
    } catch (err) { console.error(err); alert('Error recording payment'); }
  };

  return (
    <form onSubmit={submit}>
      <select name="TicketID" value={form.TicketID} onChange={handle} required>
        <option value="">Select Ticket</option>
        {tickets.map(t => <option key={t.TicketID} value={t.TicketID}>#{t.TicketID} — {t.VehicleRegNumber} — {t.AmountCharged}</option>)}
      </select>
      <input name="PaymentAmount" placeholder="Amount" type="number" step="0.01" value={form.PaymentAmount} onChange={handle} required />
      <select name="PaymentMethod" value={form.PaymentMethod} onChange={handle}>
        <option>Cash</option>
        <option>Credit Card</option>
        <option>Debit Card</option>
        <option>Online Transfer</option>
        <option>Mobile Payment</option>
      </select>
      <input name="TransactionReference" placeholder="Reference" value={form.TransactionReference} onChange={handle} />
      <button type="submit">Record Payment</button>
    </form>
  );
}
```

## client/src/components/TicketsList.js

```js
import React from 'react';

export default function TicketsList({ tickets=[] }) {
  return (
    <table className="tickets">
      <thead>
        <tr>
          <th>TicketID</th>
          <th>Customer</th>
          <th>Vehicle</th>
          <th>Bay</th>
          <th>Issue</th>
          <th>Expiry</th>
          <th>Amount</th>
          <th>Status</th>
        </tr>
      </thead>
      <tbody>
        {tickets.map(t => (
          <tr key={t.TicketID}>
            <td>{t.TicketID}</td>
            <td>{t.CustomerName}</td>
            <td>{t.VehicleRegNumber}</td>
            <td>{t.ParkingBay}</td>
            <td>{new Date(t.IssueDateTime).toLocaleString()}</td>
            <td>{new Date(t.ExpiryDateTime).toLocaleString()}</td>
            <td>{t.AmountCharged}</td>
            <td>{t.PaymentStatus}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
```

## client/src/styles.css

```css
body { font-family: Inter, Arial, sans-serif; padding: 20px; background:#f6f7fb; }
.container { max-width: 1100px; margin: 0 auto; }
.grid { display:flex; gap:20px; }
.card { background:white; padding:16px; border-radius:8px; box-shadow: 0 4px 12px rgba(0,0,0,0.06); flex:1 }
input, select, textarea { display:block; width:100%; padding:8px; margin:6px 0; box-sizing:border-box }
button { padding:8px 12px; border-radius:6px; cursor:pointer }
.tickets { width:100%; border-collapse:collapse; }
.tickets th, .tickets td { border:1px solid #e6e6e6; padding:8px }
```

---

# How to run (quick setup)

1. Create DB and run the SQL above.
2. Start backend:
   - `cd server`
   - copy `.env.example` to `.env` and set DB credentials
   - `npm install`
   - `npm run dev` (or `npm start`)
3. Start frontend:
   - `cd client`
   - `npm install`
   - set `REACT_APP_API_BASE` in `.env` if your API is not `http://localhost:5000/api`
   - `npm start`

---

# Next steps / Improvements you can make

- Add authentication (admin users) and role-based access
- Add pagination, searching and filters on tickets
- Integrate a real online payments provider (Stripe/PayFast) for secure card payments
- Add input validation & better error handling (both client & server)
- Add file export / PDF ticket printing
- Switch to a query builder (Knex) or ORM (Prisma/TypeORM) for safer migrations

---

If you want, I can now:
- generate these files into a downloadable ZIP; or
- convert the backend to PHP (Laravel or plain PHP + Slim) instead of Node.js; or
- scaffold a Vite + React + TypeScript frontend.

Tell me which next step you want and I will produce the files or a downloadable package.
