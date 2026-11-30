import { AuthDAOInterface } from "../interface/AuthDAOInterface";
import { DAOFactoryInterface } from "../interface/DAOFactoryInterface";
import { FeedDAOInterface } from "../interface/FeedDAOInterface";
import { FollowDAOInterface } from "../interface/FollowDAOInterface";
import { S3DAOInterface } from "../interface/S3DAOInterface";
import { StoryDAOInterface } from "../interface/StoryDAOInterface";
import { UserDAOInterface } from "../interface/UserDAOInterface";
import { AuthDAO } from "./AuthDAO";
import { FeedDAO } from "./FeedDAO";
import { FollowDAO } from "./FollowDAO";
import { S3DAO } from "./S3DAO";
import { StoryDAO } from "./StoryDAO";
import { UserDAO } from "./UserDAO";

    export class DAOFactory implements DAOFactoryInterface {
        getUserDAO(): UserDAOInterface {
            return new UserDAO()
        }
        getStoryDAO(): StoryDAOInterface {
            return new StoryDAO()
        }
        getFollowDAO(): FollowDAOInterface {
            return new FollowDAO()
        }
        getFeedDAO(): FeedDAOInterface {
            return new FeedDAO()
        }
        getAuthDAO(): AuthDAOInterface {
            return new AuthDAO()
        }
        getS3DAO(): S3DAOInterface {
            return new S3DAO()
        }
}