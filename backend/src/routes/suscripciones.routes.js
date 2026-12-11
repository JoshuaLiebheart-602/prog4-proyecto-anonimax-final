import { Router } from 'express';
import * as controlador from '../controllers/suscripciones.controller.js';

const router = Router();

router.get('/', controlador.contar);
router.get('/lista', controlador.listar);
router.get('/:id', controlador.obtener);
router.post('/', controlador.crear);
router.put('/:id', controlador.modificar);
router.delete('/:id', controlador.eliminar);

export default router;