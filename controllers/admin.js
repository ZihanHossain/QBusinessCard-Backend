const sql = require('mssql');

async function adminRoutes(fastify, options) {
  // Apply authentication middleware to all admin routes
  fastify.addHook('preHandler', fastify.authenticate);

  fastify.get('/get-all-employees', async (request, reply) => {
    const result = await fastify.mssql.request().query('SELECT * FROM EmployeeDetails');
    return { message: 'Employees retrieved successfully', data: result.recordset };
  });

  fastify.get('/get-office-locations', async (request, reply) => {
    const result = await fastify.mssql.request().query('SELECT * FROM OfficeAddresses');
    return { message: 'Office codes retrieved successfully', data: result.recordset };
  });

  fastify.get('/get-all-cards', async (request, reply) => {
    const result = await fastify.mssql.request().query('SELECT * FROM CardDetails');
    return { message: 'Cards retrieved successfully', data: result.recordset };
  });

  fastify.post('/assign-card-to-employee', async (request, reply) => {
    const {sqId, cardId} = request.body;
    const result = await fastify.mssql.request()
      .input('sqid', sql.VarChar, sqId)
      .input('cardId', sql.VarChar, cardId)
      .query('UPDATE EmployeeDetails SET CardId = @cardId WHERE SQID = @sqid');
    return { message: 'Card assigned to employee successfully' };
  });

  fastify.post('/create-employee-details', async (request, reply) => {
      const {sqid, firstName, lastName, email, phone, company, department, designation, gender, officeCode, webLink, webLinkVisibility, linkedInLink, linkedInLinkVisibility} = request.body;
      const result = await fastify.mssql.request()
      .input('sqid', sql.VarChar, sqid)
      .input('firstName', sql.VarChar, firstName)
      .input('lastName', sql.VarChar, lastName)
      .input('email', sql.VarChar, email)
      .input('phone', sql.VarChar, phone)
      .input('company', sql.VarChar, company)
      .input('department', sql.VarChar, department)
      .input('designation', sql.VarChar, designation)
      .input('gender', sql.VarChar, gender)
      .input('officeCode', sql.VarChar, officeCode)
      .input('webLink', sql.VarChar, webLink)
      .input('webLinkVisibility', sql.Bit, webLinkVisibility)
      .input('linkedInLink', sql.VarChar, linkedInLink)
      .input('linkedInLinkVisibility', sql.Bit, linkedInLinkVisibility)
      .query(`INSERT INTO EmployeeDetails (sqid, firstName, lastName, email, phone, company, department, designation, gender, officeCode, webLink, webLinkVisibility, linkedInLink, LinkedInLinkVisibility)
      VALUES (@sqid, @firstName, @lastName, @email, @phone, @company, @department, @designation, @gender, @officeCode, @webLink, @webLinkVisibility, @linkedInLink, @linkedInLinkVisibility)`);
      
      return { message: 'Employee details created successfully', data: result };
  });

  fastify.post('/edit-employee-details', async (request, reply) => {
    const {
        sqid, firstName, lastName, email, phone, company, department,
        designation, gender, officeCode, webLink, webLinkVisibility,
        linkedInLink, linkedInLinkVisibility
    } = request.body;

    // Perform the update
    const updateResult = await fastify.mssql.request()
        .input('sqid', sql.VarChar, sqid)
        .input('firstName', sql.VarChar, firstName)
        .input('lastName', sql.VarChar, lastName)
        .input('email', sql.VarChar, email)
        .input('phone', sql.VarChar, phone)
        .input('company', sql.VarChar, company)
        .input('department', sql.VarChar, department)
        .input('designation', sql.VarChar, designation)
        .input('gender', sql.VarChar, gender)
        .input('officeCode', sql.VarChar, officeCode)
        .input('webLink', sql.VarChar, webLink)
        .input('webLinkVisibility', sql.Bit, webLinkVisibility)
        .input('linkedInLink', sql.VarChar, linkedInLink)
        .input('linkedInLinkVisibility', sql.Bit, linkedInLinkVisibility)
        .query(`UPDATE EmployeeDetails SET
            firstName = @firstName,
            lastName = @lastName,
            email = @email,
            phone = @phone,
            company = @company,
            department = @department,
            designation = @designation,
            gender = @gender,
            officeCode = @officeCode,
            webLink = @webLink,
            webLinkVisibility = @webLinkVisibility,
            linkedInLink = @linkedInLink,
            LinkedInLinkVisibility = @linkedInLinkVisibility
            WHERE sqid = @sqid`);

    if (updateResult.rowsAffected[0] === 0) {
        return reply.code(404).send({ message: 'Employee not found' });
    }

    // Fetch and return the updated employee details
    const selectResult = await fastify.mssql.request()
        .input('sqid', sql.VarChar, sqid)
        .query('SELECT * FROM EmployeeDetails WHERE sqid = @sqid');

    return {
        message: 'Employee details updated successfully',
        data: selectResult.recordset[0]
    };
  });

  fastify.post('/admin', async (request, reply) => {
    // Your logic to create admin data
    return { message: 'Admin data created' };
  }); 
}

module.exports = adminRoutes;