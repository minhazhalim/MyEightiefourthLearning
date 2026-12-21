import {Router} from 'express';
import {deleteVideo,getAllVideos,getVideoById,publishAVideo,togglePublishStatus,updateVideo} from '../controllers/video.controller.js';
import {verifyJsonWebToken} from '../middlewares/auth.middleware.js';
import {upload} from '../middlewares/multer.middleware.js';
const router = Router();
router.use(verifyJsonWebToken);
router.route('/').get(getAllVideos).post(upload.fields([
    {
        name: 'videoFile',
        maxCount: 1,
    },
    {
        name: 'thumbnail',
        maxCount: 1,
    },
]),
publishAVideo,
);
router.route('/:videoId').get(getVideoById).delete(deleteVideo).patch(upload.single('thumbnail'),updateVideo);