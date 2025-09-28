// auth.js
const fp = require("fastify-plugin");
const jwt = require("@fastify/jwt");

async function authPlugin(fastify, opts) {
  const {
    JWT_ACCESS_SECRET,
    JWT_ACCESS_EXPIRES,
    JWT_REFRESH_SECRET,
    JWT_REFRESH_EXPIRES,
  } = process.env;

  // Register JWT plugin (for access tokens)
  fastify.register(jwt, {
    secret: JWT_ACCESS_SECRET,
    sign: { expiresIn: JWT_ACCESS_EXPIRES },
    decode: { complete: true },
  });

  // Middleware for verifying access tokens
  fastify.decorate("authenticate", async function (request, reply) {
    try {
      await request.jwtVerify();
    } catch (err) {
      reply.code(401).send({ message: "Invalid or expired token" });
    }
  });

  // Utility for generating access + refresh tokens
  fastify.decorate("signPair", (payload) => {
    const accessToken = fastify.jwt.sign(payload, {
      expiresIn: JWT_ACCESS_EXPIRES,
    });

    const refreshToken = fastify.jwt.sign(payload, {
      secret: JWT_REFRESH_SECRET,
      expiresIn: JWT_REFRESH_EXPIRES,
    });

    return { accessToken, refreshToken };
  });
}

module.exports = fp(authPlugin);
