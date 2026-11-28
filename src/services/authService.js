import jwt from 'jsonwebtoken';
import * as userRepo from '../repositories/userRepository.js';
import { hashPassword, comparePassword } from '../utils/password.js';
import { logFailedLogin } from '../utils/loginLogger.js';
import httpError from './httpError.js';

function generateToken(user) {
  return jwt.sign(
    { id: user.id, username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '1h' });
}

export async function register({ username, email, password }) {
  if (await userRepo.findByUsernameOrEmail(username, email)) {
    throw httpError(409, "Ce nom d'utilisateur ou cet email est déjà utilisé");
  }
  // toujours USER à l'inscription
  return userRepo.create({ username, email, password: await hashPassword(password) });
}

export async function login({ username, password }, ip) {
  const user = await userRepo.findByUsername(username);
  if (!user || !(await comparePassword(password, user.password))) {
    await logFailedLogin(username, ip, user ? 'mot de passe incorrect' : 'utilisateur inconnu');
    throw httpError(401, 'Identifiants invalides');
  }
  return { token: generateToken(user), role: user.role };
}

export async function getProfile(userId) {
  const user = await userRepo.findPublicById(userId);
  if (!user) throw httpError(404, 'Utilisateur introuvable');
  return user;
}

// exercice : refresh
export async function refresh(userId) {
  const user = await getProfile(userId);
  return { token: generateToken(user), role: user.role };
}

// exercice : supprimer son compte
export async function deleteAccount(userId) {
  await getProfile(userId);
  await userRepo.remove(userId);
}
