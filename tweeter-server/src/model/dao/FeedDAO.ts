import {DbFeed} from "../entity/DbFeed";
import {DataPage} from "../entity/DataPage";
import {DbUser} from "../entity/DbUser";

export interface FeedDAO {
    putFeed(feed: DbFeed): Promise<void>;

    putFeeds(users: DbFeed[]): Promise<void>;

    getPageOfFeed(receiverAlias: string, pageSize: number, lastFeed: DbFeed | undefined): Promise<DataPage<DbFeed>>;

    deleteFeed(feed: DbFeed): Promise<void>;
}