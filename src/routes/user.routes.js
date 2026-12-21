import {Router} from 'express';
import {loginUser,logoutUser,registerUser,refreshAccessToken,changeCurrentPassword,getCurrentUser,updateUserAvatar,updateUserCoverImage,getUserChannelProfile,getWatchHistory,updateAccountDetails} from '../controllers/user.controller.js';
import {upload} from '../middlewares/multer.middleware.js';
import {verifyJsonWebToken} from '../middlewares/auth.middleware.js';
const router = Router();
router.route('/register').post(upload.fields([
    {
        name: 'avatar',
        maxCount: 1,
    },
    {
        name: 'coverImage',
        maxCount: 1,
    },
]),
registerUser,
);
router.route('/login').post(loginUser);
router.route('/logout').post(verifyJsonWebToken,logoutUser);
router.route('/refresh-token').post(refreshAccessToken);
router.route('/change-password').post(verifyJsonWebToken,changeCurrentPassword);
router.route('/current-user').get(verifyJsonWebToken,getCurrentUser);