import { AuthDAOInterface } from "./AuthDAOInterface";
import { FeedDAOInterface } from "./FeedDAOInterface";
import { FollowDAOInterface } from "./FollowDAOInterface";
import { S3DAOInterface } from "./S3DAOInterface";
import { StoryDAOInterface } from "./StoryDAOInterface";
import { UserDAOInterface } from "./UserDAOInterface";

export interface DAOFactoryInterface
{
    getUserDAO() : UserDAOInterface
    getStoryDAO() : StoryDAOInterface
    getFollowDAO() : FollowDAOInterface
    getFeedDAO() : FeedDAOInterface
    getAuthDAO() : AuthDAOInterface
    getS3DAO() : S3DAOInterface
}