import {AuthToken, User, Status, HTTP_EXCEPTIONS} from "tweeter-shared";
import {DbStory} from "../entity/DbStory";
import {DbFeed} from "../entity/DbFeed";
import {BaseService} from "./BaseService";
import {DB_BACKEND} from "../../lambda/Common";

const BATCH_SIZE_FOR_FEED = 25;

export class StatusService extends BaseService {
    public async loadMoreFeedItems(
        authToken: AuthToken,
        user: User,
        pageSize: number,
        lastItem: Status | null
    ): Promise<[Status[], boolean]> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let statuses: Status[] = [];
        let dbFeed = await this.feedDAO.getPageOfFeed(user.alias, pageSize, lastItem != null ? new DbFeed(user.alias, lastItem.timestamp, lastItem.user.alias, lastItem.post) : undefined);

        // TODO: Potential performance bottleneck
        await dbFeed.values.reduce(async (promise, dbFeed) => {
            await promise;
            let dbUser = await this.userDAO.getUserByAlias(dbFeed.senderAlias);
            if (dbUser == null) {
                throw new Error(HTTP_EXCEPTIONS.notFound + `Unable to fetch user ${dbFeed.senderAlias}`);
            }

            statuses.push(new Status(dbFeed.content, dbUser.toUser(), dbFeed.timestamp));
        }, Promise.resolve());

        return [statuses, dbFeed.hasMorePages];
    }

    public async loadMoreStoryItems(
        authToken: AuthToken,
        user: User,
        pageSize: number,
        lastItem: Status | null
    ): Promise<[Status[], boolean]> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let statuses: Status[] = [];
        let dbStory = await this.storyDAO.getPageOfStory(user.alias, pageSize, lastItem != null ? new DbStory(user.alias, lastItem.timestamp, lastItem.post) : undefined);

        // TODO: Potential performance bottleneck
        await dbStory.values.reduce(async (promise, dbStory) => {
            await promise;
            let dbUser = await this.userDAO.getUserByAlias(dbStory.senderAlias);
            if (dbUser == null) {
                throw new Error(HTTP_EXCEPTIONS.notFound + `Unable to fetch user ${dbStory.senderAlias}`);
            }

            statuses.push(new Status(dbStory.content, dbUser.toUser(), dbStory.timestamp));
        }, Promise.resolve());

        return [statuses, dbStory.hasMorePages];
    }

    public async postStatus(
        authToken: AuthToken,
        newStatus: Status
    ): Promise<void> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let user = await this.userDAO.getUserByAlias(newStatus.user.alias);

        if (user == null) {
            throw new Error(HTTP_EXCEPTIONS.notFound + `Unable to fetch user ${newStatus.user.alias}`);
        }

        await this.storyDAO.putStory(new DbStory(user.alias, newStatus.timestamp, newStatus.post));
    };

    public async postStatusInFeeds(
        authToken: AuthToken,
        newStatus: Status,
        followersAlias: string[]
    ) {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let startIndex = 0;

        do {
            const endIndex = Math.min(startIndex + BATCH_SIZE_FOR_FEED, followersAlias.length);
            const batch = followersAlias.slice(startIndex, endIndex);
            console.log(`StatusService, putting batch of ${batch.length} feeds`);
            await this.feedDAO.putFeeds(batch.map(followerAlias => {
                return new DbFeed(followerAlias, newStatus.timestamp, newStatus.user.alias, newStatus.post)
            }));
            startIndex += BATCH_SIZE_FOR_FEED;
        } while (startIndex < followersAlias.length);


    }
}