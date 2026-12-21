import mongoose,{isValidObjectId} from 'mongoose';
import {Like} from '../models/like.model.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const toggleVideoLike = asyncHandler(async (request,response) => {
    const {videoId} = request.params
    //TODO: toggle like on video
});
const toggleCommentLike = asyncHandler(async (request,response) => {
    const {commentId} = req.params
    //TODO: toggle like on comment
});
const toggleTweetLike = asyncHandler(async (request,response) => {
    const {tweetId} = req.params
    //TODO: toggle like on tweet
    }
);
const getLikedVideos = asyncHandler(async (request,response) => {
    //TODO: get all liked videos
});
export {toggleCommentLike,toggleTweetLike,toggleVideoLike,getLikedVideos};