const { varifyPassword } = require('../helpers/password-hash');

async function loginPlugin(fastify, options) {
        fastify.post('/', async (request, reply) => {
            const { sqId, password } = request.body;

        if (!sqId || !password) {
            return reply.code(400).send({ message: 'sqId and password are required' });
        }

        try {
            // Use Fastify's decorated mssql pool
            const pool = fastify.mssql;
            const result = await pool.request()
                .input('sqId', sqId)
                .query('SELECT id, sqId, password FROM LoginInfo WHERE sqId = @sqId');
            const user = result.recordset[0];

            if (!user) {
                return reply.code(401).send({ message: 'Invalid sqId or password' });
            }

            const isPasswordValid = await varifyPassword(password, user.password);
            if (!isPasswordValid) {
                return reply.code(401).send({ message: 'Invalid sqId or password' });
            }

            // Use fastify.signPair to generate tokens
            const tokens = fastify.signPair({ userId: user.id, sqId: user.sqId });
            return reply.code(200).send({ message: 'Login successful', tokens });

        } catch (err) {
            console.error('Login error:', err);
            return reply.code(500).send({ message: 'Internal server error' });
        }
    })
}

module.exports = loginPlugin;