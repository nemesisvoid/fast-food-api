import { Router } from 'express';
import { signUp } from '../controllers/auth.controller.ts';

const authRouter = Router();

authRouter.post('/sign-up', signUp);

export default authRouter;
