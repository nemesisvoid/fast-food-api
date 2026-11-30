import { Router } from 'express';
import { createMenu, deleteMenu, getAllMenu, getMenu } from '../controllers/menu.controller.ts';
import { authorize } from '../middlewares/auth.middleware.ts';
import { menuImageUpload } from '../lib/utils.ts';

const menuRouter = Router();

menuRouter.get('/', getAllMenu);
menuRouter.get('/:id', getMenu);

menuRouter.post('/', authorize, menuImageUpload.array('menu-images', 5), createMenu);
menuRouter.delete('/:id', authorize, deleteMenu);

export default menuRouter;
