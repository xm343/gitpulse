import mongoose from 'mongoose';

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Connection Error: ${error.message}`);
    // Don't exit — allow the app to run without DB (uses in-memory cache)
    console.log('⚠️  Running without database persistence — data will be cached in memory only.');
  }
};

export default connectDB;
