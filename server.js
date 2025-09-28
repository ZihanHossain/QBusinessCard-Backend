require("dotenv").config();
const fastify = require('fastify')({ logger: true });
const dbConnector = require('./db');
const cors = require('@fastify/cors');
const authPlugin = require("./middlewares/auth");

const userRegisterPlugin = require("./controllers/user-register");
const loginPlugin = require("./controllers/login");
const cardRoutes = require('./controllers/card');
const adminRoutes = require('./controllers/admin');

fastify.register(cors, { 
  origin: true // Allow all origins. For production, set this to your frontend's URL.
});
fastify.register(dbConnector);
fastify.register(cardRoutes, {prefix: '/api/card'});
fastify.register(authPlugin, {
  exclude: ['/api/login', '/api/card'] // Exclude login and greet routes from auth
});

// Register admin routes after auth plugin to ensure they are protected
fastify.after(() => {
  fastify.register(userRegisterPlugin, {prefix: '/api/user-register'});
  fastify.register(loginPlugin, {prefix: '/api/login'});
  fastify.register(adminRoutes, {prefix: '/api/admin'});
});

//Start the server
const start = async () => {
  try {
    await fastify.listen({ port: 5000, host: '0.0.0.0' });
    fastify.log.info(`Server listening on ${fastify.server.address().port}`);
  } catch (err) {
    fastify.log.error(err);
    process.exit(1);
  }
}

start();