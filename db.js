const fp = require('fastify-plugin');
const sql = require('mssql');

async function dbConnector(fastify, options) {
  const pool = await sql.connect({
    user: 'sa',
    password: 'sqadmin@125',
    server: '20.205.172.60', 
    port: 1435, 
    database: 'QBusinessCard',
    options: {
      encrypt: true, // set to true if using Azure
      trustServerCertificate: true // for local dev/self-signed certs
    }
  });

  fastify.decorate('mssql', pool);
}

module.exports = fp(dbConnector);