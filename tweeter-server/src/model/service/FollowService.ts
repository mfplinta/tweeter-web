import {AuthToken, User, HTTP_EXCEPTIONS} from "tweeter-shared";
import {BaseService} from "./BaseService";
import {DbFollow} from "../entity/DbFollow";

export class FollowService extends BaseService {

    public async loadMoreFollowers(
        authToken: AuthToken,
        user: User,
        pageSize: number,
        lastItem: User | null
    ): Promise<[User[], boolean]> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let followers: User[] = [];
        let dbFollowers = await this.followDAO.getPageOfFollowers(user.alias, pageSize, lastItem?.alias);

        // TODO: Potential performance bottleneck
        await dbFollowers.values.reduce(async (promise, dbFollow) => {
            await promise;
            let dbUser = await this.userDAO.getUserByAlias(dbFollow.followerAlias);
            if (dbUser == null) {
                throw new Error(HTTP_EXCEPTIONS.notFound + `Unable to fetch user ${dbFollow.followerAlias}`);
            }

            followers.push(dbUser.toUser());
        }, Promise.resolve());

        return [followers, dbFollowers.hasMorePages];
    }

    public async loadMoreFollowersAlias(
        authToken: AuthToken,
        user: User,
        pageSize: number,
        lastItem: string | null
    ): Promise<[string[], boolean]> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let dbFollowers = await this.followDAO.getPageOfFollowers(user.alias, pageSize, lastItem ?? undefined);
        
        return [dbFollowers.values.map(follow => follow.followerAlias), dbFollowers.hasMorePages];
    }

    public async loadMoreFollowees(
        authToken: AuthToken,
        user: User,
        pageSize: number,
        lastItem: User | null
    ): Promise<[User[], boolean]> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let followees: User[] = [];
        let dbFollowees = await this.followDAO.getPageOfFollowees(user.alias, pageSize, lastItem?.alias);

        // TODO: Potential performance bottleneck
        await dbFollowees.values.reduce(async (promise, dbFollow) => {
            await promise;
            let dbUser = await this.userDAO.getUserByAlias(dbFollow.followeeAlias);
            if (dbUser == null) {
                throw new Error(HTTP_EXCEPTIONS.notFound + `Unable to fetch user ${dbFollow.followerAlias}`);
            }

            followees.push(dbUser.toUser());
        }, Promise.resolve());

        return [followees, dbFollowees.hasMorePages];
    }

    public async getIsFollowerStatus(
        authToken: AuthToken,
        user: User,
        selectedUser: User
    ): Promise<boolean> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        return !!await this.followDAO.getFollow(user.alias, selectedUser.alias);
    };

    public async getFolloweesCount(
        authToken: AuthToken,
        user: User
    ): Promise<number> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let dbUser = await this.userDAO.getUserByAlias(user.alias);

        if (dbUser == null) {
            throw new Error("User not found");
        }

        return dbUser.followeeCount;
    };

    public async getFollowersCount(
        authToken: AuthToken,
        user: User
    ): Promise<number> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let dbUser = await this.userDAO.getUserByAlias(user.alias);

        if (dbUser == null) {
            throw new Error("User not found");
        }

        return dbUser.followerCount;
    };

    public async follow(
        authToken: AuthToken,
        userToFollow: User
    ): Promise<[followersCount: number, followeesCount: number]> {
        let loggedAlias = await this.validateAuthToken(this.authTokenDAO, authToken);

        if (!loggedAlias) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let dbUserLogged = await this.userDAO.getUserByAlias(loggedAlias);
        let dbUserToFollow = await this.userDAO.getUserByAlias(userToFollow.alias);

        if (!dbUserLogged) {
            throw new Error(HTTP_EXCEPTIONS.notFound + "Logged user not found");
        }

        if (!dbUserToFollow) {
            throw new Error(HTTP_EXCEPTIONS.notFound + "User to follow not found");
        }

        let alreadyFollows = await this.followDAO.getFollow(dbUserLogged.alias, dbUserToFollow.alias);

        if (!!alreadyFollows) {
            throw new Error(HTTP_EXCEPTIONS.conflict + `${dbUserLogged.alias} already follows ${dbUserToFollow.alias}`);
        }

        await this.followDAO.putFollow(new DbFollow(dbUserLogged.alias, dbUserToFollow.alias));

        dbUserLogged.followeeCount += 1;
        dbUserToFollow.followerCount += 1;

        await this.userDAO.updateUser(dbUserLogged);
        await this.userDAO.updateUser(dbUserToFollow);

        return [dbUserToFollow.followerCount, dbUserToFollow.followeeCount];
    };

    public async unfollow(
        authToken: AuthToken,
        userToUnfollow: User
    ): Promise<[followersCount: number, followeesCount: number]> {
        let loggedAlias = await this.validateAuthToken(this.authTokenDAO, authToken);

        if (!loggedAlias) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        let dbUserLogged = await this.userDAO.getUserByAlias(loggedAlias);
        let dbUserToUnfollow = await this.userDAO.getUserByAlias(userToUnfollow.alias);

        if (!dbUserLogged) {
            throw new Error(HTTP_EXCEPTIONS.notFound + "Logged user not found");
        }

        if (!dbUserToUnfollow) {
            throw new Error(HTTP_EXCEPTIONS.notFound + "User to unfollow not found");
        }

        let alreadyFollows = await this.followDAO.getFollow(dbUserLogged.alias, dbUserToUnfollow.alias);

        if (!alreadyFollows) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + `${dbUserLogged.alias} does not follow ${dbUserToUnfollow.alias}`);
        }

        await this.followDAO.deleteFollow(new DbFollow(loggedAlias, userToUnfollow.alias));

        dbUserLogged.followeeCount -= 1;
        dbUserToUnfollow.followerCount -= 1;

        await this.userDAO.updateUser(dbUserLogged);
        await this.userDAO.updateUser(dbUserToUnfollow);

        return [dbUserToUnfollow.followerCount, dbUserToUnfollow.followeeCount];
    };
}
