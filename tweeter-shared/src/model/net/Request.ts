import {AuthToken} from "../domain/AuthToken";
import {User} from "../domain/User";
import {Status} from "../domain/Status";
import {HTTP_EXCEPTIONS} from "../../util/Exceptions";

export abstract class TweeterRequest {

}

export class LoginRequest extends TweeterRequest {
    alias: string;
    password: string;

    constructor(username: string, password: string) {
        super();
        this.alias = username;
        this.password = password;
    }

    static fromJson(json: JSON): LoginRequest {
        let jsonObject: LoginRequest = JSON.parse(JSON.stringify(json)) as LoginRequest;

        if (jsonObject.alias == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "alias is undefined");
        }
        if (jsonObject.password == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "password is undefined");
        }

        return jsonObject;
    }
}

export class RegisterRequest extends TweeterRequest {
    firstName: string;
    lastName: string;
    alias: string;
    password: string;
    userImageBase64: string;

    constructor(firstName: string, lastName: string, alias: string, password: string, userImageBase64: string) {
        super();
        this.firstName = firstName;
        this.lastName = lastName;
        this.alias = alias;
        this.password = password;
        this.userImageBase64 = userImageBase64;
    }

    static fromJson(json: JSON): RegisterRequest {
        let jsonObject: RegisterRequest = JSON.parse(JSON.stringify(json)) as RegisterRequest;

        if (jsonObject.alias == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "alias is undefined");
        }
        if (jsonObject.password == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "password is undefined");
        }
        if (jsonObject.firstName == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "firstName is undefined");
        }
        if (jsonObject.lastName == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "lastName is undefined");
        }
        if (jsonObject.userImageBase64 == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "userImageBase64 is undefined");
        }

        return jsonObject;
    }
}

interface AuthenticatedRequestJson {
    authToken: JSON;
}

export class LogoutRequest extends TweeterRequest {
    authToken: AuthToken;

    constructor(authToken: AuthToken) {
        super();
        this.authToken = authToken;
    }

    static fromJson(json: JSON): LogoutRequest {
        const jsonObject: AuthenticatedRequestJson =
            json as unknown as AuthenticatedRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "LogoutRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        return new LogoutRequest(deserializedToken);
    }
}

export class GetUserRequest extends TweeterRequest {
    authToken: AuthToken;
    alias: string;

    constructor(authToken: AuthToken, alias: string) {
        super();
        this.authToken = authToken;
        this.alias = alias;
    }

    static fromJson(json: JSON): GetUserRequest {
        interface GetUserRequestJson extends AuthenticatedRequestJson {
            alias: string;
        }

        const jsonObject: GetUserRequestJson =
            json as unknown as GetUserRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.alias == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "alias is undefined");
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "GetUserRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        return new GetUserRequest(deserializedToken, jsonObject.alias);
    }
}

export class LoadMoreStatusItemsRequest extends TweeterRequest {
    authToken: AuthToken;
    user: User;
    pageSize: number;
    lastItem: Status | null;

    constructor(authToken: AuthToken, user: User, pageSize: number, lastItem: Status | null) {
        super();
        this.authToken = authToken;
        this.user = user;
        this.pageSize = pageSize;
        this.lastItem = lastItem;
    }

    static fromJson(json: JSON): LoadMoreStatusItemsRequest {
        interface LoadMoreStatusItemsRequestJson extends AuthenticatedRequestJson {
            user: JSON;
            pageSize: number;
            lastItem: JSON;
        }

        const jsonObject: LoadMoreStatusItemsRequestJson =
            json as unknown as LoadMoreStatusItemsRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.user == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "user is undefined");
        }
        if (jsonObject.pageSize == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "pageSize is undefined");
        }

        const deserializedUser = User.fromJson(JSON.stringify(jsonObject.user));

        if (deserializedUser === null) {
            throw new Error(
                "LoadMoreStatusItemsRequestJson, could not deserialize user with json:\n" +
                JSON.stringify(jsonObject.user)
            );
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "LoadMoreStatusItemsRequestJson, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        const deserializedLastItem = jsonObject.lastItem != null ? Status.fromJson(
            JSON.stringify(jsonObject.lastItem)
        ) : null;

        return new LoadMoreStatusItemsRequest(deserializedToken, deserializedUser, jsonObject.pageSize, deserializedLastItem);
    }
}

export class PostStatusRequest extends TweeterRequest {
    authToken: AuthToken;
    newStatus: Status;

    constructor(authToken: AuthToken, newStatus: Status) {
        super();
        this.authToken = authToken;
        this.newStatus = newStatus;
    }

