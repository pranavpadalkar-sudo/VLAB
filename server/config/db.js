import mongoose from 'mongoose';

export async function connectDB() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.error('MONGODB_URI is not defined in environment variables');
    process.exit(1);
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host}`);
    console.log(`Database: ${conn.connection.name}`);
  } catch (error) {
    console.error('MongoDB connection failed:', error.message);

    if (error.message.includes('querySrv ECONNREFUSED')) {
      console.error(
        '\nTip: On Windows, Node.js often cannot resolve mongodb+srv DNS records.',
      );
      console.error(
        'In Atlas → Connect → Drivers, copy the standard "mongodb://" connection string',
      );
      console.error('(not mongodb+srv) and set it as MONGODB_URI in server/.env\n',
      );
    }

    process.exit(1);
  }
}
