import {AuthToken, HTTP_EXCEPTIONS, User} from "tweeter-shared";
import bcryptjs from "bcryptjs";
import {S3DAO} from "../dao/S3DAO";
import {DbUser} from "../entity/DbUser";
import {DAOFactory} from "../dao/DAOFactory";
import {BaseService} from "./BaseService";
import {DbAuthToken} from "../entity/DbAuthToken";

export class UserService extends BaseService {
    private _s3DAO: S3DAO;

    public constructor(daoFactory: DAOFactory) {
        super(daoFactory);
        this._s3DAO = new S3DAO();
    }

    public async login(
        alias: string,
        password: string
    ): Promise<[User, AuthToken]> {
        let sanitizedAlias = "@" + alias.replace("@", "");
        let dbUser = await this.userDAO.getUserByAlias(sanitizedAlias);

        if (dbUser == null) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "User not found");
        }

        if (!await bcryptjs.compare(password, dbUser.passwordHash)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Incorrect password");
        }

        let authToken = AuthToken.Generate();
        await this.authTokenDAO.putAuthToken(new DbAuthToken(authToken.token, authToken.timestamp, dbUser.alias));

        return [dbUser.toUser(), authToken];
    };

    public async register(
        firstName: string,
        lastName: string,
        alias: string,
        password: string,
        userImageBytes: Uint8Array
    ): Promise<[User, AuthToken]> {
        let sanitizedAlias = "@" + alias.replace("@", "");
        let dbUser = await this.userDAO.getUserByAlias(sanitizedAlias);

        if (!!dbUser) {
            throw new Error(HTTP_EXCEPTIONS.conflict + `User with alias ${sanitizedAlias} already exists`);
        }

        let imageUrl = await this._s3DAO.putFile(sanitizedAlias, userImageBytes);
        let hashedPassword = await bcryptjs.hash(password, await bcryptjs.genSalt());
        let newUser = new DbUser(firstName, lastName, sanitizedAlias, imageUrl, hashedPassword, 0, 0);

        await this.userDAO.putUser(newUser);

        let authToken = AuthToken.Generate();
        await this.authTokenDAO.putAuthToken(new DbAuthToken(authToken.token, authToken.timestamp, newUser.alias));

        return [newUser.toUser(), authToken];
    };

    public async logout(authToken: AuthToken): Promise<void> {
        await this.authTokenDAO.deleteAuthToken(authToken);
    };

    public async getUser(
        authToken: AuthToken,
        alias: string
    ): Promise<User | null> {
        if (!await this.validateAuthToken(this.authTokenDAO, authToken)) {
            throw new Error(HTTP_EXCEPTIONS.unauthorized + "Invalid auth token");
        }

        return (await this.userDAO.getUserByAlias(alias))?.toUser() ?? null;
    };
}