const express = require('express');
const path = require('path');
const cookieParser = require('cookie-parser');
const logger = require('morgan');
const session = require('express-session');
const SequelizeStore = require('connect-session-sequelize')(session.Store);
const sequelize = require('./database'); // SQLite3 Database Connection

// Import Routes
const indexRouter = require('./routes/index');
const registerRouter = require('./routes/register');
const loginRouter = require('./routes/login');
const chatRouter = require('./routes/chat');
const logoutRouter = require('./routes/logout');

const app = express();

// ✅ Set EJS as the View Engine
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

// ✅ Middleware
app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true })); // Required for form data
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// ✅ Configure Sessions (Stored in SQLite)
app.use(session({
  secret: 'your_secret_key', // Change this to a secure secret
  resave: false,
  saveUninitialized: false,
  store: new SequelizeStore({ db: sequelize }),
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 1-day expiration
}));

// ✅ Routes
app.use('/', indexRouter);
app.use('/register', registerRouter);
app.use('/login', loginRouter);
app.use('/chat', chatRouter);
app.use('/logout', logoutRouter);

// ✅ Sync Database (Ensure tables exist)
sequelize.sync()
    .then(() => console.log('Database & tables synced!'))
    .catch(err => console.error('Error syncing database:', err));

module.exports = app;
