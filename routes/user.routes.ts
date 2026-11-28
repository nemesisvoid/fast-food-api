import { Router } from 'express';
import { changePassword, getUser } from '../controllers/user.controller.ts';
import { authorize } from '../middlewares/auth.middleware.ts';

const userRouter = Router();

userRouter.get('/:id', authorize, getUser);
userRouter.post('/me/password', authorize, changePassword);
export default userRouter;
