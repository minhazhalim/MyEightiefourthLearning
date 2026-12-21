import mongoose,{isValidObjectId} from 'mongoose';
import {Video} from '../models/video.model.js';
import {User} from '../models/user.model.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {asyncHandler} from '../utils/asyncHandler.js';
import {uploadOnCloudinary} from "../utils/cloudinary.js";
const getAllVideos = asyncHandler(async (request,response) => {
    const {page = 1,limit = 10,query,sortBy,sortType,userId} = request.query;
    //TODO: get all videos based on query, sort, pagination
});
const publishAVideo = asyncHandler(async (request,response) => {
    const {title,description} = request.body;
    // TODO: get video, upload to cloudinary, create video
});
const getVideoById = asyncHandler(async (request,response) => {
    const {videoId} = request.params;
    //TODO: get video by id
});
const updateVideo = asyncHandler(async (request,response) => {
    const {videoId} = request.params;
    //TODO: update video details like title, description, thumbnail
});
const deleteVideo = asyncHandler(async (request,response) => {
    const {videoId} = request.params;
    //TODO: delete video
});
const togglePublishStatus = asyncHandler(async (request,response) => {
    const {videoId} = request.params;
});
export {getAllVideos,publishAVideo,getVideoById,updateVideo,deleteVideo,togglePublishStatus};