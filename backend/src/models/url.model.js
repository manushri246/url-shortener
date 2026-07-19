const { DataTypes } = require('sequelize');
const sequelize = require('../config/db');

const Url = sequelize.define('Url', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  originalUrl: {
    type: DataTypes.TEXT,
    allowNull: false,
    field: 'original_url'
  },
  shortCode: {
    type: DataTypes.STRING(20),
    allowNull: false,
    unique: true,
    field: 'short_code'
  },
  customAlias: {
    type: DataTypes.STRING(50),
    unique: true,
    defaultValue: null,
    field: 'custom_alias'
  },
  clickCount: {
    type: DataTypes.INTEGER,
    defaultValue: 0,
    field: 'click_count'
  },
  isActive: {
    type: DataTypes.BOOLEAN,
    defaultValue: true,
    field: 'is_active'
  },
  expiresAt: {
    type: DataTypes.DATE,
    defaultValue: null,
    field: 'expires_at'
  },
  lastAccessedAt: {
    type: DataTypes.DATE,
    defaultValue: null,
    field: 'last_accessed_at'
  }
}, {
  tableName: 'urls'
});

module.exports = Url;
