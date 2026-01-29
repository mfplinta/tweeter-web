import {AuthenticateResponse, LoginRequest, PostStatusRequest, RegisterRequest} from "tweeter-shared";
import {UserService} from "../model/service/UserService";
import {DB_BACKEND, performErrorReportingOperation} from "./Common";

export let handler = async (event: JSON): Promise<AuthenticateResponse> => {
    const request = RegisterRequest.fromJson(event);

    return await performErrorReportingOperation(async () => {
        return new AuthenticateResponse(true, ...(await new UserService(DB_BACKEND).register(
            request.firstName,
            request.lastName,
            request.alias,
            request.password,
            Uint8Array.from(Buffer.from(request.userImageBase64, 'base64'))
        )));
    });
}