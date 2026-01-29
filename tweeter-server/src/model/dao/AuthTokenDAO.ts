import {DbAuthToken} from "../entity/DbAuthToken";
import {AuthToken} from "tweeter-shared";

export interface AuthTokenDAO {
    putAuthToken(authToken: DbAuthToken): Promise<void>;

    getAuthToken(authToken: AuthToken): Promise<DbAuthToken | null>;

    deleteAuthToken(authToken: AuthToken): Promise<void>;
}