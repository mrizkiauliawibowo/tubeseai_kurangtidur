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
    // Create orders table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS orders (
        id INT AUTO_INCREMENT PRIMARY KEY,
        order_id VARCHAR(50) UNIQUE NOT NULL,
        product_id INT NOT NULL,
        quantity INT NOT NULL,
        total_price DECIMAL(10, 2) NOT NULL,
        customer_name VARCHAR(255) NOT NULL,
        status ENUM('pending', 'processing', 'completed', 'shipped') DEFAULT 'pending',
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