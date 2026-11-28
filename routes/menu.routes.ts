import { Router } from 'express';

const menuRouter = Router();

menuRouter.get('/', getAllMenus);

export default menuRouter;
