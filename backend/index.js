import mongoose from 'mongoose';
import { env } from './src/config/env.js';
import app from './app.js';

await mongoose.connect(env.MONGO_URI);
const port = env.PORT || 4000;
app.listen(port, () => console.log(`API on http://localhost:${port}`));
