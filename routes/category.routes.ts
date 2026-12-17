import { Router } from 'express';
import { getAllCategories } from '../controllers/categories.controller.ts';

const categoryRouter = Router();

categoryRouter.get('/', getAllCategories);

export default categoryRouter;
