import { Router } from 'express';
import { login, signUp } from '../controllers/auth.controller.ts';

const authRouter = Router();

authRouter.post('/login', login);
authRouter.post('/sign-up', signUp);

export default authRouter;
