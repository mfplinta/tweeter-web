import {AuthTokenDAO} from "../dao/AuthTokenDAO";
import {AuthToken} from "tweeter-shared";
import {DAOFactory} from "../dao/DAOFactory";
import {FeedDAO} from "../dao/FeedDAO";
import {StoryDAO} from "../dao/StoryDAO";
import {UserDAO} from "../dao/UserDAO";
import {FollowDAO} from "../dao/FollowDAO";

const MILLISECONDS_EXPIRATION = 1000 * 60 * 60 * 12;

export abstract class BaseService {
    protected authTokenDAO: AuthTokenDAO;
    protected feedDAO: FeedDAO;
    protected storyDAO: StoryDAO;
    protected userDAO: UserDAO;
    protected followDAO: FollowDAO;

    public constructor(daoFactory: DAOFactory) {
        this.authTokenDAO = daoFactory.getAuthTokenDAO();
        this.feedDAO = daoFactory.getFeedDAO();
        this.storyDAO = daoFactory.getStoryDAO();
        this.userDAO = daoFactory.getUserDAO();
        this.followDAO = daoFactory.getFollowDAO();
    }

    protected validateAuthToken = async (authTokenDAO: AuthTokenDAO, authToken: AuthToken): Promise<string | null> => {
        let dbAuthToken = await authTokenDAO.getAuthToken(authToken);

        if (dbAuthToken == null) {
            return null;
        }
        if (Date.now() - dbAuthToken.timestamp > MILLISECONDS_EXPIRATION) {
            // Cleanup expired auth token
            await authTokenDAO.deleteAuthToken(authToken);
            return null;
        }

        return dbAuthToken.alias;
    }
}