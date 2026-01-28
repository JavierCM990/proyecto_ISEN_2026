const express = require ('express')
const router = express.Router()
const blogController = require ('../controllers/blogController')

// VISTAS DE BLOGS
router.get('/', blogController.blog_index)
router.get('/create', blogController.blog_create_get)
router.post('/create', blogController.blog_create_post)
router.get('/editar/:id', blogController.blog_edit_get)
router.post('/editar/:id', blogController.blog_edit_post)
router.delete('/:id', blogController.blog_delete)

module.exports = router;
