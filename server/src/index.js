import app from './app.js';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';

await connectDatabase(env.MONGODB_URI);

app.listen(env.PORT, () => console.log(`API running on http://localhost:${env.PORT}`));
