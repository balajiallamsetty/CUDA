process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test_jwt_secret_value_1234567890ab';
process.env.CLIENT_URL = 'http://127.0.0.1:5173';
process.env.MONGODB_URI = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/vignak-test';
