const express = require('express');
const cors = require('cors');
const app = express();


app.use(express.urlencoded({ extended: true }));
app.use(express.json());


// Route files
const authRoutes = require('./routes/authRoutes');
const taskRouter = require('./routes/taskRoutes');
const teamRoutes = require('./routes/teamRoutes');
const userRoutes = require('./routes/userRoutes');


// Mount routers
app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRouter);
app.use('/api/teams', teamRoutes);
app.use('/api/users', userRoutes);


app.use(cors({
    origin: '*', 
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

module.exports = app;