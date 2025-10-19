const { Sequelize } = require('sequelize');

// Create a database connection
const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: './database.sqlite', // SQLite file
    logging: false, // Set to true to log SQL queries
});

module.exports = sequelize;
