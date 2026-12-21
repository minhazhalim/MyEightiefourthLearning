import mongoose from 'mongoose';
import {DATABASE_NAME} from '../constants.js';
const connectDataBase = async () => {
    try {
        const connectionInstance = await mongoose.connect(`${process.env.MONGODB_URI}/${DATABASE_NAME}`);
        console.log(`\n MONGODB Connected !! DATABASE HOST: ${connectionInstance.connection.host}`);
    }catch(error){
        console.log('MONGODB Connection FAILED',error);
        process.exit(1);
    }
};
export default connectDataBase;