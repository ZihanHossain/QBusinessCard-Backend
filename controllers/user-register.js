const sql = require('mssql');
const { hashPassword } = require('../helpers/password-hash');

async function userRegisterPlugin(fastify, options) {
    fastify.post('/', async (request, reply) => {
        const { sqId, password, active } = request.body;

        if (!sqId || !password) {
            return reply.code(400).send({ message: 'sqId and password are required' });
        }

        // Hash the password before storing it
        let hashedPassword;
        try {
            hashedPassword = await hashPassword(password);
        } catch (err) {
            return reply.code(500).send({ message: 'Error hashing password' });
        }

        try {
            // Check if sqId already exists
            const checkResult = await fastify.mssql.request()
                .input('sqId', sql.VarChar, sqId)
                .query('SELECT id FROM LoginInfo WHERE SqId = @sqId');
            if (checkResult.recordset.length > 0) {
                return reply.code(409).send({ message: 'sqId already exists' });
            }

            // Insert new user and get inserted id
            const result = await fastify.mssql.request()
                .input('sqId', sql.VarChar, sqId)
                .input('password', sql.VarChar, hashedPassword)
                .input('active', sql.Bit, active ? 1 : 0)
                .query('INSERT INTO LoginInfo (SqId, Password, Active) OUTPUT INSERTED.id VALUES (@sqId, @password, @active)');

            if (!result.recordset || result.recordset.length === 0) {
                return reply.code(500).send({ message: 'User registration failed' });
            }

            const userId = result.recordset[0].id;
            const tokens = fastify.signPair({ userId, sqId });
            return reply.code(201).send({ message: 'User registered successfully', tokens });
        } catch (err) {
            console.error('User registration error:', err);
            return reply.code(500).send({ message: 'Internal server error' });
        }
    });
}

module.exports = userRegisterPlugin;