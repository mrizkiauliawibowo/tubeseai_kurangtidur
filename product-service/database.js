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
    // Create products table
    await connection.execute(`
      CREATE TABLE IF NOT EXISTS products (
        id INT AUTO_INCREMENT PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        price DECIMAL(10, 2) NOT NULL,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      )
    `);
    
    // Insert sample data if table is empty
    const [rows] = await connection.execute('SELECT COUNT(*) as count FROM products');
    if (rows[0].count === 0) {
      await connection.execute(`
        INSERT INTO products (name, price, description, created_at) VALUES
        ('Laptop Gaming', 15000000, 'Laptop untuk gaming berat', NOW()),
        ('Mouse Wireless', 250000, 'Mouse dengan baterai tahan lama', NOW()),
        ('Keyboard Mechanical', 800000, 'Keyboard dengan switch blue', NOW()),
        ('Monitor 27 inch', 3500000, 'Monitor IPS 144Hz', NOW()),
        ('Headphone Bluetooth', 1200000, 'Headphone noise cancelling', NOW())
      `);
      console.log('✅ Sample products inserted');
    }
    
    console.log(`✅ ${process.env.SERVICE_NAME}: Database initialized`);
    return connection;
  } catch (error) {
    console.error(`❌ ${process.env.SERVICE_NAME}: Database initialization failed:`, error.message);
    throw error;
  }
}

module.exports = { connectDB, initializeDatabase };