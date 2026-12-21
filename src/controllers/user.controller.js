import jwt from 'jsonwebtoken';
import mongoose from 'mongoose';
import {asyncHandler} from '../utils/asyncHandler.js';
import {ApiError} from '../utils/apiError.js';
import {ApiResponse} from '../utils/apiResponse.js';
import {uploadOnCloudinary} from '../utils/cloudinary.js';
import {User} from '../models/user.model.js'
const generateAccessAndRefreshTokens = async (userId) => {
    try {
        const user = await User.findById(userId);
        const accessToken = user.generateAccessToken();
        const refreshToken = user.generateRefreshToken();
        user.refreshToken = refreshToken;
        await user.save({validateBeforeSave: false});
        return {accessToken,refreshToken};
    }catch(error){
        throw new ApiError(500,'Something went wrong while generating refresh and access token');
    }
};
const registerUser = asyncHandler(async (request,response) => {
    const {fullName,email,username,password} = request.body;
    if([fullName,email,username,password].some((field) => field?.trim() === "")){
        throw new ApiError(400,'All Fields are Required');
    }
    const existedUser = await User.findOne({$or: [{username},{email}]});
    if(existedUser){
        throw new ApiError(409,'User with email or username already exists');
    }
    const avatarLocalPath = request.files?.avatar[0]?.path;
    let coverImageLocalPath;
    if(request.files && Array.isArray(request.files.coverImage) && request.files.coverImage.length > 0){
        coverImageLocalPath = request.files.coverImage[0].path;
    }
    if(!avatarLocalPath){
        throw new ApiError(400,'Avatar File is Required');
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    if(!avatar){
        throw new ApiError(400,'Avatar File is Required');
    }
    const user = await User.create({
        fullName,
        avatar: avatar.url,
        coverImage: coverImage?.url || "",
        email,
        password,
        username: username.toLowerCase(),
    });
    const createdUser = await User.findById(user._id).select('-password -refreshToken');
    if(!createdUser){
        throw new ApiError(500,'Something went wrong while registering the user');
    }
    return response.status(201).json(new ApiResponse(200,createdUser,'User Registered Successfully'));
});
const loginUser = asyncHandler(async (request,response) => {
    const {email,username,password} = request.body;
    if(!username && !email){
        throw new ApiError(400,'Username or Email is Required');
    }
    const user = await User.findOne({$or: [{username},{email}]});
    if(!user){
        throw new ApiError(404,'User Does not Exist');
    }
    const isPasswordValid = await user.isPasswordCorrect(password);
    if(!isPasswordValid){
        throw new ApiError(401,'Invalid User Credentials');
    }
    const {accessToken,refreshToken} = await generateAccessAndRefreshTokens(user._id);
    const loggedInUser = await User.findById(user._id).select('-password -refreshToken');
    const options = {httpOnly: true,secure: true};
    return response.status(200).cookie('accessToken',accessToken,options).cookie('refreshToken',refreshToken,options).json(new ApiResponse(
        200,
        {
            user: loggedInUser,accessToken,refreshToken,
        },
        'User Logged in Successfully',
    ));
});
const logoutUser = asyncHandler(async (request,response) => {
    await User.findByIdAndUpdate(
        request.user._id,
        {
            $unset: {
                refreshToken: 1,
            },
        },
        {
            new: true,
        },
    );
    const options = {httpOnly: true,secure: true};
    return response.status(200).clearCookie('accessToken',options).clearCookie('refreshToken',options).json(new ApiResponse(200,{},'User Logged Out'));
});
const refreshAccessToken = asyncHandler(async (request,response) => {
    const incomingRefreshToken = request.cookies.refreshToken || request.body.refreshToken;
    if(!incomingRefreshToken){
        throw new ApiResponse(401,'Unauthorized Request');
    }
    try {
        const decodedToken = jwt.verify(incomingRefreshToken,process.env.REFRESH_TOKEN_SECRET);
        const user = await User.findById(decodedToken?._id);
        if(!user){
            throw new ApiError(401,'Invalid Refresh Token');
        }
        if(incomingRefreshToken !== user?.refreshToken){
            throw new ApiError(401,'Refresh Token is Expired or Used');
        }
        const options = {httpOnly: true,secure: true};
        const {accessToken,newRefreshToken} = await generateAccessAndRefreshTokens(user._id);
        return response.status(200).cookie('accessToken',accessToken,options).cookie('refreshToken',newRefreshToken,options).json(new ApiResponse(
            200,
            {accessToken,refreshToken: newRefreshToken},
            'Access Token Refreshed',
        ));
    }catch(error){
        throw new ApiError(401, error?.message || 'Invalid Refresh Token');
    }
});
const changeCurrentPassword = asyncHandler(async (request,response) => {
    const {oldPassword,newPassword} = request.body;
    const user = await User.findById(request.user?._id);
    const isPasswordCorrect = await user.isPasswordCorrect(oldPassword);
    if(!isPasswordCorrect){
        throw new ApiError(400,'Invalid Old Password');
    }
    user.password = newPassword;
    await user.save({validateBeforeSave: false});
    return response.status(200).json(new ApiResponse(200,{},'Password Changed Successfully'));
});
const getCurrentUser = asyncHandler(async (request,response) => {
    return response.status(200).json(new ApiResponse(
        200,
        request.user,
        'User Fetched Successfully',
    ));
});
const updateAccountDetails = asyncHandler(async (request,response) => {
    const {fullName,email} = request.body;
    if(!fullName || !email){
        throw new ApiError(400,'All Fields are Required');
    }
    const user = await User.findByIdAndUpdate(
        request.user?._id,
        {
            $set: {
                fullName,
                email: email,
            },
        },
        {new: true},
    ).select('-password');
    return response.status(200).json(new ApiResponse(200,user,'Account Details Updated Successfully'));
});
const updateUserAvatar = asyncHandler(async(request,response) => {
    const avatarLocalPath = request.file?.path;
    if(!avatarLocalPath){
        throw new ApiError(400,"Avatar File is Missing");
    }
    const avatar = await uploadOnCloudinary(avatarLocalPath);
    if(!avatar.url){
        throw new ApiError(400,"Error While Uploading on Avatar");
    }
    const user = await User.findByIdAndUpdate(
        request.user?._id,
        {
            $set: {
                avatar: avatar.url,
            },
        },
        {new: true},
    ).select("-password");
    return response.status(200).json(new ApiResponse(200,user,"Avatar Image Updated Successfully"));
});
const updateUserCoverImage = asyncHandler(async(request,response) => {
    const coverImageLocalPath = request.file?.path;
    if(!coverImageLocalPath){
        throw new ApiError(400,"Cover Image File is Missing");
    }
    const coverImage = await uploadOnCloudinary(coverImageLocalPath);
    if(!coverImage.url){
        throw new ApiError(400,"Error While Uploading on Avatar");
    }
    const user = await User.findByIdAndUpdate(
        request.user?._id,
        {
            $set: {
                coverImage: coverImage.url,
            },
        },
        {new: true},
    ).select("-password");
    return response.status(200).json(new ApiResponse(200,user,"Cover Image Updated Successfully"));
});
const getUserChannelProfile = asyncHandler(async(request,response) => {
    const {username} = request.params;
    if(!username?.trim()){
        throw new ApiError(400,"Username is Missing");
    }
    const channel = await User.aggregate([
        {
            $match: {
                username: username?.toLowerCase(),
            },
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "channel",
                as: "subscribers",
            },
        },
        {
            $lookup: {
                from: "subscriptions",
                localField: "_id",
                foreignField: "subscriber",
                as: "subscribedTo",
            },
        },
        {
            $addFields: {
                subscribersCount: {
                    $size: "$subscribers",
                },
                channelsSubscribedToCount: {
                    $size: "$subscribedTo",
                },
                isSubscribed: {
                    $cond: {
                        if: {$in: [request.user?._id, "$subscribers.subscriber"]},
                        then: true,
                        else: false,
                    },
                },
            },
        },
        {
            $project: {
                fullName: 1,
                username: 1,
                subscribersCount: 1,
                channelsSubscribedToCount: 1,
                isSubscribed: 1,
                avatar: 1,
                coverImage: 1,
                email: 1,
            },
        },
    ]);
    if(!channel?.length){
        throw new ApiError(404,"Channel Does Not Exists");
    }
    return response.status(200).json(new ApiResponse(200,channel[0],"User Channel Fetched Successfully"));
});
const getWatchHistory = asyncHandler(async(request,response) => {
    const user = await User.aggregate([
        {
            $match: {
                _id: new mongoose.Types.ObjectId(request.user._id),
            }
        },
        {
            $lookup: {
                from: "videos",
                localField: "watchHistory",
                foreignField: "_id",
                as: "watchHistory",
                pipeline: [
                    {
                        $lookup: {
                            from: "users",
                            localField: "owner",
                            foreignField: "_id",
                            as: "owner",
                            pipeline: [
                                {
                                    $project: {
                                        fullName: 1,
                                        username: 1,
                                        avatar: 1,
                                    }
                                }
                            ]
                        }
                    },
                    {
                        $addFields:{
                            owner:{
                                $first: "$owner",
                            }
                        }
                    }
                ]
            }
        }
    ]);
    return response.status(200).json(new ApiResponse(
            200,
            user[0].watchHistory,
            "Watch History Fetched Successfully",
        ),
    );
});
export {registerUser,loginUser,logoutUser,refreshAccessToken,changeCurrentPassword,getCurrentUser,updateAccountDetails,updateUserAvatar,updateUserCoverImage,getUserChannelProfile,getWatchHistory};