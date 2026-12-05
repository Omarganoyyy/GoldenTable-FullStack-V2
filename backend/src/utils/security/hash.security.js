import bcrypt from "bcryptjs";

export const generateHash = async (plainText) => {
    const salt = await bcrypt.genSalt(12);
    return await bcrypt.hash(plainText, salt);
}

export const compareHash = async (password, storedPassword) => {
    return await bcrypt.compare(password, storedPassword);
}