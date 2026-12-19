require('dotenv').config();
const express=require('express');
const cors=require('cors')
const http=require('http')
const connectDB=require('./src/config/db')
const authRoutes=require('./src/routers/authRoutes')
const userRoutes=require('./src/routers/userRoutes')
const messageRoutes = require('./src/routers/messageRoutes');
const friendRoutes = require('./src/routers/friendRoutes');
const initializeSocket=require('./src/sockets/chatSocket')

const app=express();

// http server
const server=http.createServer(app)

// Initialize Socket.IO
initializeSocket(server);

const PORT=process.env.PORT ||3000;
// middlewares
app.use(cors())
app.use(express.json());


// APIs
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/friends', friendRoutes);

app.get('/',(req,res)=>{
    res.status(200).json({
        success: true,
        message: 'Chat application server is running!'
    });
})

// server
const startServer = async () => {
    try {
        await connectDB();

        server.listen(PORT,'0.0.0.0', () => {
            console.log(`Server running on port ${PORT}`);
        });
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
};

startServer();
