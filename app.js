const express = require('express');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const path = require('path');
const session = require('express-session');
const nunjucks = require('nunjucks');
const dotenv = require('dotenv');
const passport = require('passport');

dotenv.config();

const { sequelize } = require('./models');
const passportConfig = require('./passport');

const indexRouter = require('./routes');
const authRouter = require('./routes/auth');
const userRouter = require('./routes/user');
const coursesRouter = require('./routes/courses');
const assignmentsRouter = require('./routes/assignments');
const activitiesRouter = require('./routes/activities');
const certificatesRouter = require('./routes/certificates');
const reviewsRouter = require('./routes/reviews');

const app = express();
passportConfig();

app.set('port', process.env.PORT || 5000);
app.set('view engine', 'html');
nunjucks.configure('views', {
  express: app,
  watch: true,
});

app.use(morgan('dev'));
app.use(express.static(path.join(__dirname, 'public')));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser(process.env.COOKIE_SECRET || 'campass-secret'));
app.use(session({
  resave: false,
  saveUninitialized: false,
  secret: process.env.COOKIE_SECRET || 'campass-secret',
  cookie: {
    httpOnly: true,
    secure: false,
  },
}));
app.use(passport.initialize());
app.use(passport.session());

app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'views', 'index.html'));
});

app.use('/', indexRouter);
app.use('/auth', authRouter);
app.use('/user', userRouter);
app.use('/courses', coursesRouter);
app.use('/assignments', assignmentsRouter);
app.use('/activities', activitiesRouter);
app.use('/certificates', certificatesRouter);
app.use('/reviews', reviewsRouter);

app.use((req, res, next) => {
  const error = new Error(`${req.method} ${req.url} 라우터가 없습니다.`);
  error.status = 404;
  next(error);
});

app.use((err, req, res, next) => {
  res.locals.message = err.message;
  res.locals.error = process.env.NODE_ENV !== 'production' ? err : {};
  res.status(err.status || 500);
  res.json({ message: err.message });
});

if (process.env.NODE_ENV !== 'test') {
  sequelize.sync()
    .then(() => console.log('데이터베이스 연결 성공'))
    .catch(err => console.error(err));

  app.listen(app.get('port'), () => {
    console.log(app.get('port'), '번 포트에서 대기 중');
  });
}

module.exports = app;