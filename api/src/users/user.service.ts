import userRepository from "./user.repository";
import { uploadToCloudinary } from "../cloudinary/service";
import { v2 } from "cloudinary";
import { TUser } from "./user.model";
import { BlogApiError } from "../error/service";

class UserService {
    async changeUserService(props: TUser["change_raw"]) {
        const user = await userRepository.getCurrentUserForEdit(props.id.trim());
        if (!user) throw new BlogApiError(404, "user not found");
        if (user.id !== props.id.trim()) throw new BlogApiError(403, "You are not allowed");
        
        const newUsername = props.name !== undefined && props.name !== "" ? props.name : user.name;
        
        if (props.image) {
            const fileArrayBuffer = await props.image.arrayBuffer();
            const fileBuffer = Buffer.from(fileArrayBuffer);

            if (!props.image.type.includes("image")) {
                throw new BlogApiError(400, "this file is not allowed");
            }

            if (props.image.size > (6 * 1024 * 1024)) {
                throw new BlogApiError(400, "file size is too large");
            }

            if (user.image && user.image !== "-" && user.image_public_id !== "-") {
                await v2.uploader.destroy(user.image_public_id, { 
                    resource_type: user.image_resource_type 
                });
            }

            const newProfileImage = await uploadToCloudinary({
                file_buffer: fileBuffer,
                foldername: "blog_users",
                mimetype: props.image.type,
                original_name: props.image.name
            });
    
            await userRepository.changeUser({
                id: props.id,
                description: user.description || props.description || "-",
                image: newProfileImage.url,
                image_filename: newProfileImage.filename,
                image_filetype: newProfileImage.filetype,
                image_public_id: newProfileImage.public_id,
                image_resource_type: newProfileImage.resource_type,
                name: newUsername
            });
        } else {
            await userRepository.changeUser({
                id: props.id,
                description: user.description || props.description || "-",
                image: user.image || "-",
                image_filename: user.image_filename || "-",
                image_filetype: user.image_filetype || "-",
                image_public_id: user.image_public_id || "-",
                image_resource_type: user.image_resource_type || "-",
                name: newUsername
            });
        }
    }

    async deleteUserService(id: string) {
        const user = await userRepository.getCurrentUserForEdit(id.trim());
        if (!user) throw new BlogApiError(404, "user not found");
        if (user.id !== id.trim()) throw new BlogApiError(403, "you are not allowed to delete");
        
        const operations: Promise<unknown>[] = [];
        const userChats = await userRepository.findAllMessages(id.trim());
        const userBlogs = await userRepository.findCurrentUserBlogs(id.trim());
        
        const userBlogsMedia = userBlogs.map((userBlog) => userBlog.media || []);
        const userChatsMedia = userChats.flatMap((userChat) => userChat.media || []);

        if (userBlogsMedia.length > 0) {
            const deleteAllBlogFile = userBlogsMedia.map((media) => {
                return v2.uploader.destroy(media.public_id, { 
                    resource_type: media.resource_type 
                });
            });
            
            operations.push(...deleteAllBlogFile);
        }

        if (userChatsMedia.length > 0) {
            const deleteAllUserChatFiles = userChatsMedia.map((media) => {
                return v2.uploader.destroy(media.public_id, { 
                    resource_type: media.resource_type 
                });
            });
            
            operations.push(...deleteAllUserChatFiles);
        }

        if (user.image && user.image_public_id) {
            operations.push(v2.uploader.destroy(user.image_public_id, { 
                resource_type: user.image_resource_type 
            }));
        }

        if (operations.length > 0) await Promise.all(operations);

        await userRepository.deleteUser(user.id);
    }

    async deleteCurrentUserOldProfile(id: string) {
        const user = await userRepository.getCurrentUserForEdit(id);
        if (!user) throw new BlogApiError(404, "user not found");

        if (user.id !== id.trim()) throw new BlogApiError(404, "you are not allowed to edit");
        if (user.image === "-" || user.image_public_id === "-") throw new BlogApiError(404, "image not found");

        if (user.image && user.image !== "-" && user.image_public_id !== "-") {
            await v2.uploader.destroy(user.image_public_id, {
                resource_type: user.image_resource_type
            });
        }

        await userRepository.deleteCurrentUserOldProfile(id);
    }

    async getCurrentUser(id: string) {
        const user = await userRepository.getCurrentUser(id);
        
        return {
            id: user.id,
            created_at: user.createdAt,
            description: user.description,
            email: user.email, 
            user_profile_picture: {
                public_id: user.image_public_id,
                url: user.image,
            },
            username: user.name
        };
    }
}

const userService = new UserService();

export default userService;