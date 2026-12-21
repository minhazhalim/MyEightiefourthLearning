import mongoose,{isValidObjectId} from 'mongoose';
import {Tweet} from '../models/tweet.model.js';
import {User} from '../models/user.model.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const createTweet = asyncHandler(async (request,response) => {
    //TODO: create tweet
});
const getUserTweets = asyncHandler(async (request,response) => {
    // TODO: get user tweets
});
const updateTweet = asyncHandler(async (request,response) => {
    //TODO: update tweet
});
const deleteTweet = asyncHandler(async (request,response) => {
    //TODO: delete tweet
});
export {createTweet,getUserTweets,updateTweet,deleteTweet};