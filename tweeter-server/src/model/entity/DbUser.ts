import {User} from "tweeter-shared";

export class DbUser extends User {
    private _passwordHash: string;
    private _followerCount: number;
    private _followeeCount: number;

    public constructor(
        firstName: string,
        lastName: string,
        alias: string,
        imageUrl: string,
        passwordHash: string,
        followerCount: number,
        followeeCount: number
    ) {
        super(firstName, lastName, alias, imageUrl);
        this._passwordHash = passwordHash;
        this._followerCount = followerCount;
        this._followeeCount = followeeCount;
    }

    public get passwordHash(): string {
        return this._passwordHash;
    }

    public set passwordHash(value: string) {
        this._passwordHash = value;
    }

    public get followeeCount(): number {
        return this._followeeCount;
    }

    public set followeeCount(value: number) {
        this._followeeCount = value;
    }

    public get followerCount(): number {
        return this._followerCount;
    }

    public set followerCount(value: number) {
        this._followerCount = value;
    }

    public toUser() {
        return new User(this.firstName, this.lastName, this.alias, this.imageUrl);
    }
}