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
    // Create inventory table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS inventory (
        id INT AUTO_INCREMENT PRIMARY KEY,
        product_id INT NOT NULL UNIQUE,
        stock INT NOT NULL DEFAULT 100,
        last_updated TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      )
    `);
    
    // Insert sample inventory for products 1-5
    for (let i = 1; i <= 5; i++) {
      try {
        await connection.execute(
          'INSERT INTO inventory (product_id, stock) VALUES (?, ?) ON DUPLICATE KEY UPDATE stock = stock',
          [i, 100]
        );
      } catch (error) {
        // Ignore duplicate errors
      }
    }
    
    console.log(`✅ ${process.env.SERVICE_NAME}: Database initialized with sample inventory`);
    return connection;
  } catch (error) {
    console.error(`❌ ${process.env.SERVICE_NAME}: Database initialization failed:`, error.message);
    throw error;
  }
}

module.exports = { connectDB, initializeDatabase };