import mongoose,{isValidObjectId} from 'mongoose';
import {User} from '../models/user.model.js';
import {Subscription} from '../models/subscription.model.js';
import {ApiError} from '../utils/ApiError.js';
import {ApiResponse} from '../utils/ApiResponse.js';
import {asyncHandler} from '../utils/asyncHandler.js';
const toggleSubscription = asyncHandler(async (request,response) => {
    const {channelId} = request.params;
    // TODO: toggle subscription
});
const getUserChannelSubscribers = asyncHandler(async (request,response) => {
    const {channelId} = request.params;
});
const getSubscribedChannels = asyncHandler(async (request,response) => {
    const {subscriberId} = request.params;
});
export {toggleSubscription,getUserChannelSubscribers,getSubscribedChannels};