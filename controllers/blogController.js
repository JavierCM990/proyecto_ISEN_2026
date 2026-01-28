const Blog = require('../models/blog')
const mongoose = require('mongoose')

// MANEJO DE ERRORES
const handleErrors = (err) => {
    console.log(err.message, err.code)
    let errors = {title: '', snippet: '', body: '' }

    if(err.code === 11000){
        errors.title = 'Ese Email ya se ha registrado'
        return errors;
    }
    if (err.name === 'ValidationError') {
        Object.values(err.errors).forEach(({properties}) => {
            errors[properties.path] = properties.message;
        });
    }
    return errors
}

const blog_index = (req, res) => {
    Blog.find().sort({ createdAt: 1 })
        .then((resultado) => {
            res.render('Blogs/index', { title: 'INICIO', blogs: resultado })
        })
        .catch((error) => {
            console.log(error);
        })
}

const blog_edit_get = (req, res, next) => {
    const id = req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
        next();
    }
    Blog.findById(id)
        .then((resultado) => {
            if (resultado) res.render('Blogs/editar', { title: 'Editar Blog', blogs: resultado })
            else next();
        })
        .catch((error) => {
            console.log(error)
        })
}

const blog_edit_post = (req, res, next) => {
    const id = req.params.id
    if (!mongoose.Types.ObjectId.isValid(id)) {
        next();
    }
    Blog.findByIdAndUpdate(id, req.body, { new: true, runValidators: true, context: 'query' })
        .then((resultado) => {
            if (resultado) {
                return res.redirect('/')
            } else {
                return next();
        }
    })
    .catch((error) => {
        const errors = handleErrors(error)
        res.status(400).json({errors})
    });
}

const blog_create_get = (req, res) => {
    res.render('Blogs/create', { title: 'Nuevo blog' })
}

const blog_create_post = (req, res, next) => {
    const blog = new Blog(req.body)
    blog.save()
        .then((resultado) => {
            res.redirect('/')
        })
        .catch((error) => {
            const errors = handleErrors(error)
            res.status(400).json({errors})
        })
}

const blog_delete = (req, res, next) => {
    const id= req.params.id

    if (!mongoose.Types.ObjectId.isValid(id)) {
        next();
    }
    Blog.findByIdAndDelete(id)
        .then((resultado) => {
            if (resultado) res.redirect('/')
            else next();
        })
        .catch((error) => {
            console.log(error)
        })
}

module.exports = {
    blog_index,
    blog_edit_get,
    blog_edit_post,
    blog_create_get,
    blog_create_post,
    blog_delete
}