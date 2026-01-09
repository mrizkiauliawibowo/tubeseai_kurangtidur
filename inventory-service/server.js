const express = require('express');
const { ApolloServer } = require('apollo-server-express');
const { readFileSync } = require('fs');
const { connectDB, initializeDatabase } = require('./database');
const { resolvers, setDBConnection } = require('./resolvers');

const app = express();
const PORT = process.env.PORT || 4003;

async function startServer() {
  console.log(`🚀 Starting ${process.env.SERVICE_NAME}...`);
  
  try {
    // Connect to database
    const connection = await connectDB();
    setDBConnection(connection);
    
    // Initialize database
    await initializeDatabase(connection);
    
    // Load GraphQL schema
    const typeDefs = readFileSync('./schema.graphql', 'utf8');
    
    // Create Apollo Server
    const server = new ApolloServer({
      typeDefs,
      resolvers
    });
    
    await server.start();
    server.applyMiddleware({ app, path: '/graphql' });
    
    // Health check endpoint
    app.get('/health', (req, res) => {
      res.json({
        status: 'OK',
        service: process.env.SERVICE_NAME,
        timestamp: new Date().toISOString()
      });
    });
    
    // Redirect root to GraphQL playground
    app.get('/', (req, res) => {
      res.redirect('/graphql');
    });
    
    app.listen(PORT, () => {
      console.log(`✅ ${process.env.SERVICE_NAME} running on http://localhost:${PORT}`);
      console.log(`📊 GraphQL: http://localhost:${PORT}/graphql`);
      console.log(`❤️ Health: http://localhost:${PORT}/health`);
    });
    
  } catch (error) {
    console.error(`❌ ${process.env.SERVICE_NAME} failed to start:`, error.message);
    process.exit(1);
  }
}

startServer();