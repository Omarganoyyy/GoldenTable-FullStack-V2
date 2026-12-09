import { decrypt } from "../../utils/security/encryption.security.js";


export const profile = async (req, res, next) => {
    try {
        const user = req.user;

        req.user.phone = decrypt(req.user.phone);

        return res.status(200).json({
            message: "User profile retrieved successfully",
            user
        });
    } catch (error) {
        return next(error);
    }
};

export const toggleFavorite = (req,res,next) => {

    const {restaurantId} =  req.params

    if(!restaurantId)
    {
        return res.status(404).json({message:"Restaurant not found"})
    }

    if()

}