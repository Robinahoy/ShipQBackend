const { PrismaClient } = require('../generated/prisma');



require('dotenv').config(); // Load environment variables from a .env file

const ENV = process.env.NODE_ENV || 'development'; // Default to 'development' if no NODE_ENV is set



const config = {
  development: {    
    db: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      user: process.env.DB_USER || 'dev_user',
      password: process.env.DB_PASSWORD || 'dev_password',
      database: process.env.DB_NAME 
    },
    server: {
      port: process.env.SERVER_PORT || 3000
    },
    // Add other environment-specific configurations here
  },

  preproduction: {
    db: {
      host: process.env.PREPROD_DB_HOST,
      port: process.env.PREPROD_DB_PORT || 5432,
      user: process.env.PREPROD_DB_USER,
      password: process.env.PREPROD_DB_PASSWORD,
      database: process.env.PREPROD_DB_NAME
    },
    server: {
      port: process.env.PREPROD_SERVER_PORT || 3001
    }
  },

  production: {
    db: {
      host: process.env.PROD_DB_HOST,
      port: process.env.PROD_DB_PORT || 5432,
      user: process.env.PROD_DB_USER,
      password: process.env.PROD_DB_PASSWORD,
      database: process.env.PROD_DB_NAME
    },
    server: {
      port: process.env.PROD_SERVER_PORT || 8000
    }
  }
};

// module.exports = config;

//prisma config

const prisma = new PrismaClient();

module.exports = {
    config, // all environments
    prisma
  }