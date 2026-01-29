import {DbFollow} from "../entity/DbFollow";
import {DataPage} from "../entity/DataPage";

export interface FollowDAO {
    putFollow(follow: DbFollow): Promise<void>;

    putFollows(follows: DbFollow[]): Promise<void>;

    getFollow(followerAlias: string, followeeAlias: string): Promise<DbFollow | null>;

    getPageOfFollowees(followerAlias: string, pageSize: number, lastFolloweeAlias: string | undefined): Promise<DataPage<DbFollow>>;

    getPageOfFollowers(followeeAlias: string, pageSize: number, lastFollowerAlias: string | undefined): Promise<DataPage<DbFollow>>;

    deleteFollow(follow: DbFollow): Promise<void>;
}