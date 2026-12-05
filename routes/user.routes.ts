import { Router } from 'express';
import { changePassword, getMe, getUser } from '../controllers/user.controller.ts';
import { authorize } from '../middlewares/auth.middleware.ts';

const userRouter = Router();

// `/me` routes must come before `/:id`, otherwise Express matches `/me` as `id = "me"`.
userRouter.get('/me', authorize, getMe);
userRouter.post('/me/password', authorize, changePassword);

userRouter.get('/:id', authorize, getUser);

export default userRouter;
