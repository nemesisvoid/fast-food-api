import express from 'express';
import cookieParser from 'cookie-parser';
import { PORT } from './config/env.ts';
import connectDB from './db/mongodb.ts';
import errorMiddleware from './middlewares/error.middleware.ts';
import userRouter from './routes/user.routes.ts';
import authRouter from './routes/auth.routes.ts';
import menuRouter from './routes/menu.routes.ts';
import categoryRouter from './routes/category.routes.ts';

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());

app.use('/api/v1/auth', authRouter);
app.use('/api/v1/users', userRouter);
app.use('/api/v1/menu', menuRouter);
app.use('/api/v1/category', categoryRouter);

app.use(errorMiddleware);

try {
  await connectDB();
  app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
  });
} catch (error) {
  console.error('Error starting server:', error);
  process.exit(1);
}

export default app;
