import {DbUser} from "../entity/DbUser";

export interface UserDAO {
    putUser(user: DbUser): Promise<void>;

    putUsers(users: DbUser[]): Promise<void>;

    updateUser(user: DbUser): Promise<void>;

    getUserByAlias(alias: string): Promise<DbUser | null>;

    deleteUserByAlias(alias: string): Promise<void>;
}