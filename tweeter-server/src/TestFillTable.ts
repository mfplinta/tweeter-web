import {DB_BACKEND} from "./lambda/Common";
import {DbUser} from "./model/entity/DbUser";
import bcryptjs from "bcryptjs";
import {DbFollow} from "./model/entity/DbFollow";

export let handler = async () => {
    // Make sure to increase the write capacities for the follow table, follow index, and user table.

    let mainUsername = "@cat";
    let followername = "@serpent";
    let password = await bcryptjs.hash("password", await bcryptjs.genSalt());
    let imageUrl = "https://faculty.cs.byu.edu/~jwilkerson/cs340/tweeter/images/donald_duck.png";
    let firstName = "first";
    let lastName = "last";

    let numUsers = 10000;
    let batchSize = 25;
    let aliasList: string[] = Array.from({length: numUsers}, (_, i) => followername + (i + 1));
    let followDao = DB_BACKEND.getFollowDAO();
    let userDao = DB_BACKEND.getUserDAO();

    // Create main user
    let user = new DbUser(firstName, lastName, mainUsername, imageUrl, password, 0, 0);
    await userDao.putUser(user);

    console.log('setting followers');
    setFollowers(0);

    console.log('setting users');
    setUsers(0);

    user.followerCount = numUsers;
    await userDao.updateUser(user);


    function setFollowers(i: number) {
        if (i >= numUsers) return;
        else if (i % 1000 == 0) {
            console.log(i + ' followers');
        }
        let followList = aliasList.slice(i, i + batchSize).map(followerAlias => new DbFollow(followerAlias, mainUsername));
        followDao.putFollows(followList)
            .then(() => setFollowers(i + batchSize))
            .catch(err => console.log('error while setting followers: ' + err));
    }

    function setUsers(i: number) {
        if (i >= numUsers) return;
        else if (i % 1000 == 0) {
            console.log(i + ' users');
        }
        let userList = createUserList(i);
        userDao.putUsers(userList)
            .then(() => setUsers(i + batchSize))
            .catch(err => console.log('error while setting users: ' + err));
    }


    function createUserList(i: number) {
        let users: DbUser[] = [];
        // Ensure that we start at alias1 rather than aliaszero.
        let start = i + 1;
        let limit = start + batchSize;
        for (let j = start; j < limit; ++j) {
            let user = new DbUser(firstName + j, lastName + j, followername + j, imageUrl, password, 0, 1);
            users.push(user);
        }
        return users;
    }
};

handler();