const { request } = require('graphql-request');
let dbConnection;

const resolvers = {
  Query: {
    orders: async () => {
      const [orders] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          product_id as productId, 
          quantity, 
          total_price as totalPrice, 
          customer_name as customerName, 
          status, 
          created_at as createdAt
        FROM orders
      `);
      return orders;
    },
    
    order: async (_, { id }) => {
      const [orders] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          product_id as productId, 
          quantity, 
          total_price as totalPrice, 
          customer_name as customerName, 
          status, 
          created_at as createdAt
        FROM orders 
        WHERE id = ?
      `, [id]);
      return orders[0] || null;
    }
  },
  
  Mutation: {
    createOrder: async (_, { productId, quantity, customerName }) => {
      const productPrice = 1000000;
      const totalPrice = productPrice * quantity;
      const orderId = `ORD-${Date.now()}`;
      
      // Create order in database
      const [result] = await dbConnection.execute(
        'INSERT INTO orders (order_id, product_id, quantity, total_price, customer_name, status) VALUES (?, ?, ?, ?, ?, ?)',
        [orderId, productId, quantity, totalPrice, customerName, 'processing']
      );
      
      // Get the created order with ALIASES
      const [orders] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          product_id as productId, 
          quantity, 
          total_price as totalPrice, 
          customer_name as customerName, 
          status, 
          created_at as createdAt
        FROM orders 
        WHERE id = ?
      `, [result.insertId]);
      const order = orders[0];
      
      // Call Inventory Service
      try {
        const inventoryMutation = `
          mutation {
            updateStock(productId: ${productId}, quantity: ${quantity}) {
              productId
              stock
            }
          }
        `;
        await request(process.env.INVENTORY_SERVICE_URL, inventoryMutation);
        console.log('✅ Inventory updated');
      } catch (error) {
        console.error('⚠️ Failed to update inventory:', error.message);
      }
      
      // Call Shipping Service
      try {
        const shippingMutation = `
          mutation {
            createShipping(orderId: "${orderId}", customerName: "${customerName}") {
              id
              orderId
              status
            }
          }
        `;
        await request(process.env.SHIPPING_SERVICE_URL, shippingMutation);
        console.log('✅ Shipping created');
      } catch (error) {
        console.error('⚠️ Failed to create shipping:', error.message);
      }
      
      // Update order status to completed
      await dbConnection.execute(
        'UPDATE orders SET status = ? WHERE id = ?',
        ['completed', order.id]
      );
      
      // Get updated order
      const [updatedOrders] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          product_id as productId, 
          quantity, 
          total_price as totalPrice, 
          customer_name as customerName, 
          status, 
          created_at as createdAt
        FROM orders 
        WHERE id = ?
      `, [order.id]);
      return updatedOrders[0];
    }
  }
};

function setDBConnection(connection) {
  dbConnection = connection;
}

module.exports = { resolvers, setDBConnection };