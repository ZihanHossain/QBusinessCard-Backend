const sql = require('mssql');

async function cardRoutes(fastify, options) {
  fastify.get('/getCardData', async (request, reply) => {
    const { cardId } = request.query; // Destructure cardId from query parameters
    
    const result = await fastify.mssql.request().input('CardId', sql.VarChar, cardId).query('EXEC GetEmployeeInfoByCard @CardId');
    if (result.recordset.length === 0) {
      return reply.status(404).send({ isSuccess: 'False', message: 'Card not found.' });
    }else {
      return { isSuccess: 'True', message: 'Card found.', data: result.recordset[0] };
    }
  });

  fastify.post('/card', async (request, reply) => {
    // Your logic to create a card
    return { message: 'Card created' };
  });
}

module.exports = cardRoutes;