import jwt from 'jsonwebtoken';
import {User} from '../models/user.model.js';
import {ApiError} from '../utils/apiError.js';
import {asyncHandler} from '../utils/asyncHandler.js';
export const verifyJsonWebToken = asyncHandler(async(request,__dirname,next) => {
    try {
        const token = request.cookies?.accessToken || request.header('Authorization')?.replace('Bearer ',"");
        if(!token){
            throw new ApiError(401,'Unauthorized Request');
        }
        const decodedToken = jwt.verify(token,process.env.ACCESS_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id).select('-password -refreshToken');
        if(!user){
            throw new ApiError(401,'Invalid Access Token');
        }
        request.user = user;
        next();
    }catch(error){
        throw new ApiError(401,error?.message || 'Invalid Access Token');
    }
});