const express = require('express');
const controller = require('../controllers/pedidos.controller');

const router = express.Router();

router.get('/', controller.listar);
router.get('/:id', controller.buscarPorId);
router.post('/', controller.criar);
router.delete('/:id', controller.remover);

module.exports = router;