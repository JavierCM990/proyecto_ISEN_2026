const mongoose = require ('mongoose')        // importamos mongoose
const Schema = mongoose.Schema               // creamos un esquema de mongoose
const {isEmail} = require ('validator')      // funcion de validator para validar si es un email

const blogSchema = new Schema({             // definimos el esquema del documento
    title: {
        type: String,
        required: [true, "Por favor introduce un título"],
        unique: true,                    // convierte en unico este titulo, si hay otro igual no lo valida
        lowercase: true,                 // nos lo dan en minusculas
        
    },
    snippet: {
        type: String,
        required: [true, "Por favor introduce un resumen del blog"],
    },
    body: {
        type: String,
        required: [true, "Por favor introduce un texto"],
        minLength: [6, 'Longitud mínima para el body es de 6 caracteres ']
    }
}, { timestamps: true })    // añadimos timestamps para saber cuando se creo o modifico el documento

const Blog = mongoose.model('Blog', blogSchema)     // creamos el modelo de mongoose (coleccion 'Blog' con el esquema definido)
module.exports = Blog