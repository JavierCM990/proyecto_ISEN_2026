const express = require('express')                          // libreria express
const morgan = require('morgan')                            // libreria para ver las peticiones en consola
const mongoose = require('mongoose')                        // libreria para poder conectarnos a mongodb
const methodOverride = require('method-override')           // libreria para manejar metodos PUT y DELETE desde formularios
// Librerias para cookies, sesiones y autenticación
const cookieParser = require('cookie-parser');              // libreria para manejar cookies
const passport = require('passport');                       // libreria para manejar autenticacion
const session = require('express-session');                 // libreria para manejar sesiones
const LocalStrategy = require('passport-local').Strategy;   // estrategia de autenticación local
const bcrypt = require('bcrypt');
/////////////////////////////////////////////////////////////////////////////

const app = express()                                       // inicializacion de express

const dbURI = 'mongodb+srv://javiercm990:nico21javier24@isen.jxbhdxy.mongodb.net/CollectionBlog?retryWrites=true&w=majority&appName=isen' // cadena de conexion a la base de datos
mongoose.connect(dbURI)                 // conectamos a la base de datos
    .then((resultado) => app.listen(3000))  // ponemos el servidor a escuchar en el puerto 3000 solo si la conexion a la base de datos es correcta
    .catch((error) => console.log(error))

// Importar modelos
const Blog = require('./models/blog');
const User = require('./models/user');

// Importar rutas
const blogRoutes = require ('./routes/blogRoutes')
const usersRoutes = require('./routes/usersRoutes');

// REGISTRAR MOTOR DE BUSQUEDA DE LAS VISTAS
app.set('view engine', 'ejs')         // por defecto busca en la carpeta views
//app.set('views', 'vistas')         // en caso de que la carpeta se llame vistas

//////////////////////////////
///////  MIDDLEWARES  ////////
app.use(express.static('public'))               //para asignar una carpeta como publica
app.use('/uploads', express.static('uploads')) // para servir archivos estáticos desde la carpeta 'uploads'
app.use(morgan('tiny'))                         // para hacer logs de las peticiones y salga codigo y los milisegundos por consola
app.use(express.urlencoded({ extended: true })) // para pasarle métodos del HTML al servidor
app.use(methodOverride("_method"))              // Manejo de DELETE desde HTTP
app.use(express.json())                         // Para leer JSON
app.use(cookieParser());                        // Para manejar cookies
//////////////////////////////
/////////////////////////////

///////////////  PARA MANEJAR SESIONES Y AUTENTICACIÓN  ////////////////
passport.use(new LocalStrategy({usernameField: 'email'}, async (email, password, done) => {         // estrategia local de autenticación
    try {
        const user = await User.findOne({ email: email});
        if (!user) {        // si no encuentra al usuario
            return done(null, false, { message: 'Usuario no encontrado'});
        }
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {        // si la contraseña no coincide
            return done(null, false, {message: 'Contraseña incorrecta'});
        }
        return done(null, user);     // si todo es correcto nos hemos autenticado bien

    } catch (error) {
        return done(error);
    }
}))

// SERIALIZAR USUARIO PARA GUARDARLO EN LA SESION  ->  GUARDAR ID EN LA SESION
passport.serializeUser((user, done) => {
    done(null, user.id)
})

// DESERIALIZAR USUARIO PARA SACARLO DE LA SESION   ->  BUSCAR EL USUARIO POR ID EN LA BBDD Y OBTENER SUS DATOS
passport.deserializeUser(async (id, done) => {
    try {
        const user = await User.findById(id);
        done(null, user);

    } catch (error) {
        done(error);
    }
})

app.use(session( {
    secret: 'mi-secreto',    // clave secreta para firmar la cookie de la sesión
    resave: false,           // no guardar la sesión si no ha habido cambios
    saveUninitialized: false, // no guardar sesiones vacías
    rolling: true,            // renovar el tiempo de la sesión en cada petición
    httpOnly: true,          // la cookie no es accesible desde JavaScript
    secure: false,            // en true solo se envia por HTTPS. Hacer true en producción
    cookie: { maxAge: 1000 * 60 * 60 * 24 }  // duración de la cookie de sesión (1 día)
}))

app.use(passport.initialize());     // inicializar passport
app.use(passport.session());        // usar sesiones con passport

////////  FUNCION PARA PROTECCIÓN DE RUTAS  ////////
function ensureAuthenticated(req, res, next) {
    if (req.isAuthenticated()) {
        return next();     // si el usuario está autenticado, continuar
    }
    res.redirect('/login');  // si no, redirigir al login
}

/////// RUTA INDEX QUE MUESTRA BLOGS Y USERS ///////
app.get('/', async (req, res) => {
  try {
    const blogs = await Blog.find().sort({ createdAt: -1 });
    const users = await User.find().sort({ createdAt: -1 });
    res.render('index', { title: "INICIO", blogs, users });

  } catch (error) {
    console.log(error);
    res.status(500).send('Error al cargar INICIO');
  }
});

//////////  RUTA LOGIN  //////////
app.get('/login', (req, res) => {
    res.render('login', { title: 'Iniciar sesión'});
})

app.post('/login', passport.authenticate('local', {
    successRedirect: '/',       // si el login es correcto, redirigir al inicio
    failureRedirect: '/login',  // si el login falla, redirigir al login
}))


app.get('/basededatos', ensureAuthenticated, async (req, res) => {
    try {
        const usuarios = (await User.find().sort)({createdAt: -1});    // obtener todos los usuarios de la base de datos
        const blogs = (await Blog.find().sort)({createdAt: -1});         // obtener todos los blogs de la base de datos
        res.render('basededatos', { title: 'Base de datos', usuarios, blogs});
    } catch (error) {
        console.log(error);
        res.status(500).send('Error al obtener los usuarios');   
    }
})

///////  ABOUT  ///////
app.get('/about', (req, res) => {
    res.render('about', { title: 'Sobre nosotros' })
})

///////  REDIRECCIONAMIENTO  ///////
app.get('/sobrenosotros', (req, res) => {
    res.redirect('/about')
})

/////// RUTAS ///////
app.use('/blogs', blogRoutes);
app.use('/users', usersRoutes);

/////// PAGINA DE ERROR ///////
app.use((req, res) => {
    res.status(404).render('404', { title: 'ERROR' })
})
