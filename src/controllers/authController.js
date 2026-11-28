import * as authService from '../services/authService.js';

export async function register(req, res) {
  const { username, email, password } = req.body;
  res.status(201).json(await authService.register({ username, email, password }));
}

export async function login(req, res) {
  const { username, password } = req.body;
  res.json(await authService.login({ username, password }, req.ip));
}

export async function me(req, res) {
  res.json(await authService.getProfile(req.user.id));
}

export async function refresh(req, res) {
  res.json(await authService.refresh(req.user.id));
}

export async function deleteMe(req, res) {
  await authService.deleteAccount(req.user.id);
  res.status(204).end();
}
