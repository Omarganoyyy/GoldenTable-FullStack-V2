import bcrypt from "bcryptjs";

export const generateHash = async (plainText) => {
    const saltRounds = Number(process.env.SALT);

    const salt = await bcrypt.genSalt(saltRounds || 10);
    return await bcrypt.hash(plainText, salt);
}

export const compareHash = async (password, storedPassword) => {
    return await bcrypt.compare(password, storedPassword);
}