import {DAOFactory} from "../DAOFactory";
import {AuthTokenDAO} from "../AuthTokenDAO";
import {FeedDAO} from "../FeedDAO";
import {FollowDAO} from "../FollowDAO";
import {StoryDAO} from "../StoryDAO";
import {UserDAO} from "../UserDAO";
import {DynamoDBAuthTokenDAO} from "./DynamoDBAuthtokenDAO";
import {DynamoDBFeedDAO} from "./DynamoDBFeedDAO";
import {DynamoDBFollowDAO} from "./DynamoDBFollowDAO";
import {DynamoDBStoryDAO} from "./DynamoDBStoryDAO";
import {DynamoDBUserDAO} from "./DynamoDBUserDAO";

export class DynamoDBFactory implements DAOFactory {
    getAuthTokenDAO(): AuthTokenDAO {
        return new DynamoDBAuthTokenDAO();
    }

    getFeedDAO(): FeedDAO {
        return new DynamoDBFeedDAO();
    }

    getFollowDAO(): FollowDAO {
        return new DynamoDBFollowDAO();
    }

    getStoryDAO(): StoryDAO {
        return new DynamoDBStoryDAO();
    }

    getUserDAO(): UserDAO {
        return new DynamoDBUserDAO();
    }

}