let dbConnection;

const resolvers = {
  Query: {
    shipments: async () => {
      const [shipments] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          customer_name as customerName, 
          status, 
          tracking_number as trackingNumber, 
          estimated_delivery as estimatedDelivery, 
          created_at as createdAt
        FROM shippings
      `);
      return shipments;
    },
    
    shipping: async (_, { orderId }) => {
      const [shipments] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          customer_name as customerName, 
          status, 
          tracking_number as trackingNumber, 
          estimated_delivery as estimatedDelivery, 
          created_at as createdAt
        FROM shippings 
        WHERE order_id = ?
      `, [orderId]);
      return shipments[0] || null;
    }
  },
  
  Mutation: {
    createShipping: async (_, { orderId, customerName }) => {
      const trackingNumber = `TRACK-${Date.now()}`;
      const estimatedDelivery = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
      
      const [result] = await dbConnection.execute(
        'INSERT INTO shippings (order_id, customer_name, tracking_number, estimated_delivery, status) VALUES (?, ?, ?, ?, ?)',
        [orderId, customerName, trackingNumber, estimatedDelivery, 'processing']
      );
      
      const [shipments] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          customer_name as customerName, 
          status, 
          tracking_number as trackingNumber, 
          estimated_delivery as estimatedDelivery, 
          created_at as createdAt
        FROM shippings 
        WHERE id = ?
      `, [result.insertId]);
      return shipments[0];
    },
    
    updateShippingStatus: async (_, { orderId, status }) => {
      await dbConnection.execute(
        'UPDATE shippings SET status = ? WHERE order_id = ?',
        [status, orderId]
      );
      
      const [shipments] = await dbConnection.execute(`
        SELECT 
          id, 
          order_id as orderId, 
          customer_name as customerName, 
          status, 
          tracking_number as trackingNumber, 
          estimated_delivery as estimatedDelivery, 
          created_at as createdAt
        FROM shippings 
        WHERE order_id = ?
      `, [orderId]);
      return shipments[0];
    }
  }
};

function setDBConnection(connection) {
  dbConnection = connection;
}

module.exports = { resolvers, setDBConnection };