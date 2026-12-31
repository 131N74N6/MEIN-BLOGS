import { TUser } from "./user.model.js";
import userService from "./user.service.js";

class UserController {
    async changeUser(props: TUser["change_raw"]) {
        await userService.changeUserService(props);
        return { message: "this user has changed the profile", success: true };
    }

    async deleteOldProfile(id: string) {
        await userService.deleteCurrentUserOldProfile(id);
        return { message: "successfully delete old profile picture", success: true };
    }

    async deleteUser(id: string) {
        await userService.deleteUserService(id);
        return { message: "successfully delete user", success: true };
    }

    async getCurrentUser(id: string) {
        const user = await userService.getCurrentUser(id);
        return { data: user, message: "user data retrieved successfully", success: true };
    }
}

const userController = new UserController();

export default userController;