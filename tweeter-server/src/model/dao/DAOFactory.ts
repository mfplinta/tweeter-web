import {AuthTokenDAO} from "./AuthTokenDAO";
import {FeedDAO} from "./FeedDAO";
import {FollowDAO} from "./FollowDAO";
import {StoryDAO} from "./StoryDAO";
import {UserDAO} from "./UserDAO";

export interface DAOFactory {
    getAuthTokenDAO(): AuthTokenDAO;

    getFeedDAO(): FeedDAO;

    getFollowDAO(): FollowDAO;

    getStoryDAO(): StoryDAO;

    getUserDAO(): UserDAO;
}