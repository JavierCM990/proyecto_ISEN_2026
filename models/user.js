const mongoose = require('mongoose');
const Schema = mongoose.Schema;
const validator = require('validator');
const bcrypt = require('bcrypt');

const userSchema = new Schema({
    nombre: {
        type: String,
        required: [true, 'El nombre es obligatorio']
    },
    apellidos: {
        type: String,
        required: [true, 'Los apellidos son obligatorios']
    },
    sexo: {
        type: String,
        required: [true, 'El sexo es obligatorio']
    },
    fechaNacimiento: {
        type: Date,
        required: [true, 'La fecha de nacimiento es obligatoria']
    },
    email: {
        type: String,
        required: [true, 'El email es obligatorio'],
        unique: true,
        lowercase: true,
        validate: {
            validator: (value) => validator.isEmail(value),
            message: 'Email no válido'
        }
    },
    password: {
        type: String,
        required: [true, 'La contraseña es obligatoria'],
        validate: {
            validator: (value) => 
                validator.isStrongPassword(value, {
                    minLength: 6,
                    minLowercase: 1,
                    minUppercase: 1,
                    minNumbers: 1,
                    minSymbols: 1
                }),
            message: 'La contraseña debe tener al menos 6 caracteres, una mayúscula, una minúscula, un número y un símbolo'
        }
    },

    imagenPerfil: {
        type: String,
        required: [true, 'La imagen de perfil es obligatoria']
    },
}, 
{ timestamps: true });

// Middleware de mongoose para manejar funciones despues de crear un usuario
//userSchema.post('save', function(doc, next) {
//    console.log('Nuevo usuario creado y guardado:', doc);
//    next();
//})

// Middleware de mongoose para manejar funciones antes de crear un usuario
userSchema.pre('save', async function(next) {
    const salt = await bcrypt.genSalt();
    this.password = await bcrypt.hash(this.password, salt);
    next();
})

userSchema.pre('findOneAndUpdate', async function(next) {
    const update = this.getUpdate();
    const salt = await bcrypt.genSalt();
    update.password = await bcrypt.hash(update.password, salt);
    next();
});

module.exports = mongoose.model('User', userSchema);
