let dbConnection;

const resolvers = {
  Query: {
    inventory: async () => {
      const [inventory] = await dbConnection.execute(`
        SELECT 
          id, 
          product_id as productId, 
          stock, 
          last_updated as lastUpdated
        FROM inventory
      `);
      return inventory;
    },
    
    stock: async (_, { productId }) => {
      const [items] = await dbConnection.execute(`
        SELECT 
          id, 
          product_id as productId, 
          stock, 
          last_updated as lastUpdated
        FROM inventory 
        WHERE product_id = ?
      `, [productId]);
      return items[0] || null;
    }
  },
  
  Mutation: {
    updateStock: async (_, { productId, quantity }) => {
      // Get current stock with ALIAS
      const [current] = await dbConnection.execute(`
        SELECT 
          id, 
          product_id as productId, 
          stock, 
          last_updated as lastUpdated
        FROM inventory 
        WHERE product_id = ?
      `, [productId]);
      
      if (current.length === 0) {
        throw new Error(`Product ${productId} not found in inventory`);
      }
      
      const newStock = current[0].stock - quantity;
      
      if (newStock < 0) {
        throw new Error(`Insufficient stock. Available: ${current[0].stock}, Requested: ${quantity}`);
      }
      
      // Update stock
      await dbConnection.execute(
        'UPDATE inventory SET stock = ? WHERE product_id = ?',
        [newStock, productId]
      );
      
      // Get updated inventory
      const [updated] = await dbConnection.execute(`
        SELECT 
          id, 
          product_id as productId, 
          stock, 
          last_updated as lastUpdated
        FROM inventory 
        WHERE product_id = ?
      `, [productId]);
      
      return updated[0];
    },
    
    createInventory: async (_, { productId, initialStock }) => {
      const [result] = await dbConnection.execute(
        'INSERT INTO inventory (product_id, stock) VALUES (?, ?) ON DUPLICATE KEY UPDATE stock = ?',
        [productId, initialStock, initialStock]
      );
      
      const [inventory] = await dbConnection.execute(`
        SELECT 
          id, 
          product_id as productId, 
          stock, 
          last_updated as lastUpdated
        FROM inventory 
        WHERE product_id = ?
      `, [productId]);
      
      return inventory[0];
    }
  }
};

function setDBConnection(connection) {
  dbConnection = connection;
}

module.exports = { resolvers, setDBConnection };