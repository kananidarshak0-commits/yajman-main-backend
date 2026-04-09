const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const errorMiddleware = require('./middlewares/error.middleware');
const response = require('./utils/response');
const constant = require('./constants');

const app = express();

// Middlewares

app.use(cors({
    origin: "*",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.get("/", (req, res) => {
    res.send("------- Yajmaan v1.0 — It Worked on My Machine -------");
});

// Health Check
app.get('/health', (req, res) => {
    return response.success({
        res,
        msg: constant.INFO_MSGS.SUCCESS,
        status: constant.STATUS_CODE.OK,
        data: { timestamp: new Date().toISOString() },
    });
});

// Routes
app.use('/v1', require('./routes'));

// Error Handling Middleware
app.use(errorMiddleware);

module.exports = app;
