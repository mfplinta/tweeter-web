import {AuthToken, GetUserRequest, GetUserResponse} from "tweeter-shared";
import {UserService} from "../model/service/UserService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<GetUserResponse> => {
    const request = GetUserRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new GetUserResponse(true, await new UserService(DB_BACKEND).getUser(AuthToken.fromJson(JSON.stringify(request.authToken))!, request.alias));
    });
}