const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const pool = require('../config/db');
const HttpError = require('../utils/httpError');

// DEMO rule for this academic prototype only: even GIU ID final digits are
// classified as students, and odd final digits are classified as staff.
const classifyGiuId = (giuId) => (
    Number(giuId[giuId.length - 1]) % 2 === 0 ? 'student' : 'staff'
);

const register = async (giuId, fullName, email, password) => {
    if (giuId == null || String(giuId).trim() === '') {
        throw new HttpError(400, 'GIU ID is required');
    }
    if (fullName == null || String(fullName).trim() === '') {
        throw new HttpError(400, 'Full name is required');
    }
    if (email == null || String(email).trim() === '') {
        throw new HttpError(400, 'Email is required');
    }
    if (password == null || password === '') {
        throw new HttpError(400, 'Password is required');
    }

    const normalizedGiuId = String(giuId).trim();
    const normalizedFullName = String(fullName).trim();
    const normalizedEmail = String(email).trim().toLowerCase();
    if (!/^\d{8}$/.test(normalizedGiuId)) {
        throw new HttpError(400, 'GIU ID must contain exactly 8 digits');
    }

    const giuIdDuplicate = await pool.query(
        'SELECT 1 FROM users WHERE giu_id = $1',
        [normalizedGiuId]
    );
    if (giuIdDuplicate.rowCount > 0) {
        throw new HttpError(409, 'GIU ID already registered');
    }

    const emailDuplicate = await pool.query(
        'SELECT 1 FROM users WHERE email = $1',
        [normalizedEmail]
    );
    if (emailDuplicate.rowCount > 0) {
        throw new HttpError(409, 'Email already registered');
    }

    const passwordHash = await bcrypt.hash(password, 12);
    const role = classifyGiuId(normalizedGiuId);

    let result;
    try {
        result = await pool.query(
            `INSERT INTO users (giu_id, full_name, email, password_hash, role)
             VALUES ($1, $2, $3, $4, $5)
             RETURNING user_id, giu_id, full_name, email, role, created_at`,
            [normalizedGiuId, normalizedFullName, normalizedEmail, passwordHash, role]
        );
    } catch (error) {
        if (error.code === '23505') {
            throw new HttpError(409, 'GIU ID or email already registered');
        }
        throw error;
    }

    const user = result.rows[0];
    return {
        id: user.user_id,
        giuId: user.giu_id,
        fullName: user.full_name,
        email: user.email,
        role: user.role,
        createdAt: user.created_at
    };
};

const login = async (giuId, password) => {
    if (!giuId || !password) {
        throw new HttpError(401, 'Incorrect credentials');
    }

    const result = await pool.query(
        `SELECT user_id, giu_id, full_name, email, password_hash, role, created_at
         FROM users
         WHERE giu_id = $1`,
        [String(giuId).trim()]
    );

    if (result.rowCount === 0) {
        throw new HttpError(401, 'Incorrect credentials');
    }

    const user = result.rows[0];
    const passwordMatches = await bcrypt.compare(password, user.password_hash);
    if (!passwordMatches) {
        throw new HttpError(401, 'Incorrect credentials');
    }

    const token = jwt.sign(
        { role: user.role },
        process.env.JWT_SECRET,
        { subject: String(user.user_id), expiresIn: '24h' }
    );

    return {
        token,
        user: {
            id: user.user_id,
            giuId: user.giu_id,
            fullName: user.full_name,
            email: user.email,
            role: user.role,
            createdAt: user.created_at
        }
    };
};

module.exports = { register, login };