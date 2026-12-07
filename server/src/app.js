import express from 'express';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { env } from './config/env.js';
import routes from './routes/index.js';
import { notFound } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.set('trust proxy', env.TRUST_PROXY);

app.use(helmet());
app.use(express.json());
app.use(cookieParser());
app.use('/api', routes);
app.use(notFound);
app.use(errorHandler);

export default app;
