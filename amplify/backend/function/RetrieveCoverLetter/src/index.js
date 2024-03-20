// Assuming app.js exports a function named handler
const { handler: queryHandler } = require('./app');

exports.handler = queryHandler;
