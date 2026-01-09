let dbConnection;

const resolvers = {
  Query: {
    products: async () => {
      const [products] = await dbConnection.execute(`
        SELECT 
          id, 
          name, 
          price, 
          description, 
          created_at as createdAt
        FROM products
      `);
      return products;
    },
    
    product: async (_, { id }) => {
      const [products] = await dbConnection.execute(`
        SELECT 
          id, 
          name, 
          price, 
          description, 
          created_at as createdAt
        FROM products 
        WHERE id = ?
      `, [id]);
      return products[0] || null;
    }
  },
  
  Mutation: {
    createProduct: async (_, { name, price, description }) => {
      const [result] = await dbConnection.execute(
        'INSERT INTO products (name, price, description) VALUES (?, ?, ?)',
        [name, price, description]
      );
      
      const [products] = await dbConnection.execute(`
        SELECT 
          id, 
          name, 
          price, 
          description, 
          created_at as createdAt
        FROM products 
        WHERE id = ?
      `, [result.insertId]);
      return products[0];
    }
  }
};

function setDBConnection(connection) {
  dbConnection = connection;
}

module.exports = { resolvers, setDBConnection };