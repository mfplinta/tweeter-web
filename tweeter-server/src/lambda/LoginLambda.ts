import {AuthenticateResponse, GetIsFollowerRequest, LoginRequest} from "tweeter-shared";
import {UserService} from "../model/service/UserService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<AuthenticateResponse> => {
    const request = LoginRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new AuthenticateResponse(true, ...(await new UserService(DB_BACKEND).login(request.alias, request.password)));
    });
}