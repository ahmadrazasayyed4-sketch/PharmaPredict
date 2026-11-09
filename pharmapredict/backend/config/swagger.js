const swaggerJsdoc = require('swagger-jsdoc')

const options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title:       'PharmaPredict API',
      version:     '1.0.0',
      description: 'REST API for PharmaPredict — AI-powered Pharmacy Inventory Management System',
    },
    servers: [
      { url: 'http://localhost:5000/api', description: 'Development' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type:         'http',
          scheme:       'bearer',
          bearerFormat: 'JWT',
        },
      },
    },
    security: [{ bearerAuth: [] }],
    tags: [
      { name: 'Auth',       description: 'Authentication endpoints' },
      { name: 'Medicines',  description: 'Medicine CRUD' },
      { name: 'Sales',      description: 'Sales management' },
      { name: 'Purchases',  description: 'Purchase management' },
      { name: 'Suppliers',  description: 'Supplier management' },
      { name: 'Customers',  description: 'Customer management' },
      { name: 'Users',      description: 'User management (admin only)' },
      { name: 'Alerts',     description: 'Inventory alerts' },
      { name: 'Dashboard',  description: 'Dashboard statistics' },
      { name: 'Reports',    description: 'Business reports' },
      { name: 'Forecast',   description: 'AI sales forecasting' },
    ],
  },
  apis: ['./routes/*.js', './controllers/*.js'],
}

module.exports = swaggerJsdoc(options)
