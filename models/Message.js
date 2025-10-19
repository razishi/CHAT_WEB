const { DataTypes } = require('sequelize');
const sequelize = require('../database');

const Message = sequelize.define('Message', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true,
    },
    userId: {  // ✅ Ensure messages store `userId`
        type: DataTypes.INTEGER,
        allowNull: false,
    },
    username: { // ✅ Ensure messages store `username`
        type: DataTypes.STRING,
        allowNull: false,
    },
    text: {
        type: DataTypes.TEXT,
        allowNull: false,
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW,
    }
});

// Sync model with database
sequelize.sync();

module.exports = Message;
