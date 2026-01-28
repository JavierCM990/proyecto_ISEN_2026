const User = require('../models/user');
const mongoose = require('mongoose');

// Manejo de errores de validación
const handleErrors = (err) => {
    let errors = { nombre: '', apellidos: '', sexo: '', fechaNacimiento: '', email: '', password: '' };

    if (err.code === 11000) {
        errors.email = 'Ese email ya está registrado';
        return errors;
    }

    if (err.message.includes('User validation failed')) {
        Object.values(err.errors).forEach(({ properties }) => {
            errors[properties.path] = properties.message;
        });
    }

    return errors;
};

// LISTAR USERS
const user_index = (req, res) => {
    User.find().sort({ createdAt: -1 })
        .then((resultado) => res.render('Users/index', { title: 'Todos los usuarios', users: resultado }))
        .catch((err) => console.log(err));
};

// FORM CREATE
const user_create_get = (req, res) => {
    res.render('Users/create', { title: 'Nuevo usuario', errors: {} });
};

// CREAR USUARIO
const user_create_post = (req, res, next) => {
    const userData = new User(req.body);

    if (req.file) {
        userData.imagenPerfil = '/uploads/' + req.file.filename;
    }
    const user = new User(userData);
    user.save()
        .then((resultado) => {
            res.redirect('/');
        })
        .catch((error) => {
            const errors = handleErrors(error)
            res.status(400).json({errors})
        })
}

// EDIT GET
const user_edit_get = (req, res, next) => {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) return next();

    User.findById(id)
        .then((resultado) => {
            if (!resultado) return next();

            res.render('Users/editar', { title: 'Editar usuario', users: resultado, errors: {} });
        })
        .catch((err) => console.log(err));
};

// EDIT POST
const user_edit_post = (req, res, next) => {
    const id = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(id)) return next();

    const updates = {...req.body};
    if (req.file) {
        updates.imagenPerfil = '/uploads/' + req.file.filename;
    }
    const data = { ...updates };
    if (data.fechaNacimiento) {
        data.fechaNacimiento = new Date(data.fechaNacimiento);
    }

    User.findByIdAndUpdate(req.params.id, updates, data, { new: true, runValidators: true })
        .then(() => res.redirect('/'))
        .catch((err) => {
            const errors = handleErrors(err);
            res.status(400).render('Users/editar', { 
                title: 'Editar usuario', 
                users: { ...data, _id: req.params.id }, 
                errors 
            });
        });
};

// DELETE
const user_delete = (req, res, next) => {
    const id = req.params.id;

    if (!mongoose.Types.ObjectId.isValid(id)) return next();

    User.findByIdAndDelete(id)
        .then(() => res.redirect('/'))
        .catch((err) => console.log(err));
};

module.exports = {
    user_index,
    user_create_get,
    user_create_post,
    user_edit_get,
    user_edit_post,
    user_delete
};
