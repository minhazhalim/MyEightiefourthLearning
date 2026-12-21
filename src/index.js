import dotenv from 'dotenv';
import connectDataBase from './database/index.js';
import {application} from './application.js';
dotenv.config({
    path: './.env',
});
connectDataBase().then(() => {
    application.listen(process.env.PORT || 8000,() => {
        console.log(`Server is Running at Port: ${process.env.PORT}`);
    });
}).catch((error) => {
    console.log('MONGODB Connection Failed !!!',error);
});