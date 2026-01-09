const mysql = require('mysql2/promise');

async function connectDB() {
  console.log(`🔌 ${process.env.SERVICE_NAME}: Connecting to MySQL...`);
  
  let attempts = 0;
  const maxAttempts = 10;
  
  while (attempts < maxAttempts) {
    try {
      const connection = await mysql.createConnection({
        host: process.env.DB_HOST,
        user: process.env.DB_USER,
        password: process.env.DB_PASSWORD,
        database: process.env.DB_NAME,
        port: 3306
      });
      
      console.log(`✅ ${process.env.SERVICE_NAME}: MySQL connected!`);
      return connection;
    } catch (error) {
      attempts++;
      console.log(`⚠️ ${process.env.SERVICE_NAME}: MySQL not ready (attempt ${attempts}/${maxAttempts})`);
      
      if (attempts >= maxAttempts) {
        throw new Error(`❌ ${process.env.SERVICE_NAME}: Failed to connect to MySQL`);
      }
      
      await new Promise(resolve => setTimeout(resolve, 5000));
    }
  }
}

async function initializeDatabase(connection) {
  try {
    // Create shippings table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS shippings (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) UNIQUE NOT NULL,
        customer_name VARCHAR(255) NOT NULL,
        status ENUM('pending', 'processing', 'shipped', 'delivered') DEFAULT 'pending',
        tracking_number VARCHAR(100),
        estimated_delivery DATE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    console.log(`✅ ${process.env.SERVICE_NAME}: Database initialized`);
    return connection;
  } catch (error) {
    console.error(`❌ ${process.env.SERVICE_NAME}: Database initialization failed:`, error.message);
    throw error;
  }
}

module.exports = { connectDB, initializeDatabase };