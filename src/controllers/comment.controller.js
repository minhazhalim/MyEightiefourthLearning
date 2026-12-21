import mongoose from 'mongoose';
import {Comment} from '../models/comment.model.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const getVideoComments = asyncHandler(async (request, response) => {
    //TODO: get all comments for a video
    const {videoId} = request.params
    const {page = 1, limit = 10} = request.query

});
const addComment = asyncHandler(async (request, response) => {
    // TODO: add a comment to a video
});
const updateComment = asyncHandler(async (request, response) => {
    // TODO: update a comment
});
const deleteComment = asyncHandler(async (request, response) => {
    // TODO: delete a comment
});
export {getVideoComments,addComment,updateComment,deleteComment};