    static fromJson(json: JSON): PostStatusRequest {
        interface PostStatusRequestJson extends AuthenticatedRequestJson {
            newStatus: JSON;
        }

        const jsonObject: PostStatusRequestJson =
            json as unknown as PostStatusRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.newStatus == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "newStatus is undefined");
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "PostStatusRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        const deserializedStatus = Status.fromJson(JSON.stringify(jsonObject.newStatus));

        if (deserializedStatus === null) {
            throw new Error(
                "PostStatusRequest, could not deserialize status with json:\n" +
                JSON.stringify(jsonObject.newStatus)
            );
        }

        return new PostStatusRequest(deserializedToken, deserializedStatus);
    }
}

export class LoadMoreUserItemsRequest extends TweeterRequest {
    authToken: AuthToken;
    user: User;
    pageSize: number;
    lastItem: User | null;

    constructor(authToken: AuthToken, user: User, pageSize: number, lastItem: User | null) {
        super();
        this.authToken = authToken;
        this.user = user;
        this.pageSize = pageSize;
        this.lastItem = lastItem;
    }

    static fromJson(json: JSON): LoadMoreUserItemsRequest {
        interface LoadMoreUserItemsRequestJson extends AuthenticatedRequestJson {
            user: JSON;
            pageSize: number;
            lastItem: JSON;
        }

        const jsonObject: LoadMoreUserItemsRequestJson =
            json as unknown as LoadMoreUserItemsRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.user == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "user is undefined");
        }
        if (jsonObject.pageSize == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "pageSize is undefined");
        }

        const deserializedUser = User.fromJson(JSON.stringify(jsonObject.user));

        if (deserializedUser === null) {
            throw new Error(
                "LoadMoreUserItemsRequest, could not deserialize user with json:\n" +
                JSON.stringify(jsonObject.user)
            );
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "LoadMoreUserItemsRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        const deserializedLastItem = jsonObject.lastItem != null ? User.fromJson(
            JSON.stringify(jsonObject.lastItem)
        ) : null;

        return new LoadMoreUserItemsRequest(deserializedToken, deserializedUser, jsonObject.pageSize, deserializedLastItem);
    }
}

export class GetIsFollowerRequest extends TweeterRequest {
    authToken: AuthToken;
    user: User;
    selectedUser: User;

    constructor(authToken: AuthToken, user: User, selectedUser: User) {
        super();
        this.authToken = authToken;
        this.user = user;
        this.selectedUser = selectedUser;
    }

    static fromJson(json: JSON): GetIsFollowerRequest {
        interface GetIsFollowerRequestJson extends AuthenticatedRequestJson {
            user: JSON;
            selectedUser: JSON;
        }

        const jsonObject: GetIsFollowerRequestJson =
            json as unknown as GetIsFollowerRequestJson;

        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.user == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "user is undefined");
        }
        if (jsonObject.selectedUser == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "selectedUser is undefined");
        }

        const deserializedUser = User.fromJson(JSON.stringify(jsonObject.user));

        if (deserializedUser === null) {
            throw new Error(
                "GetIsFollowerRequest, could not deserialize user with json:\n" +
                JSON.stringify(jsonObject.user)
            );
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "GetIsFollowerRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        const deserializedSelectedUser = User.fromJson(JSON.stringify(jsonObject.selectedUser));

        if (deserializedSelectedUser === null) {
            throw new Error(
                "GetIsFollowerRequest, could not deserialize user with json:\n" +
                JSON.stringify(jsonObject.user)
            );
        }

        return new GetIsFollowerRequest(deserializedToken, deserializedUser, deserializedSelectedUser);
    }
}

export class FollowerOperationsRequest extends TweeterRequest {
    authToken: AuthToken;
    user: User;

    constructor(authToken: AuthToken, user: User) {
        super();
        this.authToken = authToken;
        this.user = user;
    }

    static fromJson(json: JSON): FollowerOperationsRequest {

        interface FollowerOperationsRequestJson extends AuthenticatedRequestJson {
            user: JSON;
        }

        const jsonObject: FollowerOperationsRequestJson =
            json as unknown as FollowerOperationsRequestJson;


        if (jsonObject.authToken == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "authToken is undefined");
        }
        if (jsonObject.user == null) {
            throw new Error(HTTP_EXCEPTIONS.badRequest + "user is undefined");
        }

        const deserializedUser = User.fromJson(JSON.stringify(jsonObject.user));

        if (deserializedUser === null) {
            throw new Error(
                "FollowerOperationsRequest, could not deserialize user with json:\n" +
                JSON.stringify(jsonObject.user)
            );
        }

        const deserializedToken = AuthToken.fromJson(
            JSON.stringify(jsonObject.authToken)
        );

        if (deserializedToken === null) {
            throw new Error(
                "FollowerOperationsRequest, could not deserialize token with json:\n" +
                JSON.stringify(jsonObject.authToken)
            );
        }

        return new FollowerOperationsRequest(deserializedToken, deserializedUser);
    }
}